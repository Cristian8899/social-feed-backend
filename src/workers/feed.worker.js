const logger = require('../infrastructure/logger/logger');
const { createConsumer } = require('../infrastructure/kafka/consumer');
const { TOPICS } = require('../infrastructure/kafka/topics');
const { KAFKA_GROUP_ID_FEED } = require('../infrastructure/config/env');
const followRepository = require('../modules/follows/follow.repository');
const feedRepository = require('../modules/feed/feed.repository');
const feedCache = require('../modules/feed/feed.cache');

async function startFeedWorker() {
  const consumer = await createConsumer(KAFKA_GROUP_ID_FEED);

  await consumer.subscribe({
    topic: TOPICS.POST_CREATED,
    fromBeginning: true,
  });

  logger.info('Feed worker subscribed to post.created');

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const value = JSON.parse(message.value.toString());

      logger.info(
        {
          topic,
          partition,
          key: message.key?.toString(),
          postId: value.postId,
          authorId: value.authorId,
        },
        'Feed worker received event'
      );

      try {
        const followers = await followRepository.findFollowersByUserId(value.authorId);

        const feedItems = followers.map((follower) => ({
          userId: follower.follower_id,
          postId: value.postId,
          authorId: value.authorId,
        }));

        const created = await feedRepository.createFeedItems(feedItems);

        const followerIds = followers.map((follower) => follower.follower_id);
        await feedCache.invalidateFeedCacheForUsers(followerIds);

        logger.info(
          {
            postId: value.postId,
            authorId: value.authorId,
            followerCount: followers.length,
            insertedFeedItems: created.length,
            invalidatedFeedCaches: followerIds.length,
          },
          'Feed fanout completed successfully'
        );
      } catch (error) {
        logger.error(
          {
            err: error,
            postId: value.postId,
            authorId: value.authorId,
          },
          'Feed fanout failed'
        );
      }
    },
  });
}

if (require.main === module) {
  startFeedWorker().catch((error) => {
    logger.error({ err: error }, 'Feed worker crashed');
    process.exit(1);
  });
}

module.exports = {
  startFeedWorker,
};