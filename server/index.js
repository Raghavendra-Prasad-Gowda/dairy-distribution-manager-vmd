// deploy: 2026-04-30
require('dotenv').config();
const { execSync } = require('child_process');
const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const { alertServer } = require('./utils/errorAlerts');
const { startRuntimeStats } = require('./config/runtimeStats');
const { startDailyTotals } = require('./services/dailyTotals');
const { versionLabel } = require('./utils/version');

/** Run prisma migrate deploy. */
async function runMigrations() {
  logger.info('Running database migrations…');
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
  logger.info('Migrations complete.');
}

// Node process lifecycle guards — these fire for errors that never touched
// asyncHandler/the Express error handler at all (thrown outside a request,
// or a rejected promise nobody awaited). Without these, such a crash was
// completely silent: only the process dying.
process.on('uncaughtException', async (err) => {
  logger.error('Uncaught exception — crashing.', { message: err.message, stack: err.stack });
  await logger.flushBeforeExit();
  process.exit(1);
});

process.on('unhandledRejection', async (reason) => {
  const err = reason instanceof Error ? reason : new Error(String(reason));
  logger.error('Unhandled promise rejection.', { message: err.message, stack: err.stack });
  // Not exiting here — Node itself doesn't crash on an unhandled rejection by
  // default, and process state after one is usually still trustworthy (unlike
  // after a genuine uncaught exception). Just make sure it's visible.
});

async function boot() {
  const PORT = env.PORT;

  const server = app.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT} — running startup tasks…`);
  });
  startRuntimeStats();

  try {
    await runMigrations();
  } catch (err) {
    logger.error('Migrations failed.', { message: err.message, stack: err.stack });
    await logger.flushBeforeExit();
    process.exit(1);
  }

  try {
    const { seedFoundationData } = require('./prisma/seed');
    await seedFoundationData();
  } catch (err) {
    logger.error('Failed to seed admin user — shutting down.', {
      message: err.message,
      stack: err.stack,
    });
    await logger.flushBeforeExit();
    process.exit(1);
  }

  // Only Grafana reads these lines, so without it they would just fill the console.
  if (logger.shipsToLoki) startDailyTotals();

  logger.info(`Startup complete — server ready (${versionLabel()}).`);
  void alertServer('started');

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Gracefully shutting down...`);
    // Sent before closing: the host may kill the process while open connections drain.
    await alertServer('stopped', signal);
    server.close(async () => {
      logger.info('HTTP server closed.');
      await logger.flushBeforeExit();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

boot().catch(async (err) => {
  logger.error('Fatal error during startup', { message: err.message, stack: err.stack });
  await logger.flushBeforeExit();
  process.exit(1);
});
