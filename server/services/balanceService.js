const prisma = require('../lib/prisma');
const { qualifiesForDeposit, calculateLineDeposit, depositRateOn } = require('./depositRules');
const money = require('../utils/money');

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Computes the DairyBalance figures for a single date WITHOUT persisting them.
 * This is the single source of truth for the dairy balance formula — both the
 * ledger writer (_calcDairyBalance) and the read-time fallback
 * (computeDairyBalance) go through here so they can never drift.
 *
 * Formula: closing = opening + stockValue + depositValue + topUpAmount − amountPaid
 */
async function _computeDairyBalance(brandId, balanceDate, tx = prisma) {
  const prev = await tx.dairyBalance.findFirst({
    where: { brandId, balanceDate: { lt: balanceDate } },
    orderBy: { balanceDate: 'desc' },
  });
  const openingBalance = Number(prev?.closingBalance ?? 0);

  const [brand, receipts, categories, paymentAgg, topUpAgg] = await Promise.all([
    tx.brand.findUnique({
      where: { id: brandId },
      select: {
        depositEnabled: true,
        depositPerLitre: true,
        depositPeriods: true,
        depositRates: true,
      },
    }),
    tx.stockReceipt.findMany({
      where: { brandId, receiptDate: balanceDate },
      select: {
        quantity: true,
        unitPrice: true,
        product: {
          select: {
            unitType: true,
            unitSize: true,
            containerType: true,
            category: true,
            depositEnabled: true,
            depositPeriods: true,
          },
        },
      },
    }),
    tx.category.findMany({
      where: { brandId },
      select: { name: true, depositEnabled: true, depositPeriods: true },
    }),
    tx.dairyPayment.aggregate({
      where: { brandId, paymentDate: balanceDate, isTopUp: false },
      _sum: { amount: true },
    }),
    // Top-ups are dues owed to the brand from before the app — they ADD to
    // what the dairy owes, so they are summed separately and added.
    tx.dairyPayment.aggregate({
      where: { brandId, paymentDate: balanceDate, isTopUp: true },
      _sum: { amount: true },
    }),
  ]);

  const stockValue = money.sumBy(receipts, (r) => money.multiply(r.quantity, r.unitPrice));

  const categoriesByName = new Map(categories.map((c) => [c.name, c]));

  const depositValue = receipts.reduce((sum, r) => {
    if (!qualifiesForDeposit(r.product, brand, categoriesByName, balanceDate)) return sum;
    return money.add(
      sum,
      calculateLineDeposit(r.quantity, r.product.unitSize, depositRateOn(brand, balanceDate))
    );
  }, 0);

  const amountPaid = Number(paymentAgg._sum.amount ?? 0);
  const topUpAmount = Number(topUpAgg._sum.amount ?? 0);
  const closingBalance = money.subtract(
    money.add(openingBalance, stockValue, depositValue, topUpAmount),
    amountPaid
  );

  return {
    brandId,
    balanceDate,
    openingBalance,
    stockValue,
    depositValue,
    topUpAmount,
    amountPaid,
    closingBalance,
  };
}

/**
 * Computes and upserts DairyBalance for a single date.
 * Accepts an optional transaction client (tx) so it can run inside a
 * serializable transaction when cascading multiple dates.
 */
async function _calcDairyBalance(brandId, balanceDate, tx = prisma) {
  const b = await _computeDairyBalance(brandId, balanceDate, tx);
  return tx.dairyBalance.upsert({
    where: { brandId_balanceDate: { brandId, balanceDate } },
    update: {
      openingBalance: b.openingBalance,
      stockValue: b.stockValue,
      depositValue: b.depositValue,
      topUpAmount: b.topUpAmount,
      amountPaid: b.amountPaid,
      closingBalance: b.closingBalance,
    },
    create: {
      brandId,
      balanceDate,
      openingBalance: b.openingBalance,
      stockValue: b.stockValue,
      depositValue: b.depositValue,
      topUpAmount: b.topUpAmount,
      amountPaid: b.amountPaid,
      closingBalance: b.closingBalance,
    },
  });
}

