'use strict';

/**
 * config/requestLog.js and config/lokiTransport.js — the access log line and the optional Loki shipping.
 * Neither is observable through the API.
 */

const { test, expect } = require('@playwright/test');
const express = require('express');
const logger = require('../../config/logger');
const requestLog = require('../../config/requestLog');
const { maskBody, MASK, MAX_LENGTH } = require('../../utils/maskBody');
const {
  buildLokiTransport,
  closeLokiTransport,
  ROUTE_LABEL,
} = require('../../config/lokiTransport');

const CONFIG = {
  LOKI_URL: 'http://127.0.0.1:1',
  LOKI_USER: '1',
  LOKI_TOKEN: 't',
  NODE_ENV: 'test',
};

test.describe('request log', () => {
  test('logs method, grouped route and status, without query string, and skips health pings', async () => {
    const lines = [];
    const original = logger.info;
    logger.info = (message, meta) => lines.push({ message, meta });
    const app = express();
    app.use(requestLog);
    app.use((req, res) => res.status(201).end());
    const server = app.listen(0);
    try {
      const base = `http://127.0.0.1:${server.address().port}`;
      await fetch(`${base}/health/ready`);
      await fetch(`${base}/api/v1/dispatches/45/lock?token=secret`, { method: 'PATCH' });
      await expect.poll(() => lines.length).toBe(1);
    } finally {
      logger.info = original;
      server.close();
    }
    expect(lines[0].message).toBe('request');
    expect(lines[0].meta).toMatchObject({
      method: 'PATCH',
      path: '/api/v1/dispatches/45/lock',
      route: '/api/v1/dispatches/:id/lock',
      status: 201,
    });
    expect(JSON.stringify(lines[0])).not.toContain('secret');
  });
});

test.describe('request log user fields', () => {
  const logged = async (setUp) => {
    const lines = [];
    const original = logger.info;
    logger.info = (message, meta) => lines.push(meta);
    const app = express();
    app.use(requestLog);
    app.use((req, res) => {
      setUp(req, res);
      res.end();
    });
    const server = app.listen(0);
    try {
      await fetch(`http://127.0.0.1:${server.address().port}/api/v1/brands`);
      await expect.poll(() => lines.length).toBe(1);
    } finally {
      logger.info = original;
      server.close();
    }
    return lines[0];
  };

  test('adds no user fields for an anonymous request', async () => {
    const line = await logged(() => {});
    expect(line).not.toHaveProperty('role');
    expect(line).not.toHaveProperty('userId');
    expect(line).not.toHaveProperty('signIn');
  });

  test('adds role and id of the signed-in user', async () => {
    const line = await logged((req) => {
      req.user = { id: 7, role: 'accountant' };
    });
    expect(line).toMatchObject({ role: 'accountant', userId: 7 });
    expect(line).not.toHaveProperty('signIn');
  });

  test('marks the request that issued a session', async () => {
    const line = await logged((req, res) => {
      res.locals.signedIn = { id: 3, role: 'salesman' };
    });
    expect(line).toMatchObject({ role: 'salesman', userId: 3, signIn: true });
  });
});

