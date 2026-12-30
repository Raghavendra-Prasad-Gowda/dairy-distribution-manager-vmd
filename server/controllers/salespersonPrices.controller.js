const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { getIndiaDateStr, getIndiaDayEnd } = require('../utils/dateUtils');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { audit } = require('../utils/audit');
const { getActingUsername } = require('../utils/actor');
const { assertFullAdmin } = require('../utils/authz');
const { buildCategoryOrderMap, getCategoryOrder } = require('../utils/productLayout');

// GET /salespeople/:id/prices[?date=YYYY-MM-DD]
// - Salesman: only enabled products with their allocated prices
// - Admin: all active products with prices + isEnabled status (for price management)
// - Dispatcher: blocked — pricing data is not needed for dispatch operations
// With ?date= (the stock-entry screen) the list follows the day being viewed, because isActive /
// showInStockReceipt / the salesperson flags only describe a product TODAY:
//   - an active product is listed only from the (IST) day it was created;
//   - for a PAST date, every product this salesperson was dispatched that day is listed even if it has
//     been disabled or hidden since, priced at the unitPrice saved on that dispatch, so the day's
//     quantities and amount still add up. (Today and later keep today's rules: a disabled product
//     cannot be dispatched, so it is not offered.)
const getPrices = asyncHandler(async (req, res) => {
  const salespersonId = parseId(req.params.id, 'Salesperson ID');

  if (req.user.role === 'dispatcher') throw new AppError('Access denied.', 403);
  if (req.user.role === 'salesman' && req.user.salespersonId !== salespersonId) {
    throw new AppError('Access denied', 403);
  }

  const isSalesman = req.user.role === 'salesman';

  const todayStr = getIndiaDateStr();
  const todayIST = new Date(todayStr);

  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date ?? '') ? req.query.date : null;
  const isPastDate = !!dateStr && dateStr < todayStr;
  // productId -> unitPrice saved on this salesperson's dispatch of that past date
  const dispatchedPrices = new Map();
  if (isPastDate) {
    const dispatchedRows = await prisma.stockDispatchItem.findMany({
      where: { dispatch: { salespersonId, dispatchDate: new Date(dateStr) } },
      select: { productId: true, unitPrice: true },
    });
    for (const row of dispatchedRows ?? []) dispatchedPrices.set(row.productId, Number(row.unitPrice));
  }
  const listedToday = { isActive: true, showInStockReceipt: true };
  const productWhere = dateStr
    ? {
        brand: { isActive: true },
        OR: [
          { ...listedToday, createdAt: { lte: getIndiaDayEnd(dateStr) } },
          ...(dispatchedPrices.size ? [{ id: { in: [...dispatchedPrices.keys()] } }] : []),
        ],
      }
    : { ...listedToday, brand: { isActive: true } };

  const [products, enabledRows, priceRows, categories] = await Promise.all([
    prisma.product.findMany({
      where: productWhere,
      include: {
        brand: {
          select: { id: true, name: true, displayOrder: true },
        },
      },
      // Salesman product layout mirrors the stock-receipt layout, so order by
      // the same stock-receipt display fields (brand → product).
      orderBy: [
        { brand: { displayOrder: 'asc' } },
        { displayOrder: 'asc' },
        { name: 'asc' },
      ],
    }),
    prisma.salespersonProduct.findMany({
      where: { salespersonId },
      select: { productId: true, isEnabled: true },
    }),
    // Fetch ALL price rows for this salesperson — we split into "current"
    // (latest with effectiveFrom <= today IST) and "upcoming" (earliest with
    // effectiveFrom > today IST) below. Past/today rows live in priceMap;
    // future rows live in upcomingMap.
    prisma.salespersonPrice.findMany({
      where: { salespersonId },
      orderBy: { effectiveFrom: 'desc' },
    }),
    prisma.category.findMany({
      select: { brandId: true, name: true, displayOrder: true },
    }),
  ]);

  const enabledMap = Object.fromEntries(enabledRows.map(r => [r.productId, r.isEnabled]));

  // priceMap: current effective (latest with effectiveFrom <= today)
  // upcomingMap: earliest future-scheduled (effectiveFrom > today)
  const priceMap = {};
  const upcomingMap = {};
  for (const row of priceRows) {
    if (row.effectiveFrom > todayIST) {
      // priceRows is desc-ordered, so the LAST one we see for a product is
      // the earliest upcoming. Just overwrite — final value wins.
      upcomingMap[row.productId] = row;
    } else {
      // First we see (desc order) is the latest current.
      if (!priceMap[row.productId]) priceMap[row.productId] = row;
    }
  }

  // Category display-order lookup (shared util — canonical `::` key delimiter).
  const catOrderMap = buildCategoryOrderMap(categories);

  // Salesman: visibility is determined by both the global flag and a per-SP override.
  //   salespersonEnabled=true  → visible by default; SP can be explicitly disabled (isEnabled=false row)
  //   salespersonEnabled=false → hidden by default; SP can be explicitly opted in (isEnabled=true row)
  // This lets admins enable a globally-disabled product for a small subset of salespeople
  // without touching the global flag (which would push it to everyone).
  const isProductVisibleForSp = (p) => p.salespersonEnabled
    ? (enabledMap[p.id] ?? true)   // default on — off only if row says so
    : (enabledMap[p.id] === true);  // default off — on only if row explicitly opts in

  // A product dispatched on the past date being viewed is always visible, whatever today's flags say.
  const visibleProducts = isSalesman
    ? products.filter(p => dispatchedPrices.has(p.id) || isProductVisibleForSp(p))
    : products;

  const result = visibleProducts.map((p) => ({
    productId:               p.id,
    productName:             p.name,
    brandId:                 p.brandId,
    brandName:               p.brand.name,
    brandDisplayOrder:       p.brand.displayOrder,
    displayOrder:            p.displayOrder,
    category:                p.category,
    categoryDisplayOrder:    getCategoryOrder(catOrderMap, p.brandId, p.category),
    unitType:                p.unitType,
    unitSize:                p.unitSize,
    containerType:           p.containerType,
    unitsPerContainer:       p.unitsPerContainer,
    showInStockReceipt:      p.showInStockReceipt,
    salespersonEnabled:      p.salespersonEnabled,
    // isEnabled reflects the effective visibility for this salesperson, respecting
    // both the global flag and any per-SP override (see isProductVisibleForSp above).
    isEnabled:               p.salespersonEnabled
                               ? (enabledMap[p.id] ?? true)
                               : (enabledMap[p.id] === true),
    dairyCostPrice:          Number(p.costPrice),
    dairySellingPrice:       Number(p.sellingPrice),
    sellingPrice:            dispatchedPrices.has(p.id)
                               ? dispatchedPrices.get(p.id)
                               : priceMap[p.id] ? Number(priceMap[p.id].sellingPrice) : Number(p.salespersonDefaultPrice),
    hasDispatchOnDate:       isPastDate ? dispatchedPrices.has(p.id) : undefined,
    effectiveFrom:           priceMap[p.id]?.effectiveFrom ?? null,
    upcomingSellingPrice:    upcomingMap[p.id] ? Number(upcomingMap[p.id].sellingPrice) : null,
    upcomingEffectiveFrom:   upcomingMap[p.id]?.effectiveFrom ?? null,
  }));

  res.json({ success: true, data: result });
});

