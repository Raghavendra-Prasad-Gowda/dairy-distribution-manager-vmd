import { expect, test } from '../src/fixtures';
import { DashboardPage } from '../src/pages/DashboardPage';
import { CollectionsPage } from '../src/pages/CollectionsPage';
import { DairyPaymentsPage } from '../src/pages/DairyPaymentsPage';
import { DispatchSheetPage } from '../src/pages/DispatchSheetPage';
import { LoginPage } from '../src/pages/LoginPage';
import { newIpad } from '../src/pages/SalesmanPages';
import type { Browser, Page } from '@playwright/test';
import { StockReceiptPage } from '../src/pages/StockReceiptPage';
import { todayIST } from '../src/seed';

/**
 * An accountant works on today's books but cannot rewrite history: stock receipts are limited to today and
 * tomorrow, the stock entry lock to today, a payment can be recorded (dated today) but never edited or deleted, and dues
 * cannot be loaded in bulk. Each journey signs the accountant in on a separate iPad (a throwaway login made by
 * the superadmin) and checks the screen, not just the API.
 */
const yesterdayIST = (): string => {
  const [y = 0, m = 1, d = 1] = todayIST().split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
};

/** Signs the throwaway accountant in on a fresh iPad and waits until the app has landed on its home screen. */
async function signInAsAccountant(browser: Browser, account: { username: string; password: string }): Promise<Page> {
  const ipad = await newIpad(browser);
  const login = new LoginPage(ipad);
  await login.open();
  await login.signIn(account.username, account.password);
  await expect(new DashboardPage(ipad).heading).toBeVisible();
  return ipad;
}

