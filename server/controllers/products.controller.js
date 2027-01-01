const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas, isCalendarDate } = require('../utils/validate');
const { depositHistory } = require('../services/depositRules');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { audit } = require('../utils/audit');
const { getIndiaDateStr, getIndiaDayEnd } = require('../utils/dateUtils');
const { assertAdmin, assertFullAdmin } = require('../utils/authz');
const { buildCategoryOrderMap, getCategoryOrder } = require('../utils/productLayout');

/** The first row seen for each product: with rows sorted by date, the one that applies. */
function firstPerProduct(rows) {
  const byProduct = {};
  for (const row of rows ?? []) {
    if (!(row.productId in byProduct)) byProduct[row.productId] = row;
  }
  return byProduct;
}

/** Shows each product's cost price as it stood on `date`. */
async function applyCostPricesOn(products, date) {
  const rows = await prisma.productCostPrice.findMany({
    where: { productId: { in: products.map((p) => p.id) }, effectiveFrom: { lte: date } },
    orderBy: { effectiveFrom: 'desc' },
  });
  const priceOf = firstPerProduct(rows);
  for (const p of products) {
    if (p.id in priceOf) p.costPrice = priceOf[p.id].costPrice;
  }
}

/** Adds the next scheduled cost and selling price (the earliest one after today) to each product. */
async function attachUpcomingPrices(products) {
  if (!products.length) return;
  const where = {
    productId: { in: products.map((p) => p.id) },
    effectiveFrom: { gt: new Date(getIndiaDateStr()) },
  };
  const orderBy = { effectiveFrom: 'asc' };
  const [costRows, sellRows] = await Promise.all([
    prisma.productCostPrice.findMany({ where, orderBy }),
    prisma.productSellingPrice.findMany({ where, orderBy }),
  ]);
  const costOf = firstPerProduct(costRows);
  const sellOf = firstPerProduct(sellRows);
  for (const p of products) {
    const cost = costOf[p.id];
    const sell = sellOf[p.id];
    p.upcomingCostPrice = cost ? Number(cost.costPrice) : null;
    p.upcomingCostPriceFrom = cost ? cost.effectiveFrom : null;
    p.upcomingSellingPrice = sell ? Number(sell.sellingPrice) : null;
    p.upcomingSellingPriceFrom = sell ? sell.effectiveFrom : null;
  }
}

/**
 * Records a price from `effectiveFromStr` (default today) and copies onto the product the latest price that has
 * started, never a scheduled one. Returns the price it replaced and the product if it changed.
 */
async function savePrice(tx, { model, field, productId, price, effectiveFromStr }) {
  const todayIST = new Date(getIndiaDateStr());
  const effectiveFrom = effectiveFromStr ? new Date(effectiveFromStr) : new Date(todayIST);
  effectiveFrom.setUTCHours(0, 0, 0, 0);
  const latestUpTo = (date) =>
    tx[model].findFirst({
      where: { productId, effectiveFrom: { lte: date } },
      orderBy: { effectiveFrom: 'desc' },
    });

  const old = await latestUpTo(effectiveFrom);
  await tx[model].upsert({
    where: { productId_effectiveFrom: { productId, effectiveFrom } },
    update: { [field]: price },
    create: { productId, [field]: price, effectiveFrom },
  });
  const latest = await latestUpTo(todayIST);
  const updated = latest
    ? await tx.product.update({ where: { id: productId }, data: { [field]: latest[field] } })
    : null;
  return { oldPrice: old ? Number(old[field]) : undefined, updated };
}

