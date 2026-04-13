CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS follows (
  follower_id BIGINT NOT NULL,
  followee_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY (follower_id, followee_id),

  CONSTRAINT fk_follows_follower
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT fk_follows_followee
    FOREIGN KEY (followee_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT chk_no_self_follow
    CHECK (follower_id <> followee_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_followee_id
  ON follows(followee_id);

CREATE INDEX IF NOT EXISTS idx_follows_follower_id
  ON follows(follower_id);

CREATE TABLE IF NOT EXISTS posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_posts_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_posts_user_created_at
  ON posts(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS likes (
  user_id BIGINT NOT NULL,
  post_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY (user_id, post_id),

  CONSTRAINT fk_likes_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT fk_likes_post
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_likes_post_id
  ON likes(post_id);

CREATE TABLE IF NOT EXISTS feed_items (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  post_id BIGINT NOT NULL,
  author_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_feed_items_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT fk_feed_items_post
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,

  CONSTRAINT fk_feed_items_author
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT unique_feed_item
    UNIQUE (user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_feed_items_user_created_at_id
  ON feed_items(user_id, created_at DESC, id DESC);