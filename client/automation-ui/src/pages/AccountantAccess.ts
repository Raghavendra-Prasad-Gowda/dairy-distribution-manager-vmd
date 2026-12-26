import { expect, type Locator, type Page } from '@playwright/test';

/** The admin's "Accountant entries" bar, and what the accountant sees on the payment form, on both payment pages. */
export class AccountantAccess {
  readonly date: Locator;
  readonly unlockButton: Locator;
  readonly lockButton: Locator;
  readonly lockAllButton: Locator;
  readonly unlockAllButton: Locator;
  /** Why the accountant cannot record a payment for the chosen date. */
  readonly blockedNotice: Locator;

  constructor(private readonly page: Page) {
    this.date = page.getByLabel('Accountant entries date');
    this.unlockButton = page.getByRole('button', { name: 'Unlock entries', exact: true });
    this.lockButton = page.getByRole('button', { name: 'Lock entries', exact: true });
    this.lockAllButton = page.getByRole('button', { name: 'Lock all entries', exact: true });
    this.unlockAllButton = page.getByRole('button', { name: 'Unlock all entries', exact: true });
    this.blockedNotice = page.getByRole('alert').filter({ hasText: 'Entries for this date are locked' });
  }

  /** Clicks a lock or unlock button and waits for the save and its notice. */
  async change(button: Locator): Promise<void> {
    const saved = this.page.waitForResponse(
      (r) => r.request().method() === 'PUT' && /\/lock(-all)?$/.test(new URL(r.url()).pathname),
    );
    await button.click();
    expect((await saved).status()).toBe(200);
    const ok = this.page.getByRole('button', { name: 'OK', exact: true });
    await ok.click();
    await expect(ok).toHaveCount(0);
  }
}
