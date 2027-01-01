'use strict';

const { test, expect } = require('@playwright/test');
const {
  createErrorAlerter,
  createCrashAlerter,
  buildErrorCard,
  buildServerCard,
  buildCrashCard,
  detailsOf,
} = require('../../utils/errorAlerts');

const base = {
  status: 404,
  method: 'GET',
  path: '/api/v1/bills/7',
  route: '/api/v1/bills/:id',
  message: 'Bill not found',
  ms: 3,
  time: 'now',
  who: 'x',
};
const textOf = (card) => JSON.stringify(card);

test('card shows status, route and message, and escapes Slack markup', () => {
  const card = buildErrorCard({ ...base, message: '<!channel> boom' });
  expect(card.text).toContain('404 GET /api/v1/bills/:id');
  expect(textOf(card)).not.toContain('<!channel>');
});

test('stack is shown for 5xx only', () => {
  const stack = 'Error: boom\n    at handler';
  expect(textOf(buildErrorCard({ ...base, status: 500, stack }))).toContain('at handler');
  expect(textOf(buildErrorCard({ ...base, stack }))).not.toContain('at handler');
});

test('details leave out the query string and use the real error message', () => {
  const d = detailsOf(
    {
      method: 'POST',
      originalUrl: '/api/v1/auth/login?x=1',
      body: { username: 'ravi', password: 'secret' },
    },
    { statusCode: 500, locals: { errorMessage: 'db gone', body: { error: 'generic' } } },
    5
  );
  expect(d).toMatchObject({ path: '/api/v1/auth/login', message: 'db gone', attempted: 'ravi' });
  expect(JSON.stringify(d)).not.toContain('secret');
});

test('a repeat of the same failure is not sent again', async () => {
  const sent = [];
  const alert = createErrorAlerter({ send: async (c) => sent.push(c) });
  await alert(base);
  await alert(base);
  await alert({ ...base, status: 403 });
  expect(sent).toHaveLength(2);
});

test('4xx cards are capped per minute, 5xx are not', async () => {
  const sent = [];
  const alert = createErrorAlerter({ send: async (c) => sent.push(c) });
  for (let i = 0; i < 30; i += 1) await alert({ ...base, route: `/a${i}` });
  expect(sent).toHaveLength(20);
  await alert({ ...base, status: 500 });
  expect(sent).toHaveLength(21);
});

test('a failing webhook does not throw', async () => {
  const alert = createErrorAlerter({
    send: async () => {
      throw new Error('down');
    },
  });
  await expect(alert(base)).resolves.toBeUndefined();
});

test('a Prisma error shows its cause and the app frames, not the code excerpt', () => {
  const message =
    'Invalid `tx.x.aggregate()` invocation in\n/srv/a.js:1:1\n\n  99 }),\nTransaction expired.';
  const stack = `Error: ${message}\n    at run (/srv/node_modules/p.js:1:1)\n    at calc (/srv/services/balanceService.js:87:53)`;
  const text = textOf(buildErrorCard({ ...base, status: 500, message, stack }));
  expect(text).toContain('Transaction expired.');
  expect(text).toContain('balanceService.js:87');
  expect(text).not.toContain('99 }),');
  expect(text).not.toContain('node_modules');
});

test('bodies are on the card, with secrets masked and long ones cut', () => {
  const d = detailsOf(
    {
      method: 'POST',
      originalUrl: '/api/v1/auth/mfa/verify',
      body: { code: '987654', password: 'hunter2', note: 'n'.repeat(1900) },
    },
    { statusCode: 400, locals: { body: { error: 'Bad code', code: 'VALIDATION_ERROR' } } },
    5
  );
  const card = buildErrorCard({ ...d, who: 'x' });
  const text = textOf(card);
  expect(text).toContain('Request body');
  expect(text).toContain('Response body');
  expect(text).toContain('VALIDATION_ERROR');
  expect(text).not.toContain('987654');
  expect(text).not.toContain('hunter2');
  for (const block of card.attachments[0].blocks)
    expect((block.text?.text ?? '').length).toBeLessThanOrEqual(3000);
});

test('server cards say started or stopping, with the signal', () => {
  expect(buildServerCard('started').text).toContain('Server started');
  const stopped = textOf(buildServerCard('stopped', 'SIGTERM'));
  expect(stopped).toContain('Server stopping');
  expect(stopped).toContain('SIGTERM');
});

test('a crash card escapes the public report', () => {
  const text = textOf(
    buildCrashCard({
      message: '<!channel>',
      page: '<@U1>',
      username: '<!here>',
      stack: '``` <!channel>',
    })
  );
  for (const raw of ['<!channel>', '<@U1>', '<!here>']) expect(text).not.toContain(raw);
  expect(text).toContain('&lt;!channel&gt;');
});

test('the same crash is sent once, and crash cards are capped per minute', async () => {
  const sent = [];
  const alert = createCrashAlerter({ send: async (c) => sent.push(c) });
  await alert({ message: 'boom', page: '/' });
  await alert({ message: 'boom', page: '/' });
  expect(sent).toHaveLength(1);
  for (let i = 0; i < 20; i += 1) await alert({ message: `m${i}`, page: '/' });
  expect(sent).toHaveLength(10);
});

test('every card is headed with the app name', () => {
  const cards = [
    buildErrorCard(base),
    buildServerCard('started'),
    buildCrashCard({ message: 'x' }),
  ];
  for (const card of cards) {
    expect(card.attachments[0].blocks[0]).toMatchObject({
      type: 'header',
      text: { text: '🥛 Dairy Distribution Manager - VMD' },
    });
  }
});

test('every card says which release sent it', () => {
  const { appVersion } = require('../../utils/version');
  const cards = [
    buildErrorCard(base),
    buildServerCard('started'),
    buildCrashCard({ message: 'x' }),
  ];
  for (const card of cards)
    expect(textOf(card)).toContain(`${appVersion.version} (${appVersion.commit})`);
});

test('the build age counts whole days', () => {
  const { buildAge } = require('../../utils/errorAlerts');
  const now = Date.parse('2026-01-10T12:00:00Z');
  expect(buildAge('2026-01-10T01:00:00Z', now)).toBe(' · built today');
  expect(buildAge('2026-01-09T12:00:00Z', now)).toBe(' · 1 day old');
  expect(buildAge('2026-01-01T12:00:00Z', now)).toBe(' · 9 days old');
  expect(buildAge(undefined, now)).toBe('');
});

test('the Grafana link covers the time around the alert, and only for a web address', () => {
  const { grafanaLink } = require('../../utils/errorAlerts');
  const [block] = grafanaLink('https://example.grafana.net/d/vmd?orgId=1', 1_000_000_000);
  expect(block.elements[0].text).toContain(
    'https://example.grafana.net/d/vmd?orgId=1&from=999100000&to=1000300000&var-env='
  );
  expect(grafanaLink(undefined)).toEqual([]);
  expect(grafanaLink('not a url')).toEqual([]);
  expect(grafanaLink('javascript:alert(1)')).toEqual([]);
});

test('the crash card names the device', () => {
  expect(textOf(buildCrashCard({ message: 'x', device: 'iPad · Safari' }))).toContain(
    'iPad · Safari'
  );
  expect(textOf(buildCrashCard({ message: 'x' }))).toContain('unknown');
});
