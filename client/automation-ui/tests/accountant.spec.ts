import { expect, test } from '../src/fixtures';
import { AccountantAccess } from '../src/pages/AccountantAccess';
import { CollectionsPage } from '../src/pages/CollectionsPage';
import { DispatchSheetPage } from '../src/pages/DispatchSheetPage';
import { LoginPage } from '../src/pages/LoginPage';
import { ShellPage } from '../src/pages/ShellPage';
import { newIpad } from '../src/pages/SalesmanPages';
import type { Browser, Page } from '@playwright/test';
import { todayIST } from '../src/seed';

/**
 * An accountant has no Dairy module and works the salesman side: the stock entry lock is limited to today,
 * collections can be changed only if they recorded them and the date is unlocked, and dues cannot be loaded in bulk.
 * Each journey signs the accountant in on a separate iPad (a throwaway login made by the superadmin) and checks the
 * screen, not just the API.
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
  await expect(ipad).toHaveURL(/\/salesman\/payments$/);
  return ipad;
}

test.describe('Accountant', () => {
  test('has no Dairy module, in the menu or by its addresses', async ({ browser, superSeed }) => {
    const accountant = await superSeed.adminUser('accountant');

    const ipad = await signInAsAccountant(browser, accountant);
    try {
      const shell = new ShellPage(ipad);
      await shell.reveal();
      await expect(shell.link('Collections')).toBeVisible();
      for (const name of ['Dashboard', 'Dairy Reports', 'Nandini']) {
        await expect(shell.link(name)).toHaveCount(0);
      }

      for (const path of ['/', '/dairy/stock/nandini', '/dairy/payments', '/dairy/reports', '/reports/stock']) {
        await ipad.goto(path);
        await expect(ipad).toHaveURL(/\/salesman\/payments$/);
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
});
