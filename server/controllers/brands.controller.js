const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const prisma = require('../lib/prisma');
const { depositHistory, rateHistory } = require('../services/depositRules');
const AppError = require('../utils/AppError');
const { audit } = require('../utils/audit');
const { ADMIN_ROLES, assertFullAdmin } = require('../utils/authz');

const getAll = asyncHandler(async (req, res) => {
  // Disabled brands are hidden everywhere; only the Brands setup page
  // requests includeInactive=true so admins can re-enable them.
  const includeInactive =
    req.query.includeInactive === 'true' && ADMIN_ROLES.includes(req.user.role);
  // Archived brands are NEVER returned — archive is permanent from the UI.
  const brands = await prisma.brand.findMany({
    where: includeInactive ? { isArchived: false } : { isActive: true, isArchived: false },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
  });
  res.json({ success: true, data: brands });
});

const reorder = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const items = validate(schemas.reorderBrands, req, res);
  if (!items) return;
  await prisma.$transaction(
    items.map(({ id, displayOrder }) =>
      prisma.brand.update({ where: { id }, data: { displayOrder } })
    )
  );
  res.json({ success: true, data: { message: `${items.length} brands reordered` } });
});

const create = asyncHandler(async (req, res) => {
  const data = validate(schemas.createBrand, req, res);
  if (!data) return;
  const brand = await prisma.brand.create({ data });
  void audit(req, 'brand.created', { target: brand.name, brandId: brand.id, brand: brand.name });
  res.status(201).json({ success: true, data: brand });
});

const update = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const id = parseId(req.params.id, 'Brand ID');
  const data = validate(schemas.updateBrand, req, res);
  if (!data) return;
  const changed = Object.keys(data).join(', ');
  if (data.name !== undefined && req.user.role !== 'superadmin') {
    throw new AppError('Only super admins can rename brands.', 403);
  }
  if (data.isActive !== undefined && req.user.role !== 'superadmin') {
    throw new AppError('Only super admins can enable or disable brands.', 403);
  }
  if (data.isArchived !== undefined) {
    if (req.user.role !== 'superadmin') {
      throw new AppError('Only super admins can archive brands.', 403);
    }
    if (data.isArchived !== true) {
      throw new AppError('Archived brands cannot be restored from the app.', 400);
    }
    // Archiving also deactivates so every isActive filter excludes it.
    data.isActive = false;
  }
  if (data.depositEnabled !== undefined || data.depositPerLitre !== undefined) {
    const current = await prisma.brand.findUnique({
      where: { id },
      select: {
        depositEnabled: true,
        depositPeriods: true,
        depositPerLitre: true,
        depositRates: true,
      },
    });
    if (current)
      Object.assign(
        data,
        depositHistory(current, data.depositEnabled),
        rateHistory(current, data.depositPerLitre)
      );
  }
  const brand = await prisma.brand.update({ where: { id }, data });
  void audit(req, 'brand.updated', {
    target: brand.name,
    brandId: brand.id,
    brand: brand.name,
    changed,
    isActive: brand.isActive,
    isArchived: brand.isArchived,
    depositEnabled: brand.depositEnabled,
    depositPerLitre: Number(brand.depositPerLitre),
  });
  res.json({ success: true, data: brand });
});

