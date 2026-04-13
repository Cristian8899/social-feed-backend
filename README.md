# Social Feed Backend

A scalable social feed backend built with Node.js, Express, PostgreSQL, Redis, and Kafka.

This project simulates the core backend architecture behind a social platform feed and focuses on real-world backend engineering concepts such as scalability, asynchronous processing, caching, and pagination.

---

## Overview

This system allows users to:

- Register and authenticate using JWT  
- Follow other users  
- Create posts  
- Like and unlike posts  
- View a personalized feed  

Posts are processed asynchronously using Kafka, and feeds are precomputed for performance.

---

## Learning Goals

This project demonstrates:

- Scalable backend architecture  
- Event-driven systems  
- Caching strategies  
- Pagination techniques  
- Data consistency tradeoffs  

---

## Tech Stack

- Node.js  
- Express.js  
- PostgreSQL  
- Redis  
- Kafka  
- JWT  
- Jest  
- Docker Compose  

---

## Features

- JWT-based authentication  
- User registration and login  
- Follow and unfollow flows  
- Post creation  
- Like and unlike functionality  
- Precomputed home feed (fanout-on-write)  
- Kafka-based asynchronous processing  
- Redis cache-aside strategy for feeds and profiles  
- Redis caching for like counts  
- Cursor-based pagination  
- Integration and API tests  

---

## Architecture Overview

This project follows a modular monolith architecture.

Although not split into microservices, it demonstrates distributed system concepts through:

- Kafka for event-driven workflows  
- Redis for caching  
- Worker-based feed materialization  

---

## Write Path

1. User creates a post  
2. Post is saved in PostgreSQL  
3. `post.created` event is published to Kafka  
4. Feed worker consumes the event  
5. Followers are retrieved  
6. Feed entries are inserted into `feed_items`  
7. Cached feed pages are invalidated  

---

## Read Path

1. User requests home feed  
2. API checks Redis cache  
3. On cache miss, data is loaded from PostgreSQL  
4. Response is cached with TTL  
5. Response is returned  

---

## Like Count Flow

1. User likes or unlikes a post  
2. Like is inserted or removed in PostgreSQL  
3. Cached like count is invalidated  
4. Cache is repopulated on next read  

---

## Data Model

- `users` — registered users and password hashes  
- `follows` — follower relationships  
- `posts` — user posts  
- `likes` — post likes  
- `feed_items` — precomputed feed entries  

---

## Pagination Strategy

This project uses cursor-based pagination.

### Why cursor-based pagination

- Avoids slow queries on large datasets  
- Prevents duplicates or missing items  
- Ensures stable ordering  

### Ordering

```sql
ORDER BY created_at DESC, id DESC
```

---

## Authentication

- Passwords are hashed using bcryptjs  
- JWT-based authentication  

### Public Endpoints

- Register  
- Login  
- Get users  
- Get post  
- Get profile posts  

### Protected Endpoints

- Create post  
- Follow / unfollow  
- Like / unlike  
- Get feed  

---

## API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
```

### Follows
```
POST   /api/follows
DELETE /api/follows
GET    /api/follows/followers/:userId
GET    /api/follows/following/:userId
```

### Posts
```
POST   /api/posts
GET    /api/posts/:postId
GET    /api/posts/user/:userId
```

### Likes
```
POST   /api/likes
DELETE /api/likes
```

### Feed
```
GET /api/feed
```

---

## Local Setup

### 1. Clone repository
```bash
git clone <your-repo-url>
cd social-feed-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create `.env`
```
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=social_feed
DB_USER=postgres
DB_PASSWORD=postgres

REDIS_HOST=localhost
REDIS_PORT=6379

KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=social-feed-backend
KAFKA_GROUP_ID_FEED=feed-worker-group

JWT_SECRET=super-secret-jwt-key
```

### 4. Start infrastructure
```bash
docker compose up -d
```

### 5. Initialize database
```bash
npm run db:init
```

Optional:
```bash
npm run seed
```

### 6. Start services
```bash
npm run dev         # API
npm run feed:worker # Feed worker
```

---

## Running Tests

```bash
npm test
```

Includes:

- Auth tests  
- Users tests  
- Follows tests  
- Posts tests  
- Likes tests  
- Pagination tests  

---

## Example Flow

1. User A registers  
2. User B registers  
3. B follows A  
4. A creates a post  
5. Kafka event is published  
6. Feed worker processes the event  
7. Feed is generated for B  
8. B requests feed  
9. Cached response is returned  

---

## Key Design Decisions

- Modular monolith architecture  
- Fanout-on-write feed generation  
- Kafka for asynchronous processing  
- Redis cache-aside strategy  
- Cursor-based pagination  

---

## Tradeoffs

- No refresh tokens  
- No outbox pattern  
- Simple cache invalidation  
- Fanout-on-write may not scale for very large user bases  