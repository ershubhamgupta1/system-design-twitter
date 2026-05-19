const kafka = require('../kafka');
const redis = require('../../redis');

const consumer = kafka.consumer({
  groupId: 'tweet-group'
});

const REDIS_KEY_FOLLOWER =
  'followers:';

const REDIS_KEY_TWEETS =
  'tweets:';

const REDIS_KEY_TWEETS_CELEBS =
  'tweets:celebs:';

const REDIS_KEY_FEED =
  'feed:';

async function startTweetConsumer() {

  await consumer.connect();

  console.log(
    'TWEET CONSUMER CONNECTED'
  );

  await consumer.subscribe({
    topic: 'tweet-events',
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

        const {
          tweetId,
          authorId,
          text,
          isCelebrity,
          timeStamp
        } = data;

        console.log(
          `PROCESSING TWEET ${tweetId}`
        );

        // store actual tweet

        await redis.hSet(
          REDIS_KEY_TWEETS + tweetId,
          {
            authorId,
            text,
            isCelebrity:
              String(isCelebrity),
            timeStamp:
              String(timeStamp)
          }
        );

        // normal users

        if (!isCelebrity) {

          const followers =
            await redis.sMembers(
              REDIS_KEY_FOLLOWER +
                authorId
            );

          const pipeline =
            redis.multi();

          for (
            let i = 0;
            i < followers.length;
            i++
          ) {

            pipeline.zAdd(
              REDIS_KEY_FEED +
                followers[i],
              [
                {
                  value: tweetId,
                  score: timeStamp
                }
              ]
            );
          }

          await pipeline.exec();

        } else {

          // celebrity tweets

          await redis.zAdd(
            REDIS_KEY_TWEETS_CELEBS +
              authorId,
            [
              {
                value: tweetId,
                score: timeStamp
              }
            ]
          );
        }

      } catch (err) {

        console.log(
          'ERROR IN TWEET CONSUMER =====',
          err.message
        );
      }
    }
  });
}

startTweetConsumer();