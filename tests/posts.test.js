jest.mock('../src/infrastructure/kafka/producer', () => ({
  publishEvent: jest.fn().mockResolvedValue(undefined),
  connectProducer: jest.fn().mockResolvedValue(undefined),
}));

const request = require('supertest');
const app = require('../src/app');
const { cleanDatabase } = require('./helpers/db');
const { registerAndLogin } = require('./helpers/auth');

beforeEach(async () => {
  await cleanDatabase();
});

describe('Posts API', () => {
  it('creates a post for authenticated user', async () => {
    const user = await registerAndLogin({ username: 'user1' });

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        content: 'Hello world',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      userId: user.user.id,
      content: 'Hello world',
      likeCount: 0,
    });
  });

  it('requires authentication to create post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({
        content: 'Hello world',
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Authentication required');
  });

  it('returns a post by id', async () => {
    const user = await registerAndLogin({ username: 'user1' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        content: 'Hello world',
      });

    const res = await request(app).get('/api/posts/1');

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      id: 1,
      userId: user.user.id,
      content: 'Hello world',
      likeCount: 0,
    });
  });

  it('returns paginated posts for a user', async () => {
    const user = await registerAndLogin({ username: 'user1' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ content: 'First post' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ content: 'Second post' });

    const res = await request(app).get(`/api/posts/user/${user.user.id}?limit=1`);

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.pagination.limit).toBe(1);
    expect(typeof res.body.cache.hit).toBe('boolean');
  });
});