/**
 * Computes the SalespersonBalance figures for a single date WITHOUT persisting.
 * Single source of truth for the salesperson balance formula, shared by the
 * ledger writer and the read-time fallback.
 *
 * Formula: closing = opening + stockGiven + topUpAmount − amountPaid
 */
async function _computeSalespersonBalance(salespersonId, balanceDate, tx = prisma) {
  const [prev, dispatchAgg, paymentAgg, topUpAgg] = await Promise.all([
    tx.salespersonBalance.findFirst({
      where: { salespersonId, balanceDate: { lt: balanceDate } },
      orderBy: { balanceDate: 'desc' },
    }),
    tx.stockDispatch.aggregate({
      where: { salespersonId, dispatchDate: balanceDate },
      _sum: { totalAmount: true },
    }),
    tx.salespersonPayment.aggregate({
      where: { salespersonId, paymentDate: balanceDate, isTopUp: false },
      _sum: { amount: true },
    }),
    // Top-ups are pre-existing dues loaded by an admin — they ADD to what the
    // salesman owes, so they are summed separately and added, not subtracted.
    tx.salespersonPayment.aggregate({
      where: { salespersonId, paymentDate: balanceDate, isTopUp: true },
      _sum: { amount: true },
    }),
  ]);

  const openingBalance = Number(prev?.closingBalance ?? 0);
  const stockGiven = Number(dispatchAgg._sum.totalAmount ?? 0);
  const amountPaid = Number(paymentAgg._sum.amount ?? 0);
  const topUpAmount = Number(topUpAgg._sum.amount ?? 0);
  const closingBalance = money.subtract(
    money.add(openingBalance, stockGiven, topUpAmount),
    amountPaid
  );

  return {
    salespersonId,
    balanceDate,
    openingBalance,
    stockGiven,
    topUpAmount,
    amountPaid,
    closingBalance,
  };
}

/**
 * Computes and upserts SalespersonBalance for a single date.
 * Accepts an optional transaction client (tx).
 */
async function _calcSalespersonBalance(salespersonId, balanceDate, tx = prisma) {
  const b = await _computeSalespersonBalance(salespersonId, balanceDate, tx);
  return tx.salespersonBalance.upsert({
    where: { salespersonId_balanceDate: { salespersonId, balanceDate } },
    update: {
      openingBalance: b.openingBalance,
      stockGiven: b.stockGiven,
      topUpAmount: b.topUpAmount,
      amountPaid: b.amountPaid,
      closingBalance: b.closingBalance,
    },
    create: {
      salespersonId,
      balanceDate,
      openingBalance: b.openingBalance,
      stockGiven: b.stockGiven,
      topUpAmount: b.topUpAmount,
      amountPaid: b.amountPaid,
      closingBalance: b.closingBalance,
    },
  });
}

// ─── Cascade helper ───────────────────────────────────────────────────────────

async function _cascadeDairy(brandId, balanceDate, tx) {
  await _calcDairyBalance(brandId, balanceDate, tx);
  const subsequent = await tx.dairyBalance.findMany({
    where: { brandId, balanceDate: { gt: balanceDate } },
    orderBy: { balanceDate: 'asc' },
    select: { balanceDate: true },
  });
  for (const row of subsequent) {
    await _calcDairyBalance(brandId, row.balanceDate, tx);
  }
}

