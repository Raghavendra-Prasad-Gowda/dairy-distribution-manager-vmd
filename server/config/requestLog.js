'use strict';

/** Access log: one structured line per request. No IP, query string or user agent. */

const morgan = require('morgan');
const logger = require('./logger');
const { REQUEST_MESSAGE } = require('./lokiTransport');

const pathOf = (req) => req.originalUrl.split('?')[0];

function formatRequest(tokens, req, res) {
  const path = pathOf(req);
  return JSON.stringify({
    method: req.method,
    path,
    // Ids collapsed so calls to the same endpoint group together.
    route: path.replace(/\/\d+(?=\/|$)/g, '/:id'),
    status: res.statusCode,
    ms: Number(tokens['response-time'](req, res) ?? 0),
  });
}

module.exports = morgan(formatRequest, {
  skip: (req) => pathOf(req).startsWith('/health'), // uptime pings would bury real traffic
  stream: { write: (line) => logger.info(REQUEST_MESSAGE, JSON.parse(line)) },
});
