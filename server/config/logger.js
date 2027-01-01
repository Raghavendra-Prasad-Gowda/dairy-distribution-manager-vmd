const { createLogger, format, transports } = require('winston');
const path = require('path');
const fs = require('fs');
const env = require('./env');
const { buildLokiTransport, closeLokiTransport } = require('./lokiTransport');

const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    // Always log to stdout so Render / any host captures output
    new transports.Console({
      format:
        process.env.NODE_ENV === 'production'
          ? format.combine(format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), format.json())
          : format.combine(format.colorize(), format.simple()),
    }),
    new transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024, // 5 MB
      maxFiles: 5,
    }),
    new transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

const lokiTransport = buildLokiTransport(env);
if (lokiTransport) logger.add(lokiTransport);
logger.shipsToLoki = Boolean(lokiTransport);

/** Call only right before process.exit(): sends the lines still waiting to go to Loki. */
logger.flushBeforeExit = () => closeLokiTransport(lokiTransport);

module.exports = logger;
