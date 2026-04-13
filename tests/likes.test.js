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

describe('Likes API', () => {
  it('likes a post as authenticated user', async () => {
    const author = await registerAndLogin({ username: 'author' });
    const liker = await registerAndLogin({ username: 'liker' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${author.token}`)
      .send({
        content: 'Hello world',
      });

    const res = await request(app)
      .post('/api/likes')
      .set('Authorization', `Bearer ${liker.token}`)
      .send({
        postId: 1,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      userId: liker.user.id,
      postId: 1,
    });
  });

  it('requires authentication to like', async () => {
    const res = await request(app)
      .post('/api/likes')
      .send({
        postId: 1,
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Authentication required');
  });

  it('does not allow duplicate like', async () => {
    const author = await registerAndLogin({ username: 'author' });
    const liker = await registerAndLogin({ username: 'liker' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${author.token}`)
      .send({
        content: 'Hello world',
      });

    await request(app)
      .post('/api/likes')
      .set('Authorization', `Bearer ${liker.token}`)
      .send({
        postId: 1,
      });

    const res = await request(app)
      .post('/api/likes')
      .set('Authorization', `Bearer ${liker.token}`)
      .send({
        postId: 1,
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe('Post already liked by this user');
  });

  it('unlikes a post', async () => {
    const author = await registerAndLogin({ username: 'author' });
    const liker = await registerAndLogin({ username: 'liker' });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${author.token}`)
      .send({
        content: 'Hello world',
      });

    await request(app)
      .post('/api/likes')
      .set('Authorization', `Bearer ${liker.token}`)
      .send({
        postId: 1,
      });

    const res = await request(app)
      .delete('/api/likes')
      .set('Authorization', `Bearer ${liker.token}`)
      .send({
        postId: 1,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      userId: liker.user.id,
      postId: 1,
    });
  });
});