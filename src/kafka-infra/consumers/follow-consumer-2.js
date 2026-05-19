const kafka = require('../kafka');
const redis = require('../../redis');

const consumer = kafka.consumer({
  groupId: 'follow-group-2'
});

const REDIS_KEY_FOLLOWING = 'following:';
const REDIS_KEY_FOLLOWER = 'followers:';
const REDIS_KEY_FOLLOWING_CELEBS =
  'following:celebs:';

async function startFollowConsumer() {

  await consumer.connect();

  console.log(
    'FOLLOW CONSUMER CONNECTED'
  );

  await consumer.subscribe({
    topic: 'follow-events',
    fromBeginning: false
  });

  await consumer.run({

    eachMessage: async ({
      topic,
      partition,
      message
    }) => {

      try {

        const data = JSON.parse(
          message.value.toString()
        );
    console.log("follow consumer 2 is running==========", data)
    await new Promise((resolve) => setTimeout(resolve, 1000*30));

        const {
          userId,
          targetUserId,
          isCelebrity
        } = data;

        console.log(
          `PROCESSING FOLLOW ${userId} -> ${targetUserId}`
        );

        await redis.sAdd(
          REDIS_KEY_FOLLOWING + userId,
          targetUserId
        );

        await redis.sAdd(
          REDIS_KEY_FOLLOWER + targetUserId,
          userId
        );

        if (isCelebrity) {

          await redis.sAdd(
            REDIS_KEY_FOLLOWING_CELEBS +
              userId,
            targetUserId
          );
        }

      } catch (err) {

        console.log(
          'ERROR IN FOLLOW CONSUMER =====',
          err.message
        );
      }
    }
  });
}

startFollowConsumer();