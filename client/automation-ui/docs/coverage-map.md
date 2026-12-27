# Business-flow coverage map

[Suite README](../README.md)

Every critical business flow of the app, the UI journey that covers it, and what is deliberately left to other layers.
Status: ✅ covered by a UI journey · 🟡 partly · ⏭️ left to another suite (reason given).

## Money path - dairy side

| Flow | Status | Journey |
|---|---|---|
| Receive stock per route, re-price a saved quantity, persists after reload | ✅ | `dairy-ledger` |
| Dashboard shows the brand's outstanding / credit and a Pay Now link | ✅ | `dairy-ledger` |
| Record payment, balance drops everywhere, delete it (edit PIN) restores | ✅ | `dairy-ledger` |
| Full payment clears, overpayment shows credit | ✅ | `dairy-ledger` |
| Zero amount refused | ✅ | `dairy-ledger` |
| Opening dues loaded as a bulk top-up (superadmin), adds to the balance | ✅ | `opening-balances` |
| Bulk top-up hidden from plain admins | ✅ | `opening-balances` |
| Edit a payment behind the PIN (amount, mode, reference); cancel changes nothing | ✅ | `payment-history` |
| Payment history: search, mode/reference filters, clear, 15-per-page paging | ✅ | `payment-history` |
| Dairy statement, stock summary (route filter) | ✅ | `reports` |
| Deposit report: crate deposit from stock (litres x rate), deposit top-up adds to it, delete restores; ledger untouched | ✅ | `deposit-and-stock-balance` |

## Accountant limits

| Flow | Status | Journey |
|---|---|---|
| Accountant enters stock received today; past days are read-only (cell and Save disabled, notice shown) | ✅ | `accountant` |
| Accountant locks/unlocks today's stock entry; no lock, unlock or Open for Entry on a past day | ✅ | `accountant` |
| Accountant records, edits and deletes their own collections without a PIN; not the admin's; past date blocked until unlocked; admin lock removes edit/delete | ✅ | `accountant` |
| Admin unlocks and locks a past date of collections for every salesperson at once | ✅ | `accountant` |
| Accountant edits their own dairy payment until the stock is submitted; blocked until an admin unlocks | ✅ | `accountant` |
| Submitted stock figures are shown bolder | ✅ | `accountant` |
| No Dairy Reports in the accountant's menu; the report addresses send them to the dashboard | ✅ | `accountant` |
| The refusals themselves (past dates, bill delete, bulk top-up, un-finalize) and admin being unaffected | ⏭️ | API suite `accountant-date-limits.feature` |

## Money path - salesperson side

| Flow | Status | Journey |
|---|---|---|
| Salesman enters stock at own rate, draft survives reload, only enabled products offered | ✅ | `salesman/stock-entry` |
| Finalize locks the entry; balance and statement show the bill | ✅ | `salesman/stock-entry` |
| Dispatch sheet shows submitted entry, locked, right totals | ✅ | `salesperson-ledger` |
| Admin unlock / re-lock | ✅ | `salesperson-ledger` |
| Edit a collection behind the PIN; Reset Ledger (superadmin, PIN) clears the dues | ✅ | `payment-history`, `opening-balances` |
| Dispatcher lock / unlock today; Finalize Day offered, Undo hidden | ✅ | `dispatcher` |
| Collection lowers balance on collections, outstanding, day balance, statement; delete (PIN) restores | ✅ | `salesperson-ledger` |
| Full payment clears the outstanding card | ✅ | `salesperson-ledger` |
| Salesperson opening dues (bulk top-up) raise the balance on every screen | ✅ | `opening-balances` |
| Pricing set by admin reaches the phone | ✅ | `pricing-and-bills` |
| Bulk Update Prices, Copy Prices, Bulk Product Access (phone follows) | ✅ | `bulk-pricing` |
| Exception Manager: grant a globally-off product to one salesperson at their price, then remove it | ✅ | `exception-manager` |
| Stock Balance: supply, dispatched, shortage and the per-salesperson row; empty day | ✅ | `deposit-and-stock-balance` |
| Salesman's own statement narrowed by date range | ✅ | `salesman/statement` |
| Phone-sized window: Collections shows the list or one salesperson with Back; Dispatch Sheet brand name stays in view on sideways scroll | ✅ | `salesperson-ledger` |
| Bill preview, issue, delete | ✅ | `pricing-and-bills` |
| Profit & Loss figures (cost, rate, qty, revenue, profit) behind the P&L PIN | ✅ | `reports` |
| P&L PIN gate: the right PIN opens the report | ✅ | `access-roles` |

## Setup, accounts and security

