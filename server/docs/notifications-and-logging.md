# 💬 Notifications & Logging

[⬅️ Server README](../README.md) · System view: [docs/09-observability-and-operations.md](../../docs/09-observability-and-operations.md)

---

## 1. 💬 Slack pipeline (`utils/slack.js`)

```mermaid
sequenceDiagram
    autonumber
    participant C as Controller
    participant N as notifySlack(event, data)
    participant E as enrichData
    participant B as buildCard
    participant S as Slack webhook
    C-)N: void notifySlack(EVENT, { …, brandId?, salespersonId? })
    Note over C: response is sent immediately
    N->>N: SLACK_WEBHOOK_URL unset? → return
    N->>E: brandId → brandName · salespersonId → salespersonName
    E->>B: Block Kit card (header · fields · text · footer with IST time + APP_URL)
    B->>S: POST (8 s timeout)
    alt failure
        N->>N: logger.warn — never throws
    end
```

| Building block | Helper |
|---|---|
| Title | `headerBlock(text)` |
| Key/value grid | `fieldsBlock([[label, value], …])` |
| Free text | `textBlock(md)` — escape user input with `escapeSlack` |
| Separator | `dividerBlock()` |
| Footer | `footerBlock()` — IST timestamp + "Open App" link |
| Wrapper | `card(event, blocks, fallbackText, colorOverride?)` |
| Formatting | `formatINR`, `formatDate`, `istNow`, `joinNames` |

### Adding an event

```mermaid
flowchart LR
    A[1 SLACK_EVENTS key] --> B[2 EVENT_COLOR<br/>GREEN create · AMBER update · RED delete]
    B --> C[3 case in buildCard]
    C --> D[4 void notifySlack in controller]
    D --> E[5 slack.spec.js card test]
    E --> F[6 catalogue in root CLAUDE.md §10]
```

### Event families

| Family | Events |
|---|---|
| 🖥️ System | `SERVER_STARTED`, `SERVER_SHUTDOWN`, `SERVER_BOOT_FAILED`, `SERVER_ERROR`, `PROCESS_CRASH`, `CLIENT_ERROR` |
| 🔑 Auth / PIN / MFA | `LOGIN`, `LOGOUT`, `FAILED_LOGIN`, `PASSWORD_CHANGED`, `PIN_FAILED`, `PIN_UPDATED`, `PL_PIN_UPDATED`, `PIN_SETTINGS_UPDATED`, `MFA_ENABLED`, `MFA_DISABLED`, `MFA_FAILED`, `MFA_REQUIRED_SET`, `MFA_REQUIRED_UNSET`, `ACCOUNT_LOCKED`, `ACCOUNT_UNLOCKED` |
| 📦 Operations | `STOCK_RECEIPT_SAVED`, `STOCK_RECEIPT_LOCK_CHANGED`, `DAIRY_PAYMENT_*`, `DISPATCH_*`, `SALESPERSON_PAYMENT_*`, `*_TOPUP_RECORDED`, `SALESPERSON_LEDGER_RESET`, `BILL_*` |
| 🛠️ Setup | `SALESPERSON_*`, `SALESPERSON_PRICES_*`, `PRODUCT_*`, `CATEGORY_*`, `ROUTE_*`, `BRAND_*`, `ADMIN_USER_*` |
| 👀 Self-service | `SALESPERSON_BALANCE_VIEWED`, `SALESPERSON_STATEMENT_VIEWED` |

Exact list: `SLACK_EVENTS` in `utils/slack.js` and [CLAUDE.md § 10](../../CLAUDE.md).

## 2. 📜 Logging (`config/logger.js`)

| Setting | Production | Development |
|---|---|---|
| Level | `info` | `debug` |
| Console | JSON with timestamp | colourised simple |
| Files | `logs/error.log`, `logs/combined.log` (5 MB × 5) | same |
| Runtime stats | `config/runtimeStats.js` → `logger.info('runtime', {cpuPercent, rssMb, heapUsedMb})` every minute | same |
| HTTP access | morgan → `logger.info('request', {method, path, route, status, ms})`, plus `role` and `userId` when signed in and `signIn` on the request that issued the session, and `reqBody` / `resBody` (JSON strings cut at 2000 characters; passwords, PINs, tokens, MFA codes and secrets, and phone numbers are masked by `utils/maskBody.js`). Bodies hold business data such as names and amounts, and go wherever the logs go, Loki included; `/health*` skipped | same |

**Audit lines** (`utils/audit.js`) — `logger.info('audit', {...})`, one per business change once it is saved. Refused
requests write none.

| Field | Meaning |
|---|---|
| `action` | `<record>.<verb>`: `stockReceipt`, `dispatch`, `dispatchDay`, `collection`, `dairyPayment`, `depositTopUp`, `ledger`, `bill`, `salespersonPrices`, `product`, `salesperson`, `adminUser` |
| `user`, `role`, `userId` | Who made the change |
| `brand`, `salesperson` (and their ids) | What it was for |
| `businessDate`, `previousDate` | The day the record belongs to, and the day it was moved from |
| `pastDay` | `true` when either day is before today (IST) |
| `oldAmount`, `newAmount` | Value before and after |
| `recordedBy` | Who first recorded an edited or deleted payment, bill or top-up |

Prices use `oldCostPrice` / `newCostPrice` and `oldSellingPrice` / `newSellingPrice`. Per-salesperson price saves log the
number of prices, not the old ones. A name that cannot be looked up is left out; the ids are still logged.

**Grafana Loki (optional)** — set `LOKI_URL`, `LOKI_USER` and `LOKI_TOKEN` (a token with `logs:write`) and
`config/lokiTransport.js` also sends request lines, runtime stats, audit lines, warnings and errors (not other `info` logs) with the labels
`app="dairy-distribution-vmd-server"` and `env` (`LOKI_ENV`, else `NODE_ENV`). A failed batch is dropped, and the last few seconds
before a shutdown or crash may not arrive; the host log stream still has them.

```logql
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

## 3. 💓 Health probes

| Probe | Checks | Use |
|---|---|---|
| `GET /health` | process alive; returns `version`, `commit`, `builtAt` | liveness, deploy verification (`wait-for-backend.sh`) |
| `GET /health/ready` | `SELECT 1` against PostgreSQL | readiness |

## 4. 🚨 Error alerting

```mermaid
flowchart LR
    T[thrown error] --> H{global handler}
    H -- Prisma P2002/P2025/P2003 --> R4[4xx, no alert]
    H -- AppError --> R5[status + message, no alert]
    H -- anything else --> R6[500 · logger.error · 💬 SERVER_ERROR]
    P[process-level crash] --> PC[💬 PROCESS_CRASH · exit]
```
