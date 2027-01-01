const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas, isCalendarDate } = require('../utils/validate');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { audit } = require('../utils/audit');
const { getIndiaDayEnd } = require('../utils/dateUtils');
const { assertFullAdmin } = require('../utils/authz');

// GET /routes?brandId=&date=YYYY-MM-DD
// With ?date= (the stock receipt screen) the list follows that day, because isActive only describes a
// route TODAY: a route that had stock received on the date is listed even if it has been deactivated
// since, so a past day keeps showing what came in on it; an active route is listed only from the (IST)
// day it was created. Without a date (setup screens) it is the active routes, as before.
const getAll = asyncHandler(async (req, res) => {
  const where = { isActive: true };
  if (req.query.brandId) where.brandId = parseId(req.query.brandId, 'Brand ID');

  const dateStr = isCalendarDate(req.query.date) ? req.query.date : null;
  let listWhere = where;
  if (dateStr) {
    const receiptRows = await prisma.stockReceipt.findMany({
      where: {
        receiptDate: new Date(dateStr),
        routeId: { not: 0 },
        ...(where.brandId ? { brandId: where.brandId } : {}),
      },
      select: { routeId: true },
      distinct: ['routeId'],
    });
    listWhere = {
      ...(where.brandId ? { brandId: where.brandId } : {}),
      OR: [
        { isActive: true, createdAt: { lte: getIndiaDayEnd(dateStr) } },
        { id: { in: (receiptRows ?? []).map((r) => r.routeId) } },
      ],
    };
  }

  const routes = await prisma.route.findMany({
    where: listWhere,
    orderBy: [{ displayOrder: 'asc' }, { routeNumber: 'asc' }],
  });
  res.json({ success: true, data: routes });
});

const create = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.createRoute, req, res);
  if (!data) return;
  const route = await prisma.route.create({ data });
  void audit(req, 'route.created', { brandId: route.brandId, target: route.routeNumber });
  res.status(201).json({ success: true, data: route });
});

const update = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const id = parseId(req.params.id, 'Route ID');
  const data = validate(schemas.updateRoute, req, res);
  if (!data) return;
  const route = await prisma.route.findUnique({ where: { id } });
  if (!route) throw new AppError('Route not found', 404);
  const updated = await prisma.route.update({ where: { id }, data });
  void audit(req, 'route.updated', {
    brandId: updated.brandId,
    target: updated.routeNumber,
    isActive: updated.isActive,
    changed: Object.keys(data).join(', '),
  });
  res.json({ success: true, data: updated });
});

const remove = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const id = parseId(req.params.id, 'Route ID');
  const route = await prisma.route.findUnique({ where: { id } });
  if (!route) throw new AppError('Route not found', 404);
  // stock_receipts.route_id is not a foreign key (0 = no route), so the database would not stop this and the
  // receipts would be left pointing at nothing. Deactivating keeps them attributable.
  if (await prisma.stockReceipt.count({ where: { routeId: id } })) {
    throw new AppError(
      'This route has stock received on it and cannot be deleted. Mark it inactive instead.',
      400
    );
  }
  await prisma.route.delete({ where: { id } });
  void audit(req, 'route.deleted', { brandId: route.brandId, target: route.routeNumber });
  res.json({ success: true, data: { message: 'Route deleted' } });
});

module.exports = { getAll, create, update, remove };