| Flow | Status | Journey |
|---|---|---|
| Sign in, wrong credentials, disabled button, signed-out redirects, sign out + back button | ✅ | `login` |
| Every admin screen opens without script/5xx errors; menu; old bookmarks; unknown URL | ✅ | `navigation` |
| Categories / routes / products: add, duplicate, edit, price change, archive/delete | ✅ | `catalog-setup` |
| Salesman users: add, validate, disable/enable, new credentials, delete | ✅ | `salesman-users` |
| Dispatcher login created, can sign in, disabled, deleted; own account protected | ✅ | `superadmin` |
| Role access: dispatcher sees dispatch screens only; Admin Users superadmin-only | ✅ | `access-roles`, `navigation` |
| Salesman password change | ✅ | `salesman/security` |
| Brands: add, rename, deposit rate, disable/enable, archive; name required | ✅ | `brands-setup` |
| Admin users: edit (password + role take effect), require/lift MFA, locked login unlocked | ✅ | `admin-users` |
| Printable sheets (`/print/*`): dairy statement, stock summary, deposit, salesperson statement (both views), salesman's own statement; content and print request (the dialog itself is not asserted) | ✅ | `print-reports`, `salesman/print-statement` |
| Layout: move a category, save, survives reload, stock grid follows | ✅ | `layout-settings` |
| Salesman stock entry: +/- steppers, Enter to next, search, collapse/expand | ✅ | `salesman/stock-entry-controls` |

## Left to other layers (and why)

| Flow | Where | Reason |
|---|---|---|
| Finalize the day | `server/automation` (`@shared-state`) | locks every salesperson's entry on a shared environment |
| Dispatch above available stock is refused | none | `stockGuard` is intentionally not wired in (accepted risk in `controllers/dispatches/write.js`) |
| MFA enrolment, lock-out after 5 wrong passwords | `server/tests` (mocked) | would lock the shared E2E accounts |
| Brand creation, PIN change, ledger reset | `server/automation` | one-way / destructive on shared data |
| Wrong-PIN refusals | `server/automation`, Vitest `PinModal` | no longer exercised in the browser; keeps the PIN-check budget free |

## Vitest tests retired because a journey now covers them

55 component tests were removed from `client/src/**/*.test.jsx`: happy-path actions whose real result (saved, shown,
persisted, balance moved) is now proven in the browser against the real API. Error, cancel, validation and
role-visibility cases stay in Vitest, where they are fast and run on every PR.

| Vitest file | Removed | Covered now by |
|---|---|---|
| `payments/DairyPayments.test.jsx` | 20: balance statuses, history search/filters/paging, record, PIN-gated edit and delete, bulk top-up | `dairy-ledger`, `payment-history`, `opening-balances` |
| `payments/SalespersonCollections.test.jsx` | 11: record, PIN-gated edit and delete, bulk top-up, reset ledger | `salesperson-ledger`, `payment-history`, `opening-balances` |
| `setup/BrandsSetup.test.jsx` | 7: add, rename, enable/disable, archive, deposit save, name required | `brands-setup` |
| `setup/AdminUsersSetup.test.jsx` | 9: create, enable/disable, edit, require/lift MFA, locked badge and unlock | `superadmin`, `admin-users` |
| `setup/LayoutSettings.test.jsx` | 2: move a category, save payload | `layout-settings` |
| `salesman/StockEntry.test.jsx` | 6: typed quantity, steppers, Enter-to-next, no-match search | `salesman/stock-entry`, `salesman/stock-entry-controls` |

After the cleanup: 1,403 -> 1,348 tests; coverage 94.7/85.0/93.9/96.5 -> 92.8/84.2/90.4/94.9 (statements/branches/
functions/lines), still well above the PR gate of 78/68/70/80. The browser suite does not count towards that gate,
so remove further Vitest tests only after re-running `npm run test:coverage`.

## Budgets worth knowing

- **Sign-ins:** 20 per hour per IP. The admin and the superadmin each sign in once (setup project) and are reused.
- **PIN checks:** the backend limits *wrong* PINs to 20 per 15 minutes per IP (`/pin/verify`, `/pin/verify-pl`);
  correct PINs are not counted, so the suite's PIN steps (about 8 a run) never use the budget. This applies once the
  backend change (`skipSuccessfulRequests` on the PIN limiter) is deployed; against an older backend the limit counted
  every check and rerunning PIN specs repeatedly could trip it (the prompt then never opens).

## Known remaining gaps

Smaller items still untested in the browser: crate counts on Stock Balance (needs a crate-sized product), the
dispatch-summary view of the salesman statement, collections history filters and paging (covered for dairy payments),
changing the Edit PIN / P&L PIN (would change the shared PIN), and the paper output of the print dialog itself (the sheets' content is covered by `print-reports`).
