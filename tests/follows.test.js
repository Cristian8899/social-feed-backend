const request = require('supertest');
const app = require('../src/app');
const { cleanDatabase } = require('./helpers/db');
const { registerAndLogin } = require('./helpers/auth');

beforeEach(async () => {
  await cleanDatabase();
});

describe('Follows API', () => {
  it('creates a follow relationship for authenticated user', async () => {
    const user1 = await registerAndLogin({ username: 'user1' });
    const user2 = await registerAndLogin({ username: 'user2' });

    const res = await request(app)
      .post('/api/follows')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({
        followeeId: user2.user.id,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      followerId: user1.user.id,
      followeeId: user2.user.id,
    });
  });

  it('requires authentication to follow', async () => {
    await registerAndLogin({ username: 'user1' });
    const user2 = await registerAndLogin({ username: 'user2' });

    const res = await request(app)
      .post('/api/follows')
      .send({
        followeeId: user2.user.id,
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Authentication required');
  });

  it('does not allow self-follow', async () => {
    const user1 = await registerAndLogin({ username: 'user1' });

    const res = await request(app)
      .post('/api/follows')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({
        followeeId: user1.user.id,
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Users cannot follow themselves');
  });

  it('deletes an existing follow relationship', async () => {
    const user1 = await registerAndLogin({ username: 'user1' });
    const user2 = await registerAndLogin({ username: 'user2' });

    await request(app)
      .post('/api/follows')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({
        followeeId: user2.user.id,
      });

    const res = await request(app)
      .delete('/api/follows')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({
        followeeId: user2.user.id,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      followerId: user1.user.id,
      followeeId: user2.user.id,
    });
  });

  it('returns followers for a user', async () => {
    const user1 = await registerAndLogin({ username: 'user1' });
    const user2 = await registerAndLogin({ username: 'user2' });
    const user3 = await registerAndLogin({ username: 'user3' });

    await request(app)
      .post('/api/follows')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({ followeeId: user2.user.id });

    await request(app)
      .post('/api/follows')
      .set('Authorization', `Bearer ${user3.token}`)
      .send({ followeeId: user2.user.id });

    const res = await request(app).get(`/api/follows/followers/${user2.user.id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(2);
  });
});