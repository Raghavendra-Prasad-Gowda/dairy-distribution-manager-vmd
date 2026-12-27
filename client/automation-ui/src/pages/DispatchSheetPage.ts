import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /salesman/dispatch-sheet — what each salesperson took out on a day, and the lock on their entry. */
export class DispatchSheetPage extends BasePage {
  readonly search: Locator;

  constructor(page: Page) {
    super(page);
    this.search = page.getByPlaceholder('Search salesperson…');
  }

  async open(): Promise<void> {
    await this.page.goto('/salesman/dispatch-sheet');
    await this.page.getByRole('heading', { name: 'Daily Dispatch Sheet' }).waitFor();
  }

  /** The sidebar entry for a salesperson: their name plus the day's total, or "No entry". */
  entry(name: string): Locator {
    return this.page.getByRole('complementary').getByRole('button', { name: new RegExp(name) });
  }

  /**
   * Opens a salesperson's panel. Other people's entries may already be selected (shared environment), so the click
   * is retried until the panel's own footer names this salesperson.
   */
  async select(name: string): Promise<void> {
    await this.search.fill(name);
    await expect(async () => {
      await this.entry(name).click();
      await expect(this.panelFor(name)).toBeVisible({ timeout: 2_000 });
    }).toPass();
  }

  /** The detail panel on the right. */
  get detail(): Locator {
    return this.page.getByRole('main');
  }

  /** The detail panel's footer, which names the salesperson currently open. */
  panelFor(name: string): Locator {
    return this.page.getByText(`${name} · `);
  }

  /** The brand's name on its band in the selected salesperson's table. */
  brandBand(name: string): Locator {
    return this.detail.getByRole('table').getByText(name, { exact: true });
  }

  /** Scrolls the table as far right as it goes and says how far it moved. */
  async scrollTableRight(): Promise<number> {
    return this.detail.getByRole('table').evaluate((table) => {
      const box = table.parentElement as HTMLElement;
      box.scrollLeft = box.scrollWidth;
      return box.scrollLeft;
    });
  }

  get lockedBadge(): Locator {
    return this.detail.getByText('Locked', { exact: true });
  }

  get unlockButton(): Locator {
    return this.detail.getByRole('button', { name: 'Unlock' });
  }

  get lockButton(): Locator {
    return this.detail.getByRole('button', { name: 'Lock', exact: true });
  }

  async goToPreviousDay(): Promise<void> {
    await this.page.getByRole('button', { name: 'Previous day' }).click();
  }

  get openForEntryButton(): Locator {
    return this.detail.getByRole('button', { name: 'Open for Entry' });
  }

  /** Confirms the lock/unlock question that follows pressing the button. */
  async confirmLockChange(buttonName: string | RegExp): Promise<void> {
    const changed = this.page.waitForResponse(
      (r) => r.request().method() === 'PATCH' && /\/dispatches\/\d+\/(lock|unlock)$/.test(new URL(r.url()).pathname),
    );
    await this.page.getByRole('dialog').getByRole('button', { name: buttonName }).click();
    await changed;
  }
}
