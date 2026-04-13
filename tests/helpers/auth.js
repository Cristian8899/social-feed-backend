const request = require('supertest');
const app = require('../../src/app');

async function registerAndLogin({ username, password = 'secret123' }) {
  const registerRes = await request(app)
    .post('/api/auth/register')
    .send({ username, password });

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ username, password });

  return {
    user: registerRes.body.user,
    token: loginRes.body.token,
  };
}

module.exports = {
  registerAndLogin,
};