'use strict';

const { test, expect } = require('@playwright/test');
const { createErrorAlerter, buildErrorCard, detailsOf } = require('../../utils/errorAlerts');

const base = {
  status: 404, method: 'GET', path: '/api/v1/bills/7', route: '/api/v1/bills/:id',
  message: 'Bill not found', ms: 3, time: 'now', who: 'x',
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
    { method: 'POST', originalUrl: '/api/v1/auth/login?x=1', body: { username: 'ravi', password: 'secret' } },
    { statusCode: 500, locals: { errorMessage: 'db gone', body: { error: 'generic' } } },
    5,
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
  const alert = createErrorAlerter({ send: async () => { throw new Error('down'); } });
  await expect(alert(base)).resolves.toBeUndefined();
});

test('a Prisma error shows its cause and the app frames, not the code excerpt', () => {
  const message = 'Invalid `tx.x.aggregate()` invocation in\n/srv/a.js:1:1\n\n  99 }),\nTransaction expired.';
  const stack = `Error: ${message}\n    at run (/srv/node_modules/p.js:1:1)\n    at calc (/srv/services/balanceService.js:87:53)`;
  const text = textOf(buildErrorCard({ ...base, status: 500, message, stack }));
  expect(text).toContain('Transaction expired.');
  expect(text).toContain('balanceService.js:87');
  expect(text).not.toContain('99 }),');
  expect(text).not.toContain('node_modules');
});

test('bodies are on the card, with secrets masked and long ones cut', () => {
  const d = detailsOf(
    { method: 'POST', originalUrl: '/api/v1/auth/mfa/verify', body: { code: '987654', password: 'hunter2', note: 'n'.repeat(1900) } },
    { statusCode: 400, locals: { body: { error: 'Bad code', code: 'VALIDATION_ERROR' } } },
    5,
  );
  const card = buildErrorCard({ ...d, who: 'x' });
  const text = textOf(card);
  expect(text).toContain('Request body');
  expect(text).toContain('Response body');
  expect(text).toContain('VALIDATION_ERROR');
  expect(text).not.toContain('987654');
  expect(text).not.toContain('hunter2');
  for (const block of card.attachments[0].blocks) expect((block.text?.text ?? '').length).toBeLessThanOrEqual(3000);
});
