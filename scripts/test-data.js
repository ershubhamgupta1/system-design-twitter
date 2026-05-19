const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

const normalUsers = [
  'user1',
  'user2',
  'user3',
  'user4'
];

const celebrities = [
  'elon',
  'mrbeast',
  'taylor'
];

async function followSetup() {

  console.log('\n========== FOLLOW SETUP ==========\n');

  // user1 follows normal users

  await axios.post(`${BASE_URL}/follow`, {
    userId: 'user1',
    targetUserId: 'user2',
    isCelebrity: false
  });

  await axios.post(`${BASE_URL}/follow`, {
    userId: 'user1',
    targetUserId: 'user3',
    isCelebrity: false
  });

  // user1 follows celebrities

  for (const celeb of celebrities) {

    await axios.post(`${BASE_URL}/follow`, {
      userId: 'user1',
      targetUserId: celeb,
      isCelebrity: true
    });

    console.log(`user1 followed ${celeb}`);
  }

  console.log('\nFOLLOW SETUP COMPLETED\n');
}

async function createNormalTweets() {

  console.log('\n========== NORMAL TWEETS ==========\n');

  for (let i = 1; i <= 5; i++) {

    await axios.post(`${BASE_URL}/tweet`, {
      authorId: 'user2',
      text: `user2 normal tweet ${i}`,
      isCelebrity: false
    });

    console.log(`Created user2 tweet ${i}`);
  }

  for (let i = 1; i <= 5; i++) {

    await axios.post(`${BASE_URL}/tweet`, {
      authorId: 'user3',
      text: `user3 normal tweet ${i}`,
      isCelebrity: false
    });

    console.log(`Created user3 tweet ${i}`);
  }

  console.log('\nNORMAL TWEETS COMPLETED\n');
}

async function createCelebrityTweets() {

  console.log('\n========== CELEBRITY TWEETS ==========\n');

  for (const celeb of celebrities) {

    for (let i = 1; i <= 10; i++) {

      await axios.post(`${BASE_URL}/tweet`, {
        authorId: celeb,
        text: `${celeb} celebrity tweet ${i}`,
        isCelebrity: true
      });

      console.log(`Created ${celeb} tweet ${i}`);
    }
  }

  console.log('\nCELEBRITY TWEETS COMPLETED\n');
}

async function fetchFeed() {

  console.log('\n========== FETCH FEED ==========\n');

  const response = await axios.get(
    `${BASE_URL}/feed/user1`
  );

  console.log(
    JSON.stringify(response.data, null, 2)
  );

  console.log('\nFEED FETCH COMPLETED\n');
}

async function run() {

  try {

    console.log('\nSTARTING TEST SCRIPT\n');

    await followSetup();

    await createNormalTweets();

    await createCelebrityTweets();

    await fetchFeed();

    console.log('\nALL TESTS COMPLETED\n');

    console.log(`
==================================================
REDIS VALIDATION COMMANDS
==================================================

1. CHECK WHO USER1 FOLLOWS

SMEMBERS following:user1


2. CHECK USER1 FOLLOWED CELEBRITIES

SMEMBERS following:celebs:user1


3. CHECK FOLLOWERS OF USER2

SMEMBERS followers:user2


4. CHECK USER1 FEED

ZREVRANGE feed:user1 0 20 WITHSCORES


5. CHECK ELON CELEBRITY TWEETS

ZREVRANGE tweets:celebselon 0 20 WITHSCORES


6. CHECK MRBEAST CELEBRITY TWEETS

ZREVRANGE tweets:celebsmrbeast 0 20 WITHSCORES


7. CHECK ALL REDIS KEYS

KEYS *


8. CHECK ACTUAL TWEET OBJECT

HGETALL tweets:<tweetId>

Example:

HGETALL tweets:1234-abcd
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