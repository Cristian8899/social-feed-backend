const request = require('supertest');
const app = require('../src/app');
const { cleanDatabase } = require('./helpers/db');

beforeEach(async () => {
  await cleanDatabase();
});

describe('Auth API', () => {
  it('registers a user and returns token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice',
        password: 'secret123',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.user).toMatchObject({
      username: 'alice',
    });
    expect(res.body.token).toBeDefined();
  });

  it('logs in with valid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice',
        password: 'secret123',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'alice',
        password: 'secret123',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.username).toBe('alice');
    expect(res.body.token).toBeDefined();
  });

  it('rejects invalid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice',
        password: 'secret123',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'alice',
        password: 'wrongpass',
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Invalid credentials');
  });
});