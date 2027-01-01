# 📜 Logging & Audit

[⬅️ Server README](../README.md) · System view: [docs/09-observability-and-operations.md](../../docs/09-observability-and-operations.md)

---

## 1. 📜 Logging (`config/logger.js`)

| Setting       | Production                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Development       |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Level         | `info`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `debug`           |
| Console       | JSON with timestamp                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | colourised simple |
| Files         | `logs/error.log`, `logs/combined.log` (5 MB × 5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | same              |
| Runtime stats | `config/runtimeStats.js` → `logger.info('runtime', {cpuPercent, rssMb, heapUsedMb, version, commit, builtAtMs})` every minute, and one `{event: 'started', …}` line at boot                                                                                                                                                                                                                                                                                                                                                                                                                                    | same              |
| HTTP access   | morgan → `logger.info('request', {method, path, route, status, ms})`, plus `role` and `userId` when signed in and `signIn` on the request that issued the session, and `reqBody` / `resBody` (JSON strings cut at 2000 characters; passwords, PINs, tokens, MFA codes and secrets, and phone numbers are masked by `utils/maskBody.js`). Bodies hold business data such as names and amounts, and go wherever the logs go, Loki included; `/health*` skipped. `route` has ids as `:id`, and is also a Loki label when an API route handled the request (not on unknown URLs or calls refused before the route) | same              |

**Audit lines** (`utils/audit.js`) — `logger.info('audit', {...})`, one per business change once it is saved. Refused
requests write none.

| Field                                  | Meaning                                                                                                                                                                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action`                               | `<record>.<verb>`: `stockReceipt`, `dispatch`, `dispatchDay`, `collection`, `dairyPayment`, `depositTopUp`, `ledger`, `bill`, `salespersonPrices`, `product`, `brand`, `category`, `route`, `salesperson`, `adminUser`, `pin` |
| `target`                               | The brand, category, route or account that was changed                                                                                                                                                                        |
| `user`, `role`, `userId`               | Who made the change                                                                                                                                                                                                           |
| `brand`, `salesperson` (and their ids) | What it was for                                                                                                                                                                                                               |
| `businessDate`, `previousDate`         | The day the record belongs to, and the day it was moved from                                                                                                                                                                  |
| `pastDay`                              | `true` when either day is before today (IST)                                                                                                                                                                                  |
| `oldAmount`, `newAmount`               | Value before and after                                                                                                                                                                                                        |
| `recordedBy`                           | Who first recorded an edited or deleted payment, bill or top-up                                                                                                                                                               |
| `isTopUp`                              | `true` when an edited or deleted collection or dairy payment is a dues top-up                                                                                                                                                 |

Prices use `oldCostPrice` / `newCostPrice` and `oldSellingPrice` / `newSellingPrice` (`oldPrice` / `newPrice` for a default
salesman price), logged only when the price changed. Per-salesperson price saves log the
number of prices, not the old ones. A name that cannot be looked up is left out; the ids are still logged.

**Daily totals** (`services/dailyTotals.js`) — `logger.info('dailyTotals', {...})`, today's (IST) figures read from the
database. Written only when Loki is on: at boot, every 10 minutes (every row), and 2 seconds after an audit line (changed
rows). Use the latest value; never add these lines up. A failed run logs the warning `Daily totals failed`.

| `kind`        | Fields                                                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `day`         | `stockGiven`, `collected`, `paidToDairies`, `submitted`, `notSubmitted`, `collectionsLocked` (0 none, 1 some, 2 all), `dayFinalized`      |
| `brand`       | `stockValue`, `depositValue`, `billValue` (both together, as on the app's Dashboard), `amountPaid`, `routesNotSaved` (brands with routes) |
| `route`       | `routeNumber`, `stockValue` without deposit                                                                                               |
| `salesperson` | `stockGiven`, `collected`, `submitted`, `collectionsLocked`, `expected` (counted in the day's totals)                                     |

**Grafana Loki (optional)** — set `LOKI_URL`, `LOKI_USER` and `LOKI_TOKEN` (a token with `logs:write`) and
`config/lokiTransport.js` also sends request lines, runtime stats, audit lines, daily totals, warnings and errors (not other `info` logs) with the labels
`app="dairy-distribution-vmd-server"` and `env` (`LOKI_ENV`, else `NODE_ENV`). A failed batch is dropped. Lines go out
every few seconds, so `index.js` calls `logger.flushBeforeExit()` (3 s limit) before it exits on a crash, failed boot or shutdown.

```logql
{app="dairy-distribution-vmd-server", env="production"} | json | level_extracted="error"
{app="dairy-distribution-vmd-server", env="production"} | json | message="request"
{app="dairy-distribution-vmd-server", env="production"} | json | message="audit" | pastDay="true"
sum by (method, route) (count_over_time({app="dairy-distribution-vmd-server"} | json | message="request" [1h]))
```

```js
const logger = require('../config/logger');
logger.info('Stock receipts saved', { brandId, date, count });
logger.error('Readiness check failed', { message: err.message });
```

Rules: never `console.*` (ESLint `no-console`), never log secrets/tokens/PINs, log context as an object.

## 2. 💓 Health probes

| Probe               | Checks                                                | Use                                                   |
| ------------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| `GET /health`       | process alive; returns `version`, `commit`, `builtAt` | liveness, deploy verification (`wait-for-backend.sh`) |
| `GET /health/ready` | `SELECT 1` against PostgreSQL                         | readiness                                             |

## 3. 🚨 Errors

```mermaid
flowchart LR
    T[thrown error] --> H{global handler}
    H -- Prisma P2002/P2025/P2003 --> R4[4xx, request line only]
    H -- AppError --> R5[status + message, request line only]
    H -- anything else --> R6[500 · logger.error 'Unexpected error']
    P[process-level crash] --> PC[logger.error · flush to Loki · exit]
```

Warnings that matter: `Account locked` (5 wrong passwords or MFA codes) and `Client error` (a page crashed, or a click or background task failed, in someone's
browser, with its build and page). The app sends no alerts itself; add a Grafana alert rule on these lines for that.

## 4. 💬 Error alerts (Slack)

Alerting is done in Slack; Grafana is for monitoring only and has no alert rules. With `SLACK_ERROR_ALERTS_ENABLED=true`
and a webhook (`SLACK_ALERT_WEBHOOK_URL`, else `SLACK_WEBHOOK_URL`), every 4xx and 5xx response sends a card with the
status, method, route, path, message, user, time (IST), duration, environment and build; 5xx cards add the app's own
stack frames. Request and response bodies are included, cut at 1000 characters, with passwords, PINs, tokens, MFA codes and phone
numbers masked. Query strings and IPs are not sent (`utils/errorAlerts.js`).

- Repeats of the same status + method + route within 5 minutes are counted and sent as one follow-up card.
- At most 20 new 4xx cards a minute; the next card says how many were left out. 5xx cards are not capped.
- Counts are held in memory, so a restart drops pending follow-ups.
- A server that is down or sleeping cannot alert: that needs an outside uptime check.

With `GRAFANA_DASHBOARD_URL` set, every card ends with an **Open in Grafana** link covering 15 minutes before to 5
minutes after it was built.

The same switch also sends:

- **Server start and stop** (a stop by `SIGTERM`/`SIGINT`, as on a redeploy). A crash or a failed boot sends no card.
- **Frontend crashes** reported to `POST /errors/client`: message, user, page, build, device and stack. The same crash on the
  same page is sent once per 5 minutes, and at most 10 crash cards a minute.
- **Risky dairy changes** (`utils/riskAlerts.js`), one card each with who, brand, date and old and new amounts:
  - a dairy payment deleted, or its amount or date changed;
  - a top-up (old dues) added, edited or deleted;
  - a saved stock receipt wiped or more than halved, or stock changed for a date before yesterday;
  - stock saved at a price other than the product's cost price on that date;
  - a product cost price changed;
  - the edit PIN or Profit & Loss PIN changed, or the P&L PIN switched off.
- **Risky salesman changes**, in the same way:
  - a collection deleted, or its amount or date changed; a top-up added, edited or deleted;
  - a salesman's ledger reset;
  - a stock entry deleted, cleared or its value more than halved;
  - stock saved by an admin at a price other than the salesman's;
  - a bill deleted.

- **Account, price, deposit and lock changes**:
  - an admin user created, changed, deleted or unlocked, or their password changed;
  - two-step sign-in (MFA) turned off or no longer required;
  - a salesman's price, default price or product access changed, or prices copied or cleared;
  - a deposit top-up added or deleted, or a brand, category or product deposit setting changed;
  - dairy payments, stock receipts or collections unlocked, a past stock entry unlocked or opened, or a finalised
    day reversed.

  These cards are sent one second apart, so a bulk change does not hit Slack's rate limit.
