const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const prisma = require('../lib/prisma');
const { audit } = require('../utils/audit');
const { assertAdmin, assertFullAdmin } = require('../utils/authz');
const { buildCategoryOrderMap, getCategoryOrder } = require('../utils/productLayout');

// Admin only — returns all active products with isEnabled status for a salesperson
const getProducts = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const salespersonId = parseId(req.params.id, 'Salesperson ID');

  const [products, enabledRows, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, showInStockReceipt: true, brand: { isActive: true } },
      include: { brand: { select: { id: true, name: true } } },
      orderBy: [{ brand: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.salespersonProduct.findMany({
      where: { salespersonId },
      select: { productId: true, isEnabled: true },
    }),
    // Fetch category display orders so the Exception Manager can sort products
    // by the dairy layout order (brand → category → product displayOrder → name).
    prisma.category.findMany({ select: { brandId: true, name: true, displayOrder: true } }),
  ]);

  const catOrderMap = buildCategoryOrderMap(categories);
  const enabledMap = Object.fromEntries(enabledRows.map(r => [r.productId, r.isEnabled]));

  const result = products.map(p => ({
    productId:            p.id,
    productName:          p.name,
    brandId:              p.brandId,
    brandName:            p.brand.name,
    category:             p.category,
    categoryDisplayOrder: getCategoryOrder(catOrderMap, p.brandId, p.category),
    displayOrder:         p.displayOrder,
    unitType:             p.unitType,
    unitSize:             p.unitSize,
    containerType:        p.containerType,
    unitsPerContainer:    p.unitsPerContainer,
    isEnabled:            enabledMap[p.id] ?? false,
  }));

  res.json({ success: true, data: result });
});

/** For the audit line: how many products were switched on and off. */
function accessCounts(products) {
  const enabled = products.filter((p) => p.isEnabled).length;
  return { count: products.length, enabled, disabled: products.length - enabled };
}

// Admin only — bulk enable/disable products for a salesperson
const bulkUpdate = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const salespersonId = parseId(req.params.id, 'Salesperson ID');
  const data = validate(schemas.bulkSalespersonProducts, req, res);
  if (!data) return;

  const upserts = data.products.map(item =>
    prisma.salespersonProduct.upsert({
      where: { salespersonId_productId: { salespersonId, productId: item.productId } },
      update: { isEnabled: item.isEnabled },
      create: { salespersonId, productId: item.productId, isEnabled: item.isEnabled },
    })
  );

  await prisma.$transaction(upserts);
  void audit(req, 'salesperson.productAccessUpdated', { salespersonId, ...accessCounts(data.products) });
  res.json({ success: true, data: { message: `${data.products.length} products updated` } });
});

// Admin only — bulk enable/disable products for multiple salespeople
const bulkUpdateMultipleSalesmen = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const data = validate(schemas.bulkUpdateMultipleSalespersonProducts, req, res);
  if (!data) return;

  // Create upsert for all (salespersonId × productId) combinations
  const upserts = [];
  for (const salespersonId of data.salespersonIds) {
    for (const product of data.products) {
      upserts.push(
        prisma.salespersonProduct.upsert({
          where: { salespersonId_productId: { salespersonId, productId: product.productId } },
          update: { isEnabled: product.isEnabled },
          create: { salespersonId, productId: product.productId, isEnabled: product.isEnabled },
        })
      );
    }
  }

  await prisma.$transaction(upserts);
  void audit(req, 'salesperson.productAccessUpdated', {
    salesmen: data.salespersonIds.length, ...accessCounts(data.products),
  });
  res.json({
    success: true,
    data: {
      message: `${data.products.length} products updated for ${data.salespersonIds.length} salesman(men)`,
    },
  });
});

module.exports = { getProducts, bulkUpdate, bulkUpdateMultipleSalesmen };
