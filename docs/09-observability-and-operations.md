# 📡 09 · Observability & Operations

[⬅️ CI/CD & release](08-ci-cd-and-release.md) · [Docs index](README.md) · [Next: Contributing ➡️](10-contributing.md)

---

## 1. 👁️ Signals

```mermaid
flowchart LR
    subgraph Sources
        API[🟩 API]
        SPA[⚛️ SPA]
        CI[⚙️ GitHub Actions]
    end
    subgraph Signals
        LOG[📜 Winston logs<br/>stdout JSON + files]
        HL[💓 /health · /health/ready]
        AUD[📝 Audit lines]
        ALR[🚨 Warnings and errors]
        CR[🧯 Browser crash reports]
        TR[📊 Suite result cards]
    end
    API --> LOG & HL & AUD & ALR
    SPA -->|POST /errors/client| CR
    CI --> TR
    LOG --> RD[Render log stream]
    HL --> PROBE[Platform probes · pipeline wait scripts]
    LOG & AUD & ALR & CR --> LK[📊 Grafana Loki]
    TR --> SL[💬 Slack channel]
```

| Signal | Where | Use |
|---|---|---|
| 📜 Logs | Render log stream (stdout); `server/logs/*.log` locally (5 MB × 5 rotation) | Debugging, request trace (`request` lines); optionally Grafana Loki |
| 💓 Liveness | `GET /health` → `{ status, uptime, version, commit, builtAt }` | Is the process up, which build |
| 💓 Readiness | `GET /health/ready` → `200` or `503` when DB unreachable | Can it serve traffic |
| 📝 Audit | One `audit` line per business change | Who did what, when |
| 🚨 Errors | `error` lines (unexpected errors, process crash, failed boot) and `warn` lines (`Account locked`, `Client error`) | Incident investigation. The app pushes no alerts; use a Grafana alert rule for that |
| 🧯 Crash reports | ErrorBoundary → `POST /errors/client` → `Client error` warning | Frontend failures with build version |
| 📊 Pipeline | Slack API/UI result cards per staging run (sent by GitHub Actions, not the app) | Release health |

**Grafana overview dashboard:** import [`grafana/dairy-distribution-overview.json`](grafana/dairy-distribution-overview.json) for
the one-page view of today (IST): is the app OK, is today's work done, who opened locks and who was stopped by one, which
money or records were changed, and sign-ins. It is built mostly from the `audit` lines
([fields](../server/docs/logging-and-audit.md)), so it shows nothing from before they were deployed. Rupee totals
add up the logged changes; the app's reports remain the correct figures. It links to the detailed dashboard below.

**Grafana detailed dashboard:** import [`grafana/dairy-distribution-manager-vmd.json`](grafana/dairy-distribution-manager-vmd.json)
(Dashboards → New → Import) and pick the Loki data source. The **Logs** section comes first: requests by status,
top error messages, a per-route table, the request lines with their masked bodies, and server error stack traces. The
`Log …` filters (role, user ID, route, status, search) apply to that section only, except the stack traces. The route list
fills itself from the `route` label, so an endpoint appears after its first call. Below it, graphs over the last 24 hours for traffic, errors,
latency, sign-ins and active users by role, sign-in failures and the server process's CPU and memory, built from the `request`, `runtime`, warning and
error lines.

## 2. 🚨 Incident response

```mermaid
flowchart TD
    A[🚨 Alert or user report] --> B{/health answers?}
    B -- no --> C[Render dashboard: deploy failed? instance sleeping?<br/>check 'Migrations failed' / 'Fatal error during startup' lines]
    B -- yes --> D{/health/ready 200?}
    D -- no --> E[Aiven: DB up? connections exhausted?<br/>DATABASE_URL / CA cert valid?]
    D -- yes --> F{Recent deploy?<br/>compare /health commit}
    F -- yes --> G[Roll back — see 08 § Rollback]
    F -- no --> H[Read Render logs around the time<br/>+ 'Unexpected error' lines]
    G & H --> I[Fix forward via hotfix/*]
    I --> J[📝 Post-incident note]
```

### Severity matrix

| Sev | Definition | Example | Response |
|---|---|---|---|
| 🔴 S1 | Business cannot operate | Login or dispatch broken for everyone | Immediate rollback, hotfix |
| 🟠 S2 | Major feature degraded | Reports wrong, bills fail | Hotfix same day |
| 🟡 S3 | Minor / workaround exists | Cosmetic print issue | Next release |
| 🟢 S4 | Cosmetic | Typo | Backlog |

## 3. 📘 Runbooks

| Symptom | Likely cause | Action |
|---|---|---|
| ⏳ First request takes ~1 min | Render free plan cold start | Expected; cold-start screen shows. Upgrade plan if unacceptable |
| 🔒 Admin cannot log in, "locked" | 5 failed attempts | Wait 30 min or superadmin → Admin Users → Unlock |
| 📱 Admin lost authenticator | — | Use a backup code; or superadmin clears **MFA required** for them (wipes MFA), then turns it back on to force re-enrolment |
| 🔑 All MFA codes rejected after config change | `JWT_SECRET` rotated | Restore old secret, or have every MFA user re-enrol |
| 🔢 Wrong PIN for everyone | PIN changed in UI | Superadmin changes it in Admin Users → PIN settings (env `EDIT_PIN` is ignored after first boot) |
| 📒 Balance looks wrong after back-dated edit | Expected cascade not run? | Re-save the earliest affected entry (triggers recalculation); never edit balance rows |
| 🛵 Salesman cannot edit yesterday | Past days are locked | Admin unlocks or uses "open for entry" |
| 📋 Dispatcher cannot unlock | Today finalized or not today | Admin unlocks or reverts finalization |
| 🚫 CORS error in browser | Origin not in `CLIENT_ORIGIN` | Add the origin on Render, redeploy |
| 🧪 Staging pipeline hangs on wait | Render deploy failed | See [release-pipeline.md § Troubleshooting](release-pipeline.md#troubleshooting) |

## 4. 🔁 Routine operations

| Cadence | Task |
|---|---|
| Weekly | Review and merge Dependabot PRs |
| Per release | Review release PR, merge, verify tag |
| Monthly | Review the Grafana sign-in panels for repeated failures; rotate testing credentials if shared |
| Quarterly | Verify Aiven backups restore; review admin accounts and MFA coverage |
