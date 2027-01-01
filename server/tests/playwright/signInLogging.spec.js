const { expect } = require('@playwright/test');
const { setupSuite } = require('../helpers/test-setup');

const { test, ctx } = setupSuite({ compare: async () => true });

/** Signs in and returns the access-log line of that request. */
async function signInLine(request) {
  // Required here: the test server loads its own copy of the modules.
  const logger = require('../../config/logger');
  const lines = [];
  const original = logger.info;
  logger.info = (message, meta) => {
    if (message === 'request') lines.push(meta);
  };
  try {
    const res = await request.post('/api/v1/auth/login', {
      data: { username: 'u', password: 'pass-word' },
    });
    expect(res.status()).toBe(200);
    await expect.poll(() => lines.length).toBe(1);
  } finally {
    logger.info = original;
  }
  return lines[0];
}

test.describe('sign-in access log', () => {
  test('records the role and id of an admin-table user, with secrets masked', async ({
    request,
  }) => {
    ctx.mockPrisma.adminUser.findFirst.mockResolvedValue({
      id: 4,
      username: 'u',
      role: 'accountant',
      isActive: true,
      passwordHash: 'h',
    });
    const line = await signInLine(request);
    expect(line).toMatchObject({ role: 'accountant', userId: 4, signIn: true });
    expect(line.reqBody).not.toContain('pass-word');
    expect(line.resBody).toContain('"accessToken":"***"');
  });

  test('records the role and id of a salesman', async ({ request }) => {
    ctx.mockPrisma.adminUser.findFirst.mockResolvedValue(null);
    ctx.mockPrisma.salesperson.findFirst.mockResolvedValue({
      id: 9,
      name: 'S',
      username: 'u',
      passwordHash: 'h',
    });
    expect(await signInLine(request)).toMatchObject({ role: 'salesman', userId: 9, signIn: true });
  });
});