test.describe('request log bodies', () => {
  test('masks secrets, including nested ones, and keeps the rest', () => {
    const text = maskBody(
      {
        username: 'a',
        password: 'p',
        data: [{ newPin: '1', accessToken: 't', phone: '9', amount: 5 }],
      },
      ['code']
    );
    expect(JSON.parse(text)).toEqual({
      username: 'a',
      password: MASK,
      data: [{ newPin: MASK, accessToken: MASK, phone: MASK, amount: 5 }],
    });
    expect(maskBody({ code: '123456' }, ['code'])).toBe('{"code":"***"}');
    expect(maskBody({ code: 'DUPLICATE' })).toBe('{"code":"DUPLICATE"}');
  });

  test('omits empty bodies and cuts long ones', () => {
    expect(maskBody(undefined)).toBeUndefined();
    expect(maskBody({})).toBeUndefined();
    expect(maskBody({ note: 'x'.repeat(MAX_LENGTH * 2) })).toHaveLength(
      MAX_LENGTH + '…[cut]'.length
    );
  });

  test('logs both bodies of a request', async () => {
    const lines = [];
    const original = logger.info;
    logger.info = (message, meta) => lines.push(meta);
    const app = express();
    app.use(requestLog);
    app.use(express.json());
    app.post('/api/v1/auth/login', (req, res) =>
      res.json({ data: { accessToken: 'secret-token' } })
    );
    const server = app.listen(0);
    try {
      await fetch(`http://127.0.0.1:${server.address().port}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'a', password: 'secret-password' }),
      });
      await expect.poll(() => lines.length).toBe(1);
    } finally {
      logger.info = original;
      server.close();
    }
    expect(lines[0].reqBody).toBe('{"username":"a","password":"***"}');
    expect(lines[0].resBody).toBe('{"data":{"accessToken":"***"}}');
  });
});

test.describe('route label', () => {
  /** Serves one request from a small app mounted like app.js and returns the logged fields. */
  const logged = async (path) => {
    const lines = [];
    const original = logger.info;
    logger.info = (message, meta) => lines.push(meta);
    const router = express.Router();
    router.get('/', (req, res) => res.end());
    router.get('/:id/prices/copy-from/:sourceId', (req, res) => res.end());
    router.get('/:id', (req, res, next) => next(new Error('boom')));
    const app = express();
    app.use(requestLog);
    app.use('/api/v1/salespeople', router);
    app.use((req, res) => res.status(404).end());
    app.use((err, req, res, _next) => res.status(500).end());
    const server = app.listen(0);
    try {
      await fetch(`http://127.0.0.1:${server.address().port}${path}`);
      await expect.poll(() => lines.length).toBe(1);
    } finally {
      logger.info = original;
      server.close();
    }
    return lines[0];
  };

  for (const [path, route] of [
    ['/api/v1/salespeople', '/api/v1/salespeople'],
    ['/API/v1/Salespeople/?page=2', '/api/v1/salespeople'],
    ['/api/v1/salespeople/4/prices/copy-from/9', '/api/v1/salespeople/:id/prices/copy-from/:id'],
    ['/api/v1/salespeople/not-a-number', '/api/v1/salespeople/:id'], // the handler fails: still labelled
  ]) {
    test(`${path} is labelled ${route}`, async () => {
      const line = await logged(path);
      expect(line.route).toBe(route);
      expect(line[ROUTE_LABEL]).toBe(route);
      expect(line).not.toHaveProperty('routeLabel');
    });
  }

  test('a URL that no route handles gets no label', async () => {
    const line = await logged('/api/v1/wp-admin/12');
    expect(line.route).toBe('/api/v1/wp-admin/:id');
    expect(line[ROUTE_LABEL]).toBeUndefined();
  });
});

test.describe('Loki transport', () => {
  test('sends the route as a stream label, only where one is set', async () => {
    const pushed = [];
    const transport = buildLokiTransport(CONFIG);
    transport.batcher.pushLogEntry = async (entry) => {
      pushed.push(entry);
    };
    const log = require('winston').createLogger({ transports: [transport] });
    log.info('request', { route: '/api/v1/brands', [ROUTE_LABEL]: '/api/v1/brands' });
    log.info('request', { route: '/api/v1/nope' });
    await expect.poll(() => pushed.length).toBe(2);
    expect(pushed[0].labels).toMatchObject({
      app: 'dairy-distribution-vmd-server',
      route: '/api/v1/brands',
    });
    expect(pushed[0].entries[0].line).not.toContain('labels');
    expect(pushed[1].labels).not.toHaveProperty('route');
    await transport.close();
  });

  test('is off unless URL, user and token are all set', () => {
    for (const key of ['LOKI_URL', 'LOKI_USER', 'LOKI_TOKEN']) {
      expect(buildLokiTransport({ ...CONFIG, [key]: '' })).toBeNull();
    }
  });

  test('is off, without throwing, for a malformed URL', () => {
    expect(buildLokiTransport({ ...CONFIG, LOKI_URL: 'logs.example.com' })).toBeNull();
  });

  test('labels the app and environment, and accepts a full push URL', async () => {
    const transport = buildLokiTransport({
      ...CONFIG,
      LOKI_URL: 'http://127.0.0.1:1/loki/api/v1/push',
      LOKI_ENV: 'production',
    });
    expect(transport.labels).toEqual({ app: 'dairy-distribution-vmd-server', env: 'production' });
    expect(transport.batcher.url.pathname).toBe('/loki/api/v1/push');
    await transport.close();
  });

  test('ships request, audit and daily totals lines, warnings and errors, not other info logs', async () => {
    const transport = buildLokiTransport(CONFIG);
    const passes = (level, message) => Boolean(transport.format.transform({ level, message }, {}));
    expect(passes('info', 'request')).toBe(true);
    expect(passes('info', 'audit')).toBe(true);
    expect(passes('info', 'dailyTotals')).toBe(true);
    expect(passes('warn', 'anything')).toBe(true);
    expect(passes('error', 'anything')).toBe(true);
    expect(passes('info', 'Dairy payment created')).toBe(false);
    await transport.close();
  });

  test('closing sends the lines still waiting', async () => {
    const received = [];
    const loki = require('http')
      .createServer((req, res) => {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          received.push(body);
          res.writeHead(204).end();
        });
      })
      .listen(0);
    try {
      const transport = buildLokiTransport({
        ...CONFIG,
        LOKI_URL: `http://127.0.0.1:${loki.address().port}`,
      });
      const crashing = require('winston').createLogger({ transports: [transport] });
      crashing.error('Uncaught exception', { stack: 'at index.js:1' });
      await closeLokiTransport(transport);
    } finally {
      loki.close();
    }
    expect(received.join()).toContain('Uncaught exception');
  });

  test('closing never throws or waits past the limit', async () => {
    await closeLokiTransport(null);
    await closeLokiTransport({ close: () => Promise.reject(new Error('down')) });
    const started = Date.now();
    await closeLokiTransport({ close: () => new Promise(() => {}) }, 50);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
