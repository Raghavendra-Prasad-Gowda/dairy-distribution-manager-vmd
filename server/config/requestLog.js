'use strict';

/**
 * Access log: one structured line per request, with the request and response bodies (secrets masked, see
 * utils/maskBody.js). No IP, query string or user agent; the signed-in user is logged as role and internal id.
 */

const morgan = require('morgan');
const logger = require('./logger');
const { REQUEST_MESSAGE, ROUTE_LABEL } = require('./lokiTransport');
const { maskBody } = require('../utils/maskBody');

const pathOf = (req) => req.originalUrl.split('?')[0];

/**
 * The matched API path with its parameters as `:id`, or undefined when no route handled the request. Built from the
 * route's own pattern, so invented URLs and odd ids cannot add values: each one would be a new Loki stream.
 */
function matchedRoute(req, path) {
  const pattern = req.route?.path;
  if (typeof pattern !== 'string') return undefined;
  const tail = pattern.split('/').filter(Boolean);
  const segments = path.toLowerCase().split('/').filter(Boolean);
  const mount = segments.slice(0, segments.length - tail.length);
  return `/${[...mount, ...tail.map((part) => (part.startsWith(':') ? ':id' : part))].join('/')}`;
}

function formatRequest(tokens, req, res) {
  const path = pathOf(req);
  // res.locals.signedIn is set where a session is issued; req.user by `authenticate`.
  const { signedIn } = res.locals ?? {};
  const user = signedIn ?? req.user;
  const matched = matchedRoute(req, path);
  return JSON.stringify({
    ...(user && { role: user.role, userId: user.id }),
    ...(signedIn && { signIn: true }),
    method: req.method,
    path,
    // Ids collapsed so calls to the same endpoint group together.
    route: matched ?? path.replace(/\/\d+(?=\/|$)/g, '/:id'),
    ...(matched && { routeLabel: true }),
    status: res.statusCode,
    ms: Number(tokens['response-time'](req, res) ?? 0),
    // `code` is the MFA code in a request, but the error code in a response.
    reqBody: maskBody(req.body, ['code']),
    resBody: maskBody(res.locals?.body),
  });
}

const accessLog = morgan(formatRequest, {
  skip: (req) => pathOf(req).startsWith('/health'), // uptime pings would bury real traffic
  stream: {
    write: (line) => {
      const { routeLabel, ...meta } = JSON.parse(line);
      logger.info(REQUEST_MESSAGE, routeLabel ? { ...meta, [ROUTE_LABEL]: meta.route } : meta);
    },
  },
});

module.exports = (req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body) => {
    res.locals.body = body;
    return json(body);
  };
  accessLog(req, res, next);
};
