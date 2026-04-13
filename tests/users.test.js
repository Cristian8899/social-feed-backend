const request = require('supertest');
const app = require('../src/app');
const { cleanDatabase } = require('./helpers/db');

beforeEach(async () => {
  await cleanDatabase();
});

describe('Users API', () => {
  it('registers a user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'cristian',
        password: 'secret123',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.user).toMatchObject({
      username: 'cristian',
    });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.token).toBeDefined();
  });

  it('rejects duplicate username on register', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'cristian',
        password: 'secret123',
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'cristian',
        password: 'secret123',
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe('Username already exists');
  });

  it('returns all users publicly', async () => {
    await request(app).post('/api/auth/register').send({
      username: 'user1',
      password: 'secret123',
    });

    await request(app).post('/api/auth/register').send({
      username: 'user2',
      password: 'secret123',
    });

    const res = await request(app).get('/api/users');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});