test.describe('Accountant', () => {
  test('can enter stock received today and tomorrow, but past days are read-only until unlocked', async ({ page, browser, superSeed }) => {
    const brand = await superSeed.brand();
    const route = await superSeed.route(brand.id);
    const category = await superSeed.category(brand.id);
    const product = await superSeed.product(brand.id, { category: category.name, costPrice: 10, sellingPrice: 12 });
    // Yesterday's receipt (entered by an admin) is also what makes the route show on that day.
    await superSeed.stockReceipt(brand.id, yesterdayIST(), [{ productId: product.id, quantity: 3, unitPrice: 10 }], route.id);
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const stock = new StockReceiptPage(ipad, brand.name);
      await stock.open();
      await expect(stock.lockedNotice).toHaveCount(0);
      await expect(stock.maskedPrice(product.name)).toBeVisible();
      await stock.fill(product.name, 4);
      await stock.save(route.routeNumber);
      await ipad.reload();
      await expect(stock.quantity(product.name)).toHaveValue('4');

      await stock.goToNextDay();
      await expect(stock.submitButton).toBeDisabled();
      await expect(stock.lockedNotice).toHaveCount(0);
      await expect(stock.quantity(product.name)).toHaveValue('');
      await expect(stock.quantity(product.name)).toBeEnabled();
      await stock.goToPreviousDay();
      await expect(stock.quantity(product.name)).toHaveValue('4');

      await stock.goToPreviousDay();
      await expect(stock.lockedNotice).toBeVisible();
      await expect(stock.quantity(product.name)).toHaveValue('3');
      await expect(stock.quantity(product.name)).toBeDisabled();
      await expect(stock.saveButton(route.routeNumber)).toBeDisabled();

      // An admin unlocks yesterday (the default signed-in page), and the accountant can then change it.
      const admin = new StockReceiptPage(page, brand.name);
      await admin.open();
      await admin.goToPreviousDay();
      await admin.unlockForAccountantButton.click();
      await expect(admin.lockAgainButton).toBeVisible();

      await ipad.reload();
      await stock.goToPreviousDay();
      await stock.fill(product.name, 6);
      await stock.save(route.routeNumber);

      // Finalise & Submit locks today at once.
      await ipad.reload();
      await stock.finaliseAndSubmit();
      await expect(stock.lockedNotice).toBeVisible();
      await expect(stock.quantity(product.name)).toBeDisabled();
    } finally {
      await ipad.context().close();
    }
  });

  test('is warned about a route with no stock before submitting', async ({ browser, superSeed }) => {
    const brand = await superSeed.brand();
    const filled = await superSeed.route(brand.id);
    const empty = await superSeed.route(brand.id);
    const category = await superSeed.category(brand.id);
    const product = await superSeed.product(brand.id, { category: category.name, costPrice: 10, sellingPrice: 12 });
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const stock = new StockReceiptPage(ipad, brand.name);
      await stock.open();
      await stock.fill(product.name, 4);
      await stock.save(filled.routeNumber);

      await stock.submitButton.click();
      await expect(stock.emptyRouteWarning(empty.routeNumber)).toBeVisible();
      // Backing out leaves the day open so the missing route can still be entered.
      await stock.cancelSubmitButton.click();
      await expect(stock.lockedNotice).toHaveCount(0);
      await expect(stock.quantity(product.name)).toBeEnabled();

      await stock.finaliseAndSubmit();
      await expect(stock.lockedNotice).toBeVisible();
    } finally {
      await ipad.context().close();
    }
  });

  test('can correct a submitted day after an admin unlocks it, and submit it again', async ({ page, browser, superSeed }) => {
    const brand = await superSeed.brand();
    const route = await superSeed.route(brand.id);
    const category = await superSeed.category(brand.id);
    const product = await superSeed.product(brand.id, { category: category.name, costPrice: 10, sellingPrice: 12 });
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const stock = new StockReceiptPage(ipad, brand.name);
      await stock.open();
      await stock.fill(product.name, 4);
      await stock.save(route.routeNumber);
      await stock.finaliseAndSubmit();
      await expect(stock.quantity(product.name)).toBeDisabled();

      const admin = new StockReceiptPage(page, brand.name);
      await admin.open();
      await admin.unlockForAccountantButton.click();
      await expect(admin.lockAgainButton).toBeVisible();

      await ipad.reload();
      await stock.fill(product.name, 7);
      await stock.save(route.routeNumber);
      await stock.finaliseAndSubmit();
      await expect(stock.lockedNotice).toBeVisible();

      await ipad.reload();
      await expect(stock.quantity(product.name)).toHaveValue('7');
      await expect(stock.quantity(product.name)).toBeDisabled();
    } finally {
      await ipad.context().close();
    }
  });

  test('can lock and unlock today\'s stock entry but not a past one', async ({ browser, superSeed }) => {
    const brand = await superSeed.brand();
    const product = await superSeed.product(brand.id, { costPrice: 10, sellingPrice: 12 });
    await superSeed.enableForSalespeople(product.id, 15);
    const salesperson = await superSeed.salesperson();
    const line = [{ productId: product.id, quantity: 4, unitPrice: 15 }];
    await superSeed.dispatch(salesperson.id, todayIST(), line, true);
    await superSeed.dispatch(salesperson.id, yesterdayIST(), line, true);
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const sheet = new DispatchSheetPage(ipad);
      await sheet.open();
      await sheet.select(salesperson.name);
      await expect(sheet.unlockButton).toBeVisible();
      await sheet.unlockButton.click();
      await sheet.confirmLockChange(/Unlock/);
      await expect(sheet.lockButton).toBeVisible();
      await sheet.lockButton.click();
      await sheet.confirmLockChange(/Lock/);
      await expect(sheet.unlockButton).toBeVisible();

      await sheet.goToPreviousDay();
      await sheet.select(salesperson.name);
      await expect(sheet.lockedBadge).toBeVisible();
      await expect(sheet.unlockButton).toHaveCount(0);
      await expect(sheet.lockButton).toHaveCount(0);
      await expect(sheet.openForEntryButton).toHaveCount(0);
    } finally {
      await ipad.context().close();
    }
  });

  test('can record a collection dated today but cannot edit, delete or bulk-load them', async ({ browser, superSeed }) => {
    const brand = await superSeed.brand();
    const product = await superSeed.product(brand.id, { costPrice: 10, sellingPrice: 12 });
    await superSeed.enableForSalespeople(product.id, 15);
    const salesperson = await superSeed.salesperson();
    await superSeed.dispatch(salesperson.id, todayIST(), [{ productId: product.id, quantity: 4, unitPrice: 15 }]);
    await superSeed.salespersonPayment(salesperson.id, 10, todayIST(), 'Cash', 'E2E-OLD');
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const collections = new CollectionsPage(ipad);
      await collections.open();
      await collections.select(salesperson.name);
      await expect(collections.bulkTopUpButton).toHaveCount(0);
      await expect(collections.paymentDate).toBeDisabled();
      await expect(collections.paymentDate).toHaveValue(todayIST());

      await collections.record(20, 'Cash', 'E2E-NEW');
      for (const reference of ['E2E-OLD', 'E2E-NEW']) {
        const row = collections.historyRow(reference);
        await expect(row).toBeVisible();
        await expect(collections.editButton(row)).toHaveCount(0);
        await expect(collections.deleteButton(row)).toHaveCount(0);
      }
    } finally {
      await ipad.context().close();
    }
  });

  test('cannot edit or delete a payment to the dairy', async ({ browser, superSeed }) => {
    const brand = await superSeed.brand();
    await superSeed.dairyPayment(brand.id, 100, todayIST(), 'Cash', 'E2E-KEEP');
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const payments = new DairyPaymentsPage(ipad);
      await payments.open(brand.id);
      await expect(payments.paymentDate).toBeDisabled();
      const row = payments.historyRow('E2E-KEEP');
      await expect(row).toBeVisible();
      await expect(payments.editButton(row)).toHaveCount(0);
      await expect(payments.deleteButton(row)).toHaveCount(0);
    } finally {
      await ipad.context().close();
    }
  });
});
