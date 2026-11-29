process.env.NODE_ENV = 'test';
const { signAccess, verifyAccess } = require('../src/utils/jwt');
const { isValidEmail, isValidPassword } = require('../src/utils/validation');

describe('JWT and validation utils', function () {
  test('sign and verify access token', function () {
    const token = signAccess({ sub: 1, role: 'USER' });
    const payload = verifyAccess(token);
    expect(payload.sub).toBe(1);
    expect(payload.role).toBe('USER');
  });

  test('validation helpers', function () {
    expect(isValidEmail('a@b.com')).toBe(true);
    expect(isValidEmail('not-email')).toBe(false);
    expect(isValidPassword('123456')).toBe(true);
    expect(isValidPassword('123')).toBe(false);
  });
});