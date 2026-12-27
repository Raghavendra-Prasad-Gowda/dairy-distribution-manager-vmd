import { expect, test } from '../src/fixtures';
import { AccountantAccess } from '../src/pages/AccountantAccess';
import { DashboardPage } from '../src/pages/DashboardPage';
import { CollectionsPage } from '../src/pages/CollectionsPage';
import { DairyPaymentsPage } from '../src/pages/DairyPaymentsPage';
import { DispatchSheetPage } from '../src/pages/DispatchSheetPage';
import { LoginPage } from '../src/pages/LoginPage';
import { ShellPage } from '../src/pages/ShellPage';
import { newIpad } from '../src/pages/SalesmanPages';
import type { Browser, Page } from '@playwright/test';
import { StockReceiptPage } from '../src/pages/StockReceiptPage';
import { todayIST } from '../src/seed';

/**
 * An accountant works on today's books but cannot rewrite history: stock receipts are limited to today and
 * tomorrow, the stock entry lock to today, payments and collections can be changed only if they recorded them and
 * the date is unlocked, and dues cannot be loaded in bulk. Each journey signs the accountant in on a separate iPad
 * (a throwaway login made by the superadmin) and checks the screen, not just the API.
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
      await stock.fill(product.name, 4);
      await stock.save(route.routeNumber);
      await ipad.reload();
      await expect(stock.quantity(product.name)).toHaveValue('4');

      await stock.goToNextDay();
      await expect(stock.submitButton).toBeDisabled(); // nothing saved for tomorrow yet
      await expect(stock.lockedNotice).toHaveCount(0);
      await expect(stock.quantity(product.name)).toHaveValue('');
      await stock.fill(product.name, 2);
      await stock.save(route.routeNumber);
      await stock.finaliseAndSubmit();
      await expect(stock.quantity(product.name)).toBeDisabled();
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
      // Locked figures are shown bolder so they stay readable.
      await expect(stock.quantity(product.name)).toHaveCSS('font-weight', '800');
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
      await expect(stock.quantity(product.name)).toHaveCSS('font-weight', '700');
      await stock.finaliseAndSubmit();
      await expect(stock.quantity(product.name)).toBeDisabled();
      await expect(stock.quantity(product.name)).toHaveCSS('font-weight', '800');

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

  test('has no Dairy Reports, in the menu or by their address', async ({ browser, superSeed }) => {
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const shell = new ShellPage(ipad);
      await shell.goTo('Dashboard');
      await shell.reveal();
      await expect(shell.link('Dashboard')).toBeVisible();
      await expect(shell.link('Dairy Reports')).toHaveCount(0);

      const dashboard = new DashboardPage(ipad);
      for (const path of ['/dairy/reports', '/reports/dairy', '/reports/stock', '/reports/deposit']) {
        await ipad.goto(path);
        await expect(dashboard.heading).toBeVisible();
        await expect(ipad).not.toHaveURL(new RegExp(path));
      }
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

  test('records, corrects and deletes their own collections, and catches up a missed one once unlocked', async ({ page, browser, superSeed }) => {
    const salesperson = await superSeed.salesperson();
    await superSeed.salespersonPayment(salesperson.id, 10, todayIST(), 'Cash', 'E2E-ADMINS');
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const collections = new CollectionsPage(ipad);
      const access = new AccountantAccess(ipad);
      await collections.open();
      await collections.select(salesperson.name);
      await expect(collections.bulkTopUpButton).toHaveCount(0);
      await expect(access.date).toHaveCount(0);

      // Their own entry can be corrected without a PIN; the admin's cannot be touched.
      await collections.record(20, 'Cash', 'E2E-MINE');
      const mine = collections.historyRow('E2E-MINE');
      await expect(collections.editButton(collections.historyRow('E2E-ADMINS'))).toHaveCount(0);
      await expect(collections.deleteButton(collections.historyRow('E2E-ADMINS'))).toHaveCount(0);
      await collections.openOwnEdit(mine);
      await collections.saveEdit({ amount: 25 });
      await expect(mine).toContainText('25');

      // A past date is locked until an admin opens it.
      await collections.paymentDate.fill(yesterdayIST());
      await expect(access.blockedNotice).toBeVisible();
      await expect(collections.recordButton).toBeDisabled();

      const admin = new CollectionsPage(page);
      const adminAccess = new AccountantAccess(page);
      await admin.open();
      await admin.select(salesperson.name);
      await adminAccess.date.fill(yesterdayIST());
      await adminAccess.change(adminAccess.unlockButton);
      await expect(adminAccess.lockButton).toBeVisible();

      await ipad.reload();
      await collections.select(salesperson.name);
      await collections.paymentDate.fill(yesterdayIST());
      await expect(access.blockedNotice).toHaveCount(0);
      await collections.record(30, 'Cash', 'E2E-MISSED');
      await collections.deleteOwn(collections.historyRow('E2E-MISSED'));
      await expect(collections.historyRow('E2E-MISSED')).toHaveCount(0);

      // Locking today takes their entry's edit and delete away.
      await adminAccess.date.fill(todayIST());
      await adminAccess.change(adminAccess.lockButton);
      await ipad.reload();
      await collections.select(salesperson.name);
      await expect(access.blockedNotice).toBeVisible();
      await expect(mine).toBeVisible();
      await expect(collections.editButton(mine)).toHaveCount(0);
      await expect(collections.deleteButton(mine)).toHaveCount(0);
    } finally {
      await ipad.context().close();
    }
  });

  test('has a past date of collections unlocked and locked for every salesperson at once', async ({ page, browser, superSeed }) => {
    const first = await superSeed.salesperson();
    const second = await superSeed.salesperson();
    const accountant = await superSeed.adminUser('accountant');
    // A past date, locked again at the end: locking today for everyone would disturb other journeys.
    const date = todayIST(-2);

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const admin = new CollectionsPage(page);
      const adminAccess = new AccountantAccess(page);
      await admin.open();
      await admin.select(first.name);
      await adminAccess.date.fill(date);
      await adminAccess.change(adminAccess.unlockAllButton);
      await expect(adminAccess.lockButton).toBeVisible();

      const collections = new CollectionsPage(ipad);
      const access = new AccountantAccess(ipad);
      await collections.open();
      await collections.select(second.name);
      await collections.paymentDate.fill(date);
      await expect(collections.paymentDate).toHaveValue(date);
      await collections.record(15, 'Cash', 'E2E-ALL');

      await adminAccess.change(adminAccess.lockAllButton);
      await expect(adminAccess.unlockButton).toBeVisible();
      await ipad.reload();
      await collections.select(second.name);
      await collections.paymentDate.fill(date);
      await expect(access.blockedNotice).toBeVisible();
      await expect(collections.deleteButton(collections.historyRow('E2E-ALL'))).toHaveCount(0);
    } finally {
      await ipad.context().close();
    }
  });

  test('can change their dairy payment until the stock is submitted, then only after an admin unlocks', async ({ page, browser, superSeed }) => {
    const brand = await superSeed.brand();
    const route = await superSeed.route(brand.id);
    const category = await superSeed.category(brand.id);
    const product = await superSeed.product(brand.id, { category: category.name, costPrice: 10, sellingPrice: 12 });
    await superSeed.dairyPayment(brand.id, 100, todayIST(), 'Cash', 'E2E-ADMINS');
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const payments = new DairyPaymentsPage(ipad);
      const access = new AccountantAccess(ipad);
      await payments.open(brand.id);
      await payments.record(50, 'UPI', 'E2E-MINE');
      const mine = payments.historyRow('E2E-MINE');
      await expect(payments.editButton(payments.historyRow('E2E-ADMINS'))).toHaveCount(0);
      await payments.openOwnEdit(mine);
      await payments.saveEdit({ amount: 60 });
      await expect(mine).toContainText('60');

      const stock = new StockReceiptPage(ipad, brand.name);
      await stock.open();
      await stock.fill(product.name, 4);
      await stock.save(route.routeNumber);
      await stock.finaliseAndSubmit();

      await payments.open(brand.id);
      await expect(access.blockedNotice).toBeVisible();
      await expect(payments.recordButton).toBeDisabled();
      await expect(mine).toBeVisible();
      await expect(payments.editButton(mine)).toHaveCount(0);
      await expect(payments.deleteButton(mine)).toHaveCount(0);

      const admin = new DairyPaymentsPage(page);
      const adminAccess = new AccountantAccess(page);
      await admin.open(brand.id);
      await adminAccess.change(adminAccess.unlockButton);

      await payments.open(brand.id);
      await payments.deleteOwn(mine);
      await expect(mine).toHaveCount(0);
    } finally {
      await ipad.context().close();
    }
  });
});