// GET /products?brandId=&date=YYYY-MM-DD
// When ?date= is supplied, costPrice on each product reflects the price effective on that date.
// Always returns upcomingCostPrice / upcomingSellingPrice (+ their dates) for any
// future-scheduled change, so the UI can render the "Upcoming" columns.
//
// The list is also date-aware (the stock receipt screen), because isActive / showInStockReceipt only
// describe a product *today*, not on the date being viewed:
//   - a product that has stock receipts on that date is always listed, even if it has since been
//     disabled or hidden, so a past day keeps showing what was actually bought (hasReceiptOnDate);
//   - an active product is listed only from the IST day it was created, so a product added today
//     does not appear on earlier dates.
// ?all=true (setup screens) is unchanged: every product, no date logic.
const getAll = asyncHandler(async (req, res) => {
  const where = { isActive: true };
  if (req.query.brandId) where.brandId = parseId(req.query.brandId, 'Brand ID');
  if (req.query.all === 'true') delete where.isActive;

  const dateStr = isCalendarDate(req.query.date) ? req.query.date : null;
  let receivedIds = null;
  let listWhere = where;
  if (dateStr && req.query.all !== 'true') {
    const receiptRows = await prisma.stockReceipt.findMany({
      where: {
        receiptDate: new Date(dateStr),
        ...(where.brandId ? { brandId: where.brandId } : {}),
      },
      select: { productId: true },
      distinct: ['productId'],
    });
    receivedIds = new Set((receiptRows ?? []).map((r) => r.productId));
    listWhere = {
      ...(where.brandId ? { brandId: where.brandId } : {}),
      OR: [
        { isActive: true, createdAt: { lte: getIndiaDayEnd(dateStr) } },
        { id: { in: [...receivedIds] } },
      ],
    };
  }

  const products = await prisma.product.findMany({
    where: listWhere,
    include: {
      brand: { select: { id: true, name: true } },
      costPrices: {
        orderBy: { effectiveFrom: 'desc' },
        take: 1,
        select: { effectiveFrom: true, updatedAt: true },
      },
      sellingPrices: {
        orderBy: { effectiveFrom: 'desc' },
        take: 1,
        select: { effectiveFrom: true, updatedAt: true },
      },
    },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
  });
  if (receivedIds) {
    for (const p of products) p.hasReceiptOnDate = receivedIds.has(p.id);
  }

  if (isCalendarDate(req.query.date)) await applyCostPricesOn(products, new Date(req.query.date));
  await attachUpcomingPrices(products);

  res.json({ success: true, data: products });
});

// PATCH /products/reorder
const reorder = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const items = validate(schemas.reorderProducts, req, res);
  if (!items) return;
  await prisma.$transaction(
    items.map(({ id, displayOrder }) =>
      prisma.product.update({ where: { id }, data: { displayOrder } })
    )
  );
  res.json({ success: true, data: { message: `${items.length} products reordered` } });
});

// POST /products
const create = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.createProduct, req, res);
  if (!data) return;
  const todayIST = new Date(getIndiaDateStr());
  const product = await prisma.$transaction(async (tx) => {
    const {
      effectiveFrom: effectiveFromStr,
      sellingPriceEffectiveFrom: spEffectiveFromStr,
      ...productData
    } = data;
    // If the cost price's effectiveFrom is in the future, don't seed the
    // denormalized Product.costPrice with that future value — it would
    // immediately become "current" everywhere it's read.
    const costEff = effectiveFromStr ? new Date(effectiveFromStr) : todayIST;
    if (costEff > todayIST && productData.costPrice !== undefined) {
      productData.costPrice = 0; // keep denorm zero until the schedule kicks in
    }
    const sellEff = spEffectiveFromStr ? new Date(spEffectiveFromStr) : todayIST;
    if (sellEff > todayIST && productData.sellingPrice !== undefined) {
      productData.sellingPrice = 0;
    }
    const created = await tx.product.create({
      data: productData,
      include: { brand: { select: { id: true, name: true } } },
    });
    if (data.costPrice > 0) {
      costEff.setUTCHours(0, 0, 0, 0);
      await tx.productCostPrice.create({
        data: { productId: created.id, costPrice: data.costPrice, effectiveFrom: costEff },
      });
    }
    if (data.sellingPrice > 0) {
      sellEff.setUTCHours(0, 0, 0, 0);
      await tx.productSellingPrice.create({
        data: { productId: created.id, sellingPrice: data.sellingPrice, effectiveFrom: sellEff },
      });
    }
    return created;
  });
  void audit(req, 'product.created', {
    brandId: product.brandId,
    product: product.name,
    newCostPrice: data.costPrice,
    newSellingPrice: data.sellingPrice,
  });
  res.status(201).json({ success: true, data: product });
});

