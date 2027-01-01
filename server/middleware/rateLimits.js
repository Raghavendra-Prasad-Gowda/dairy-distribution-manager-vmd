'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/** For the bulk-write routes only: on a whole router it would also throttle ordinary reads. */
const bulkWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.BULK_WRITE_RATE_LIMIT_MAX, // 30 unless a test environment raises it
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many bulk requests, please slow down',
});

module.exports = { bulkWriteLimiter };