const copyProducts = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const targetBrandId = parseId(req.params.id, 'Brand ID');
  const data = validate(schemas.copyBrandProducts, req, res);
  if (!data) return;
  const { sourceBrandId } = data;

  if (sourceBrandId === targetBrandId) {
    throw new AppError('Source and target brands must be different.', 400);
  }

  const [sourceBrand, targetBrand] = await Promise.all([
    prisma.brand.findUnique({ where: { id: sourceBrandId } }),
    prisma.brand.findUnique({ where: { id: targetBrandId } }),
  ]);
  if (!sourceBrand) throw new AppError('Source brand not found.', 404);
  if (!targetBrand) throw new AppError('Target brand not found.', 404);

  const [sourceCategories, sourceProducts] = await Promise.all([
    prisma.category.findMany({ where: { brandId: sourceBrandId } }),
    prisma.product.findMany({ where: { brandId: sourceBrandId, isActive: true } }),
  ]);

  const {
    copiedProducts,
    copiedCategories,
    copiedSalespersonAssignments,
    copiedSalespersonPrices,
  } = await prisma.$transaction(async (tx) => {
    const existingCatNames = new Set(
      (
        await tx.category.findMany({ where: { brandId: targetBrandId }, select: { name: true } })
      ).map((c) => c.name)
    );
    const existingProdNames = new Set(
      (
        await tx.product.findMany({ where: { brandId: targetBrandId }, select: { name: true } })
      ).map((p) => p.name)
    );

    const catsToCreate = sourceCategories.filter((c) => !existingCatNames.has(c.name));
    const prodsToCreate = sourceProducts.filter((p) => !existingProdNames.has(p.name));

    await Promise.all(
      catsToCreate.map((cat) =>
        tx.category.create({
          data: {
            brandId: targetBrandId,
            name: cat.name,
            displayOrder: cat.displayOrder,
            depositEnabled: cat.depositEnabled,
            ...depositHistory({ depositEnabled: false }, cat.depositEnabled),
          },
        })
      )
    );

    const createdProds = await Promise.all(
      prodsToCreate.map((prod) =>
        tx.product.create({
          data: {
            brandId: targetBrandId,
            name: prod.name,
            category: prod.category,
            unitType: prod.unitType,
            unitSize: prod.unitSize,
            mlPerCrate: prod.mlPerCrate,
            containerType: prod.containerType,
            unitsPerContainer: prod.unitsPerContainer,
            costPrice: prod.costPrice,
            sellingPrice: prod.sellingPrice,
            isActive: true,
            showInStockReceipt: prod.showInStockReceipt,
            salespersonEnabled: prod.salespersonEnabled,
            // Without this a copied product is billed at ₹0 to anyone with no price of their own.
            salespersonDefaultPrice: prod.salespersonDefaultPrice,
            depositEnabled: prod.depositEnabled,
            ...depositHistory({ depositEnabled: false }, prod.depositEnabled),
            displayOrder: prod.displayOrder,
          },
        })
      )
    );

    // Mirror salesperson product assignments and prices from source to newly created products
    const nameToNewId = Object.fromEntries(createdProds.map((p) => [p.name, p.id]));
    const sourceIdToNewId = Object.fromEntries(
      prodsToCreate.map((p) => [p.id, nameToNewId[p.name]])
    );
    const sourceProductIds = prodsToCreate.map((p) => p.id);

    const [sourceSPRows, sourcePriceRows] = await Promise.all([
      tx.salespersonProduct.findMany({
        // Switched-off rows too: they are the exceptions to a product that is enabled for everyone.
        where: { productId: { in: sourceProductIds } },
        select: { salespersonId: true, productId: true, isEnabled: true },
      }),
      tx.salespersonPrice.findMany({
        where: { productId: { in: sourceProductIds } },
        select: { salespersonId: true, productId: true, sellingPrice: true, effectiveFrom: true },
      }),
    ]);

    await Promise.all([
      ...sourceSPRows.map((row) =>
        tx.salespersonProduct.create({
          data: {
            salespersonId: row.salespersonId,
            productId: sourceIdToNewId[row.productId],
            isEnabled: row.isEnabled,
          },
        })
      ),
      ...sourcePriceRows.map((row) =>
        tx.salespersonPrice.create({
          data: {
            salespersonId: row.salespersonId,
            productId: sourceIdToNewId[row.productId],
            sellingPrice: row.sellingPrice,
            effectiveFrom: row.effectiveFrom,
          },
        })
      ),
    ]);

    return {
      copiedProducts: prodsToCreate.length,
      copiedCategories: catsToCreate.length,
      copiedSalespersonAssignments: sourceSPRows.length,
      copiedSalespersonPrices: sourcePriceRows.length,
    };
  });
  void audit(req, 'brand.productsCopied', {
    target: targetBrand.name,
    brandId: targetBrandId,
    brand: targetBrand.name,
    copiedFrom: sourceBrand.name,
    count: copiedProducts,
  });

  res.json({
    success: true,
    data: {
      copiedProducts,
      copiedCategories,
      copiedSalespersonAssignments,
      copiedSalespersonPrices,
      fromBrand: sourceBrand.name,
      toBrand: targetBrand.name,
    },
  });
});

module.exports = { getAll, reorder, create, update, copyProducts };
