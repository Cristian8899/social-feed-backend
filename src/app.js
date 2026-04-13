const express = require('express');
const pinoHttp = require('pino-http');
const logger = require('./infrastructure/logger/logger');

const errorHandler = require('./shared/middleware/errorHandler');
const notFoundHandler = require('./shared/middleware/notFoundHandler');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const followRoutes = require('./modules/follows/follow.routes');
const postRoutes = require('./modules/posts/post.routes');
const feedRoutes = require('./modules/feed/feed.routes');
const likeRoutes = require('./modules/likes/like.routes');

const app = express();

app.use(express.json());
app.use(pinoHttp({ logger }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/follows', followRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/likes', likeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;