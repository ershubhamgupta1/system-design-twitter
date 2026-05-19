const axios = require('axios');
const http = require('http');


const BASE_URL = 'http://127.0.0.1:3002';

const axiosInstance = axios.create({
  baseURL: 'http://127.0.0.1:3002',
  timeout: 10000,
  httpAgent: new http.Agent({
    keepAlive: true,
    maxSockets: 10
  })
});
const TOTAL_USERS = 1_000_000;
const TOTAL_CELEBRITIES = 500;
const MAX_FOLLOWING = 200;
const MAX_CELEB_FOLLOWING = 25;
const TWEETS_PER_USER = 5;
const TWEETS_PER_CELEB = 500;

const CONCURRENT_REQUESTS = 10;

const celebrities = Array.from(
  { length: TOTAL_CELEBRITIES },
  (_, i) => `celeb_${i + 1}`
);

function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

function getRandomTimestampLast15Days() {

  const now = Date.now();

  const fifteenDaysAgo =
    now - (15 * 24 * 60 * 60 * 1000);

  return randomInt(
    fifteenDaysAgo,
    now
  );
}

async function safePost(url, data) {

  try {

    return await axiosInstance.post(url, data);

  } catch (err) {

    console.log(
      'REQUEST FAILED =====',
      err.message
    );
  }
}

function sleep(ms) {
  return new Promise(resolve =>
    setTimeout(resolve, ms)
  );
}

async function processBatch(tasks) {
    console.log("ready to process batch of tasks length=====", tasks.length, new Date())

  for (let i = 0; i < tasks.length; i += CONCURRENT_REQUESTS) {

    const chunk = tasks.slice(
      i,
      i + CONCURRENT_REQUESTS
    );
    // support tasks that are either functions (deferred) or already-started promises
    await Promise.all(chunk.map(t => (typeof t === 'function' ? t() : t)));
    await sleep(2000);
  }
}

async function setupFollowers() {

  console.log('\n========== FOLLOW SETUP ==========\n');

  const tasks = [];

  for (let i = 1; i <= TOTAL_USERS; i++) {

    const userId = `user_${i}`;

    // normal follows

    const normalFollowCount = randomInt(
      20,
      MAX_FOLLOWING
    );

    for (let j = 0; j < normalFollowCount; j++) {

      const targetUserId = `user_${randomInt(
        1,
        TOTAL_USERS
      )}`;

      if (targetUserId === userId) continue;

      // defer normal follow requests by pushing a function
      tasks.push(() => safePost(
        `${BASE_URL}/follow`,
        {
          userId,
          targetUserId,
          isCelebrity: false
        }
      ));
    }

    // celebrity follows

    const celebFollowCount = randomInt(
      5,
      MAX_CELEB_FOLLOWING
    );

    for (let j = 0; j < celebFollowCount; j++) {

      const celeb =
        celebrities[
          randomInt(
            0,
            celebrities.length - 1
          )
        ];

      tasks.push(()=>
        safePost(
          `${BASE_URL}/follow`,
          {
            userId,
            targetUserId: celeb,
            isCelebrity: true
          }
        )
      );
    }

    if (i % 500 === 0) {

      console.log(
        `FOLLOW SETUP COMPLETED FOR ${i} USERS`
      );

      await processBatch(tasks);

      tasks.length = 0;
    }
  }

  await processBatch(tasks);

  console.log(
    '\nFOLLOW SETUP FINISHED\n'
  );
}

async function createNormalTweets() {

  console.log(
    '\n========== NORMAL TWEETS ==========\n'
  );

  const tasks = [];

  for (let i = 1; i <= TOTAL_USERS; i++) {

    const userId = `user_${i}`;

    for (let j = 1; j <= TWEETS_PER_USER; j++) {

      const createdAt =
        getRandomTimestampLast15Days();

      tasks.push(()=>
        safePost(
          `${BASE_URL}/tweet`,
          {
            authorId: userId,
            text: `Tweet ${j} from ${userId}`,
            isCelebrity: false,
            timeStamp: createdAt
          }
        )
      );
    }

    if (i % 200 === 0) {

      console.log(
        `NORMAL TWEETS CREATED FOR ${i} USERS`
      );

      await processBatch(tasks);

      tasks.length = 0;
    }
  }

  await processBatch(tasks);

  console.log(
    '\nNORMAL TWEETS FINISHED\n'
  );
}

async function createCelebrityTweets() {

  console.log(
    '\n========== CELEBRITY TWEETS ==========\n'
  );

  const tasks = [];

  for (const celeb of celebrities) {

    for (let i = 1; i <= TWEETS_PER_CELEB; i++) {

      const createdAt =
        getRandomTimestampLast15Days();

      tasks.push(()=>
        safePost(
          `${BASE_URL}/tweet`,
          {
            authorId: celeb,
            text: `Celebrity tweet ${i} from ${celeb}`,
            isCelebrity: true,
            timeStamp: createdAt
          }
        )
      );
    }

    console.log(
      `CREATED TWEETS FOR ${celeb}`
    );

    await processBatch(tasks);

    tasks.length = 0;
  }

  console.log(
    '\nCELEBRITY TWEETS FINISHED\n'
  );
}

async function performanceFeedTest() {

  console.log(
    '\n========== FEED PERFORMANCE TEST ==========\n'
  );

  const randomUsers = [];

  for (let i = 0; i < 1000; i++) {

    randomUsers.push(
      `user_${randomInt(1, TOTAL_USERS)}`
    );
  }

  console.time('FEED_FETCH_TIME');

  await Promise.all(

    randomUsers.map(userId =>
      axiosInstance.get(
        `${BASE_URL}/feed/${userId}`
      )
    )
  );

  console.timeEnd('FEED_FETCH_TIME');

  console.log(
    '\nFEED PERFORMANCE TEST FINISHED\n'
  );
}

async function run() {

  try {

    console.log(
      '\n========== STARTING LARGE SCALE TEST ==========\n'
    );

    console.time('TOTAL_TIME');

    await setupFollowers();

    await createNormalTweets();

    await createCelebrityTweets();

    await performanceFeedTest();

    console.timeEnd('TOTAL_TIME');

    console.log(`
==================================================
LOAD TEST COMPLETED
==================================================

TOTAL USERS:
${TOTAL_USERS}

TOTAL CELEBRITIES:
${TOTAL_CELEBRITIES}

TOTAL NORMAL TWEETS:
${TOTAL_USERS * TWEETS_PER_USER}

TOTAL CELEBRITY TWEETS:
${TOTAL_CELEBRITIES * TWEETS_PER_CELEB}

DATA DISTRIBUTED ACROSS:
LAST 15 DAYS

==================================================
REDIS DEBUG COMMANDS
==================================================

KEYS *

ZRANGE feed:user_1 0 20 REV WITHSCORES

ZRANGE tweets:celebsceleb_1 0 20 REV WITHSCORES

SMEMBERS following:user_1

HGETALL tweets:<tweetId>

==================================================
`);

  } catch (err) {

    console.log(
      'ERROR ========',
      err.response?.data || err.message
    );
  }
}

run();