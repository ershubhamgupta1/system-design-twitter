const kafka = require('../kafka');
const redis = require('../../redis');
const MAX_QUEUE_SIZE = 10;
const RESUME_THRESHOLD = 3;
let internalQueue = [];

const consumer = kafka.consumer({
  groupId: 'follow-group'
});

const REDIS_KEY_FOLLOWING = 'following:';
const REDIS_KEY_FOLLOWER = 'followers:';
const REDIS_KEY_FOLLOWING_CELEBS =
  'following:celebs:';

let isTaskInProgress = false;


async function heavyProcessing({data, topic, partition, message, heartbeat, offset}) {

    console.log("tweet consumer is running==========", data, typeof data)
    await new Promise((resolve) => setTimeout(resolve, 1000*30));

        const {
          userId,
          targetUserId,
          isCelebrity
        } = JSON.parse(data);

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

    await consumer.commitOffsets([
          {
            topic: 'follow-events',
            partition,

            offset:
              (
                Number(offset) + 1
              ).toString()
          }
        ]);
}  

async function processInternalQueue(consumer) {
    setInterval(async() => {
    if(internalQueue.length <= RESUME_THRESHOLD && consumer.paused()) {
      console.log(
        `Internal queue size ${internalQueue.length} is below resume threshold, resuming consumer`
      );
      consumer.resume([{ topic: 'follow-events' }]);
    }
    if (internalQueue.length > 0 && !isTaskInProgress) {
      console.log(
        `Processing internal queue with ${internalQueue.length} items`
      );
      isTaskInProgress = true;
      const item = internalQueue.shift();
      await heavyProcessing(item);
      isTaskInProgress = false;
    }
  }, 1000);

}
async function startFollowConsumer() {

  await consumer.connect();
  processInternalQueue(consumer);


  console.log(
    'FOLLOW CONSUMER CONNECTED'
  );

  await consumer.subscribe({
    topic: 'follow-events',
    fromBeginning: false,
    autoCommit: false
  });

  await consumer.run({

    eachMessage: async ({
      topic,
      partition,
      message,
      heartbeat,
    }) => {

      try {
        console.log("enter in each message=--========", internalQueue.length)
        internalQueue.push({data: message.value.toString(), topic, partition, heartbeat,   offset: message.offset});
        if(internalQueue.length >= MAX_QUEUE_SIZE){
          console.log(
            `Internal queue reached max size of ${MAX_QUEUE_SIZE}, pausing consumer`
          );
          await consumer.pause([{ topic: 'follow-events' }]);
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