// GET /products/salesperson-global — all products with global salespersonEnabled flag
const getSalespersonGlobal = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, showInStockReceipt: true, brand: { isActive: true } },
      include: { brand: { select: { id: true, name: true, displayOrder: true } } },
      orderBy: [{ brand: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.category.findMany({ select: { brandId: true, name: true, displayOrder: true } }),
  ]);

  const catOrderMap = buildCategoryOrderMap(categories);

  res.json({
    success: true,
    data: products.map((p) => ({
      productId: p.id,
      productName: p.name,
      brandId: p.brandId,
      brandName: p.brand.name,
      category: p.category,
      categoryDisplayOrder: getCategoryOrder(catOrderMap, p.brandId, p.category),
      displayOrder: p.displayOrder,
      salespersonEnabled: p.salespersonEnabled,
      salespersonDefaultPrice: Number(p.salespersonDefaultPrice),
      dairyCostPrice: Number(p.costPrice),
      dairySellingPrice: Number(p.sellingPrice),
    })),
  });
});

// Cross-field rule: enabling a product requires a positive default price.
function assertEnabledHavePrices(products) {
  if (products.some((p) => p.isEnabled === true && !(p.defaultPrice > 0))) {
    throw new AppError(
      'Default price must be set and greater than 0 to enable a product for salespeople',
      400
    );
  }
}

/** The writes for a global access change, to run in one transaction. */
function accessChanges(products, enablingIds, disablingIds, salesmanIds) {
  const ops = products.map(({ productId, isEnabled, defaultPrice }) => {
    const data = {};
    if (isEnabled !== undefined) data.salespersonEnabled = isEnabled;
    if (defaultPrice !== undefined) data.salespersonDefaultPrice = defaultPrice;
    return prisma.product.update({ where: { id: productId }, data });
  });
  // Enabled for everyone = no exception rows.
  if (enablingIds.length) {
    ops.push(prisma.salespersonProduct.deleteMany({ where: { productId: { in: enablingIds } } }));
  }
  // Disabled for everyone = one "off" row per salesman, replacing any exception.
  if (disablingIds.length) {
    ops.push(prisma.salespersonProduct.deleteMany({ where: { productId: { in: disablingIds } } }));
    const records = disablingIds.flatMap((productId) =>
      salesmanIds.map((salespersonId) => ({ salespersonId, productId, isEnabled: false }))
    );
    if (records.length) {
      ops.push(prisma.salespersonProduct.createMany({ data: records, skipDuplicates: true }));
    }
  }
  return ops;
}

// PATCH /products/salesperson-global — bulk update salespersonEnabled flag and/or default price
// Also cascades enable/disable to all salesmen automatically
const updateSalespersonGlobal = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const data = validate(schemas.updateSalespersonGlobal, req, res);
  if (!data) return;
  const { products } = data;

  assertEnabledHavePrices(products);

  // Separate enabling and disabling products
  const enablingIds = products.filter((p) => p.isEnabled === true).map((p) => p.productId);
  const disablingIds = products.filter((p) => p.isEnabled === false).map((p) => p.productId);

  // Fetch all active salespeople
  const allSalespeople = await prisma.salesperson.findMany({
    where: { isActive: true },
    select: { id: true },
  });
  const salesmanIds = allSalespeople.map((sp) => sp.id);

  // Read before the change, so the audit line can tell a new default price from one sent unchanged.
  const oldDefaults = await prisma.product.findMany({
    where: { id: { in: products.map((p) => p.productId) } },
    select: { id: true, salespersonDefaultPrice: true },
  });
  const oldPriceOf = new Map(
    (oldDefaults ?? []).map((p) => [p.id, Number(p.salespersonDefaultPrice ?? 0)])
  );

  await prisma.$transaction(accessChanges(products, enablingIds, disablingIds, salesmanIds));

  const changedProducts = await prisma.product.findMany({
    where: { id: { in: products.map((p) => p.productId) } },
    select: {
      id: true,
      name: true,
      salespersonDefaultPrice: true,
      brand: { select: { name: true } },
    },
  });
  const productMap = Object.fromEntries((changedProducts ?? []).map((p) => [p.id, p]));
  for (const p of products) {
    const info = productMap[p.productId];
    void audit(req, 'product.salespersonAccessUpdated', {
      brand: info?.brand?.name,
      product: info?.name,
      isEnabled: p.isEnabled,
      ...(p.defaultPrice !== undefined &&
        p.defaultPrice !== oldPriceOf.get(p.productId) && {
          oldPrice: oldPriceOf.get(p.productId),
          newPrice: p.defaultPrice,
        }),
    });
  }
  res.json({ success: true, data: { message: `${products.length} products updated` } });
});

