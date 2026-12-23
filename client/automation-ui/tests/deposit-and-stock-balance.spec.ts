import { expect, test } from '../src/fixtures';
import { CategorySetupPage } from '../src/pages/CategorySetupPage';
import { DairyPaymentsPage } from '../src/pages/DairyPaymentsPage';
import { ProductsSetupPage } from '../src/pages/ProductsSetupPage';
import { rupees } from '../src/pages/DashboardPage';
import { DepositReportPage, StockBalancePage } from '../src/pages/ReportsPages';
import { newSuperadminIpad } from '../src/pages/SalesmanPages';
import { TopUpDialog } from '../src/pages/TopUpDialog';
import { todayIST } from '../src/seed';

/**
 * Deposits are refundable crate money held with a brand: they follow stock received (litres x rate) and are kept
 * apart from what is owed for stock. The stock balance shows received against dispatched, per salesperson.
 */
test.describe('Deposit report', () => {
  test('stock in crates earns a deposit, and a deposit top-up adds to it without touching the stock balance', async ({
    browser,
    superSeed,
  }) => {
    const brand = await superSeed.brand();
    const product = await superSeed.depositProduct(brand.id, 4); // ₹4 per litre
    // 10 bottles x 0.5 L x ₹4 = ₹20 deposit; stock itself is 10 x ₹10 = ₹100 a day. Deposit was switched on today, so
    // yesterday's stock carries none.
    await superSeed.stockReceipt(brand.id, todayIST(-1), [{ productId: product.id, quantity: 10, unitPrice: 10 }]);
    await superSeed.stockReceipt(brand.id, todayIST(), [{ productId: product.id, quantity: 10, unitPrice: 10 }]);

    const ipad = await newSuperadminIpad(browser);
    try {
      const report = new DepositReportPage(ipad);
      await report.open(brand.name);
      await expect(report.totalDeposit).toHaveText(rupees(0)); // opens on yesterday
      await report.showDay(todayIST());
      await expect(report.totalDeposit).toHaveText(rupees(20));

      const topUp = TopUpDialog.forDeposit(ipad);
      await topUp.open();
      await topUp.pick(brand.name);
      await topUp.addAmount(300);
      await expect(report.totalDeposit).toHaveText(rupees(320)); // 20 earned + 300 loaded

      // The top-up never reaches the dairy ledger: we owe two days of stock (₹200) plus the deposit earned (₹20),
      // and the ₹300 top-up adds nothing to that.
      await new DairyPaymentsPage(ipad).open(brand.id);
      await expect(new DairyPaymentsPage(ipad).youOwe).toHaveText(rupees(220));
    } finally {
      await ipad.context().close();
    }
  });

  test('a deposit top-up can be deleted again, restoring the total', async ({ browser, superSeed }) => {
    const brand = await superSeed.brand();
    const product = await superSeed.depositProduct(brand.id, 4);
    await superSeed.stockReceipt(brand.id, todayIST(), [{ productId: product.id, quantity: 10, unitPrice: 10 }]);

    const ipad = await newSuperadminIpad(browser);
    try {
      const report = new DepositReportPage(ipad);
      await report.open(brand.name);
      await report.showDay(todayIST());
      const topUp = TopUpDialog.forDeposit(ipad);
      await topUp.open();
      await topUp.pick(brand.name);
      await topUp.addAmount(300);
      await expect(report.totalDeposit).toHaveText(rupees(320));

      await report.removeTopUp();
      await expect(report.totalDeposit).toHaveText(rupees(20));
    } finally {
      await ipad.context().close();
    }
  });
});

test.describe('Crate deposit switches', () => {
  test('deposit is earned only while the category and the product are both switched on', async ({
    browser,
    superSeed,
  }) => {
    const brand = await superSeed.brand();
    const on = await superSeed.call('superadmin', 'put', `/brands/${brand.id}`, {
      depositEnabled: true,
      depositPerLitre: 4,
    });
    expect(on.ok()).toBeTruthy();
    const category = await superSeed.category(brand.id);
    const product = await superSeed.product(brand.id, {
      category: category.name,
      unitType: 'ml',
      unitSize: 500,
      containerType: 'crate',
      unitsPerContainer: 12,
    });
    await superSeed.stockReceipt(brand.id, todayIST(), [{ productId: product.id, quantity: 10, unitPrice: 10 }]);

    const ipad = await newSuperadminIpad(browser);
    try {
      const report = new DepositReportPage(ipad);
      const expectToday = async (amount: number) => {
        await report.open(brand.name);
        await report.showDay(todayIST());
        await expect(report.totalDeposit).toHaveText(rupees(amount));
      };
      await expectToday(0); // neither switch is on yet

      const categories = new CategorySetupPage(ipad);
      await categories.open(brand.name);
      await categories.toggleDeposit(category.name);
      const products = new ProductsSetupPage(ipad);
      await products.open(brand.name);
      await products.toggleDeposit(product.name);
      await expectToday(20); // 10 x 0.5 L x ₹4

      await products.open(brand.name);
      await products.toggleDeposit(product.name);
      await expectToday(0); // switched off again
    } finally {
      await ipad.context().close();
    }
  });
});

test.describe('Stock balance', () => {
  test('shows what was received, what each salesperson took and what is left', async ({ page, superSeed }) => {
    const brand = await superSeed.brand();
    const product = await superSeed.product(brand.id, { costPrice: 10, sellingPrice: 12 });
    await superSeed.enableForSalespeople(product.id, 15);
    await superSeed.stockReceipt(brand.id, todayIST(), [{ productId: product.id, quantity: 100, unitPrice: 10 }]);
    const salesperson = await superSeed.salesperson();
    await superSeed.dispatch(salesperson.id, todayIST(), [{ productId: product.id, quantity: 4, unitPrice: 15 }], true);

    const balance = new StockBalancePage(page);
    await balance.open();
    await balance.selectBrand(brand.name);

    await expect(balance.chip('Supply')).toHaveText('100');
    await expect(balance.chip('Dispatched')).toHaveText('4');
    await expect(balance.chip('Shortage')).toHaveText('96'); // received minus dispatched
    await expect(balance.row(salesperson.name)).toContainText('4');
    await expect(page.getByRole('columnheader', { name: product.name })).toBeVisible();
  });

  test('a day with nothing dispatched says so', async ({ page }) => {
    const balance = new StockBalancePage(page);
    await balance.open();
    await balance.setDate('2000-01-01'); // long before the first dispatch
    await expect(balance.noData).toBeVisible();
  });
});