// Admin only — sets prices for a salesperson
const bulkSave = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const salespersonId = parseId(req.params.id, 'Salesperson ID');
  const data = validate(schemas.bulkSalespersonPrices, req, res);
  if (!data) return;

  const globalDate = new Date(data.effectiveFrom);
  const todayIST   = new Date(getIndiaDateStr());
  // Save semantics (past dates already rejected by schema validation):
  //   - newDate == today: just upsert (any existing today row is the target).
  //     Future-scheduled rows are PRESERVED — independent of today's change.
  //   - newDate >  today: scheduling a future. Replace any OTHER future-dated
  //     row for the same (sp, product) so the invariant "at most one upcoming"
  //     holds. The today row (if any) stays untouched.
  const ops = data.prices.flatMap((item) => {
    const effectiveFrom = item.effectiveFrom ? new Date(item.effectiveFrom) : globalDate;
    const isFuture = effectiveFrom > todayIST;
    const before = isFuture
      ? [prisma.salespersonPrice.deleteMany({
          where: {
            salespersonId,
            productId:     item.productId,
            effectiveFrom: { gt: todayIST, not: effectiveFrom },
          },
        })]
      : [];
    return [
      ...before,
      prisma.salespersonPrice.upsert({
        where: { salespersonId_productId_effectiveFrom: { salespersonId, productId: item.productId, effectiveFrom } },
        update: { sellingPrice: item.sellingPrice },
        create: { salespersonId, productId: item.productId, sellingPrice: item.sellingPrice, effectiveFrom },
      }),
    ];
  });

  await prisma.$transaction(ops);
  const by = await getActingUsername(req);
  void audit(req, 'salespersonPrices.updated', {
    salespersonId, count: data.prices.length, effectiveFrom: data.effectiveFrom,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PRICES_UPDATED, {
    salespersonId,
    count: data.prices.length,
    by,
  });
  res.json({ success: true, data: { message: `${data.prices.length} prices saved` } });
});