// DELETE /products/:id/salesperson-prices — clear all custom prices for a product (admin-only)
const clearSalespersonPrices = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const productId = parseId(req.params.id, 'Product ID');

  // Verify product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError('Product not found', 404);

  // Query salesperson IDs that will be deleted
  const salespersonPrices = await prisma.salespersonPrice.findMany({
    where: { productId },
    select: { salespersonId: true },
  });

  const clearedSalespersonIds = salespersonPrices.map((sp) => sp.salespersonId);

  // Delete all custom SalespersonPrice records for this product
  const result = await prisma.salespersonPrice.deleteMany({
    where: { productId },
  });

  void audit(req, 'product.salespersonPricesCleared', {
    brandId: product.brandId,
    product: product.name,
    count: result.count,
  });

  res.json({
    success: true,
    data: {
      message: `Cleared custom prices for ${result.count} salespeople. All will now use the global default of ₹${Number(product.salespersonDefaultPrice)}.`,
      clearedCount: result.count,
      clearedSalespersonIds: clearedSalespersonIds,
    },
  });
});

/** The audit fields for a price the edit changed; nothing when the form sent it unchanged. */
function priceChange(kind, fromKey, price, oldPrice, from) {
  if (price === undefined || price === oldPrice) return {};
  return { [`old${kind}`]: oldPrice, [`new${kind}`]: price, [fromKey]: from };
}

// PUT /products/:id
const update = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const id = parseId(req.params.id, 'Product ID');
  const data = validate(schemas.updateProduct, req, res);
  if (!data) return;

  const {
    effectiveFrom: effectiveFromStr,
    sellingPriceEffectiveFrom: spEffectiveFromStr,
    ...productData
  } = data;
  // Drop costPrice / sellingPrice from the immediate Product update — we set
  // them below from the latest <= today price-history row. Otherwise a
  // future-dated PUT would land the future price on Product.costPrice for an
  // instant before being reverted.
  const denormCost = productData.costPrice;
  const denormSelling = productData.sellingPrice;
  delete productData.costPrice;
  delete productData.sellingPrice;

  // The edit form always sends both prices, so the audit line compares each with the one in force on its start date.
  const oldPrices = {};
  let depositChanged = false;

  const product = await prisma.$transaction(async (tx) => {
    if (productData.depositEnabled !== undefined) {
      const current = await tx.product.findUnique({
        where: { id },
        select: { depositEnabled: true, depositPeriods: true },
      });
      if (current) {
        depositChanged = current.depositEnabled !== productData.depositEnabled;
        Object.assign(productData, depositHistory(current, productData.depositEnabled));
      }
    }
    let updated = await tx.product.update({ where: { id }, data: productData });

    if (denormCost !== undefined) {
      const saved = await savePrice(tx, {
        model: 'productCostPrice',
        field: 'costPrice',
        productId: id,
        price: denormCost,
        effectiveFromStr,
      });
      oldPrices.cost = saved.oldPrice;
      updated = saved.updated ?? updated;
    }

    if (denormSelling !== undefined) {
      const saved = await savePrice(tx, {
        model: 'productSellingPrice',
        field: 'sellingPrice',
        productId: id,
        price: denormSelling,
        effectiveFromStr: spEffectiveFromStr,
      });
      oldPrices.selling = saved.oldPrice;
      updated = saved.updated ?? updated;
    }

    return updated;
  });
  void audit(req, 'product.updated', {
    brandId: product.brandId,
    product: product.name,
    isActive: product.isActive,
    ...(depositChanged && { depositChanged, depositEnabled: product.depositEnabled }),
    ...priceChange('CostPrice', 'costFrom', denormCost, oldPrices.cost, effectiveFromStr),
    ...priceChange(
      'SellingPrice',
      'sellingFrom',
      denormSelling,
      oldPrices.selling,
      spEffectiveFromStr
    ),
  });
  res.json({ success: true, data: product });
});

// DELETE /products/:id (soft delete)
const remove = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const id = parseId(req.params.id, 'Product ID');
  const product = await prisma.product.update({
    where: { id },
    data: { isActive: false },
    include: { brand: { select: { name: true } } },
  });
  void audit(req, 'product.deactivated', { brandId: product.brandId, product: product.name });
  res.json({ success: true, data: { message: 'Product deactivated' } });
});

module.exports = {
  getAll,
  reorder,
  create,
  getSalespersonGlobal,
  updateSalespersonGlobal,
  clearSalespersonPrices,
  update,
  remove,
};
