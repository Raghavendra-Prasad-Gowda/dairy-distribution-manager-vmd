'use strict';

/**
 * config/requestLog.js and config/lokiTransport.js — the access log line and the optional Loki shipping.
 * Neither is observable through the API.
 */

const { test, expect } = require('@playwright/test');
const express = require('express');
const logger = require('../../config/logger');
const requestLog = require('../../config/requestLog');
const { buildLokiTransport } = require('../../config/lokiTransport');

const CONFIG = { LOKI_URL: 'http://127.0.0.1:1', LOKI_USER: '1', LOKI_TOKEN: 't', NODE_ENV: 'test' };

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

test.describe('Loki transport', () => {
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
      ...CONFIG, LOKI_URL: 'http://127.0.0.1:1/loki/api/v1/push', LOKI_ENV: 'production',
    });
    expect(transport.labels).toEqual({ app: 'dairy-distribution-vmd-server', env: 'production' });
    expect(transport.batcher.url.pathname).toBe('/loki/api/v1/push');
    await transport.close();
  });

  test('ships request lines, warnings and errors, not other info logs', async () => {
    const transport = buildLokiTransport(CONFIG);
    const passes = (level, message) => Boolean(transport.format.transform({ level, message }, {}));
    expect(passes('info', 'request')).toBe(true);
    expect(passes('warn', 'anything')).toBe(true);
    expect(passes('error', 'anything')).toBe(true);
    expect(passes('info', 'Dairy payment created')).toBe(false);
    await transport.close();
  });
});
