process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../app');
const db = require('../src/config/db');

beforeEach(function () { db.reset(); });

async function registerAndLogin(email, role) {
  await request(app).post('/auth/register').send({ email: email, password: 'secret123', role: role });
  const res = await request(app).post('/auth/login').send({ email: email, password: 'secret123' });
  return res.body.accessToken;
}

describe('RBAC', function () {
  test('owner deletes own post', async function () {
    const token = await registerAndLogin('owner@b.com', 'USER');
    const post = await request(app)
      .post('/api/posts')
      .set('Authorization', 'Bearer ' + token)
      .send({ title: 'T', content: 'C' });
    const res = await request(app)
      .delete('/api/posts/' + post.body.id)
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(204);
  });

  test('other user gets 403 when deleting', async function () {
    const tokenA = await registerAndLogin('owner@b.com', 'USER');
    const tokenB = await registerAndLogin('other@b.com', 'USER');
    const post = await request(app)
      .post('/api/posts')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ title: 'T', content: 'C' });
    const res = await request(app)
      .delete('/api/posts/' + post.body.id)
      .set('Authorization', 'Bearer ' + tokenB);
    expect(res.status).toBe(403);
  });
});