async function _cascadeSalesperson(salespersonId, balanceDate, tx) {
  await _calcSalespersonBalance(salespersonId, balanceDate, tx);
  const subsequent = await tx.salespersonBalance.findMany({
    where: { salespersonId, balanceDate: { gt: balanceDate } },
    orderBy: { balanceDate: 'asc' },
    select: { balanceDate: true },
  });
  for (const row of subsequent) {
    await _calcSalespersonBalance(salespersonId, row.balanceDate, tx);
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Recalculate DairyBalance for brand+date, cascading forward.
 *
 * Accepts an optional `tx` so callers can roll the cascade into their own
 * transaction. If omitted, runs in its own serializable transaction.
 *
 * Formula: closing = opening + stockValue + depositValue + topUpAmount − amountPaid
 */
async function recalculateDairyBalance(brandId, date, tx = null) {
  const balanceDate = new Date(date);
  if (tx) {
    await _cascadeDairy(brandId, balanceDate, tx);
  } else {
    await prisma.$transaction((innerTx) => _cascadeDairy(brandId, balanceDate, innerTx), {
      isolationLevel: 'Serializable',
    });
  }
}

/**
 * Recalculate SalespersonBalance for salesperson+date, cascading forward.
 *
 * Accepts an optional `tx` so callers can roll the cascade into their own
 * transaction. If omitted, runs in its own serializable transaction.
 *
 * Formula: closing = opening + stockGiven + topUpAmount − amountPaid
 */
async function recalculateSalespersonBalance(salespersonId, date, tx = null) {
  const balanceDate = new Date(date);
  if (tx) {
    await _cascadeSalesperson(salespersonId, balanceDate, tx);
  } else {
    await prisma.$transaction(
      (innerTx) => _cascadeSalesperson(salespersonId, balanceDate, innerTx),
      { isolationLevel: 'Serializable' }
    );
  }
}

/**
 * Read-only dairy balance snapshot for a date, WITHOUT persisting a row.
 * Used by read endpoints when no DairyBalance row exists yet for the date,
 * so the on-the-fly figure matches exactly what the cascade would have written.
 */
async function computeDairyBalance(brandId, date, tx = prisma) {
  return _computeDairyBalance(brandId, new Date(date), tx);
}

/**
 * Read-only salesperson balance snapshot for a date, WITHOUT persisting a row.
 */
async function computeSalespersonBalance(salespersonId, date, tx = prisma) {
  return _computeSalespersonBalance(salespersonId, new Date(date), tx);
}

/** Serialize a persisted DairyBalance row to the numeric snapshot shape. */
function serializeBalance(existing) {
  return {
    ...existing,
    openingBalance: Number(existing.openingBalance),
    stockValue: Number(existing.stockValue),
    depositValue: Number(existing.depositValue ?? 0),
    topUpAmount: Number(existing.topUpAmount ?? 0),
    amountPaid: Number(existing.amountPaid),
    closingBalance: Number(existing.closingBalance),
  };
}

/**
 * Resolve a brand+date balance snapshot from a (possibly pre-fetched) persisted
 * row, falling back to an on-the-fly compute via balanceService — the SINGLE
 * source of truth for the formula — so the fallback can never disagree with the
 * cascade (top-ups add, deposit rules identical to the writer).
 */
function resolveDairyBalance(brandId, date, existing) {
  return existing ? serializeBalance(existing) : computeDairyBalance(brandId, date);
}

/** The balance snapshot of every active brand for a date, as the Dashboard shows it. */
async function dairyBalancesOn(date) {
  const brands = await prisma.brand.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  // Batch-fetch every persisted row for the date in ONE query instead of a
  // findUnique per brand (the common path where rows already exist). Only
  // brands with no cached row fall through to a compute.
  const existingRows = await prisma.dairyBalance.findMany({
    where: { balanceDate: new Date(date), brandId: { in: brands.map((b) => b.id) } },
  });
  const existingByBrand = new Map(existingRows.map((r) => [r.brandId, r]));

  return Promise.all(
    brands.map(async (b) => {
      const bal = await resolveDairyBalance(b.id, date, existingByBrand.get(b.id));
      return { brandId: b.id, brandName: b.name, ...bal };
    })
  );
}

module.exports = {
  recalculateDairyBalance,
  recalculateSalespersonBalance,
  computeDairyBalance,
  resolveDairyBalance,
  dairyBalancesOn,
  computeSalespersonBalance,
};