// Admin only — copy prices from one salesman to another for a specific brand
const copyFromSalesman = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const targetSpId = parseId(req.params.id, 'Target Salesperson ID');
  const sourceSpId = parseId(req.params.sourceId, 'Source Salesperson ID');
  const brandId = parseId(req.query.brandId, 'Brand ID');

  if (targetSpId === sourceSpId) {
    throw new AppError('Source and target salesperson must be different', 400);
  }

  // Fetch all products for this brand
  const brandProducts = await prisma.product.findMany({
    where: { brandId, isActive: true, showInStockReceipt: true },
    select: { id: true },
  });

  if (!brandProducts.length) {
    return res.json({ success: true, data: { message: 'No products to copy for this brand' } });
  }

  const productIds = brandProducts.map(p => p.id);

  // Fetch all prices from source salesman for these products
  const sourcePrices = await prisma.salespersonPrice.findMany({
    where: {
      salespersonId: sourceSpId,
      productId: { in: productIds },
    },
  });

  if (!sourcePrices.length) {
    return res.json({ success: true, data: { message: 'No prices to copy from source salesman' } });
  }

  // Batch upsert to target — for each source price, create or update the same price row
  // for the target salesman (keyed by productId + effectiveFrom)
  const upsertOps = sourcePrices.map(sp =>
    prisma.salespersonPrice.upsert({
      where: {
        salespersonId_productId_effectiveFrom: {
          salespersonId: targetSpId,
          productId: sp.productId,
          effectiveFrom: sp.effectiveFrom,
        },
      },
      update: { sellingPrice: sp.sellingPrice },
      create: {
        salespersonId: targetSpId,
        productId: sp.productId,
        sellingPrice: sp.sellingPrice,
        effectiveFrom: sp.effectiveFrom,
      },
    })
  );

  await prisma.$transaction(upsertOps);
  const [sourceSp, targetSp, by] = await Promise.all([
    prisma.salesperson.findUnique({ where: { id: sourceSpId }, select: { name: true } }),
    prisma.salesperson.findUnique({ where: { id: targetSpId }, select: { name: true } }),
    getActingUsername(req),
  ]);
  void audit(req, 'salespersonPrices.copied', {
    salespersonId: targetSpId, brandId, copiedFrom: sourceSp?.name, count: sourcePrices.length,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PRICES_COPIED, {
    fromName: sourceSp?.name ?? `Salesperson #${sourceSpId}`,
    toName:   targetSp?.name ?? `Salesperson #${targetSpId}`,
    count:    sourcePrices.length,
    by,
  });
  res.json({ success: true, data: { message: `${sourcePrices.length} prices copied` } });
});

// Admin only — bulk update same price for multiple salesmen
const bulkUpdateMultipleSalesmen = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const data = validate(schemas.bulkUpdateSalespersonPrices, req, res);
  if (!data) return;

  const { salespersonIds, productPrices, effectiveFrom } = data;
  const effectiveFromDate = new Date(effectiveFrom);
  const todayIST = new Date(getIndiaDateStr());

  // For each salesman and each product, update or delete future prices and upsert the new one
  const ops = salespersonIds.flatMap((spId) => {
    const isFuture = effectiveFromDate > todayIST;
    return productPrices.flatMap((pp) => {
      const before = isFuture
        ? [prisma.salespersonPrice.deleteMany({
            where: {
              salespersonId: spId,
              productId: pp.productId,
              effectiveFrom: { gt: todayIST, not: effectiveFromDate },
            },
          })]
        : [];
      return [
        ...before,
        prisma.salespersonPrice.upsert({
          where: { salespersonId_productId_effectiveFrom: { salespersonId: spId, productId: pp.productId, effectiveFrom: effectiveFromDate } },
          update: { sellingPrice: pp.sellingPrice },
          create: { salespersonId: spId, productId: pp.productId, sellingPrice: pp.sellingPrice, effectiveFrom: effectiveFromDate },
        }),
      ];
    });
  });

  await prisma.$transaction(ops);
  const totalUpdates = salespersonIds.length * productPrices.length;

  const by = await getActingUsername(req);
  let productName;
  let price = null;
  if (productPrices.length === 1) {
    const product = await prisma.product.findUnique({ where: { id: productPrices[0].productId }, select: { name: true } });
    productName = product?.name ?? `Product #${productPrices[0].productId}`;
    price = productPrices[0].sellingPrice;
  } else {
    productName = `${productPrices.length} products`;
  }
  void audit(req, 'salespersonPrices.bulkUpdated', {
    count: salespersonIds.length, product: productName, newPrice: price ?? undefined, effectiveFrom,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PRICES_BULK_UPDATED, {
    count: salespersonIds.length,
    productName,
    price,
    by,
  });
  res.json({ success: true, data: { message: `Price updated for ${salespersonIds.length} salesmen and ${productPrices.length} products (${totalUpdates} records)` } });
});

module.exports = { getPrices, bulkSave, copyFromSalesman, bulkUpdateMultipleSalesmen };
