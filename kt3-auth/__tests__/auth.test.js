process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../app');
const db = require('../src/config/db');

beforeEach(function () { db.reset(); });

describe('Auth', function () {
  test('register success', async function () {
    const res = await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('a@b.com');
    expect(res.body.role).toBe('USER');
  });

  test('register duplicate email', async function () {
    await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    const res = await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('login success', async function () {
    await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    const res = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  test('login wrong password', async function () {
    await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    const res = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('protected route with token', async function () {
    await request(app).post('/auth/register').send({ email: 'a@b.com', password: 'secret123' });
    const login = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'secret123' });
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer ' + login.body.accessToken);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('a@b.com');
  });

  test('protected route without token', async function () {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });
});