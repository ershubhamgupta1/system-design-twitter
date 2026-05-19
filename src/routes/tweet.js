const express = require('express');
const redis = require('../redis');
const { v4: uuid } = require('uuid');

const REDIS_KEY_FOLLOWER = 'followers:';
const REDIS_KEY_TWEETS = 'tweets:';
const REDIS_KEY_TWEETS_CELEBS = 'tweets:celebs:';
const REDIS_KEY_FEED = 'feed:';

const router = express.Router();

router.post('/', async (req, res) => {

  try {

    const tweetId = uuid();

    const {
      authorId,
      text,
      isCelebrity
    } = req.body;

    const timeStamp = Date.now();

    // store actual tweet
    const response = await redis.hSet(
      REDIS_KEY_TWEETS + tweetId,
      {
        authorId,
        text,
        isCelebrity: String(isCelebrity),
        timeStamp: String(timeStamp)
      }
    );
    console.log("response of tweet==========", tweetId);

    // normal users
    if (!isCelebrity) {

      const followers = await redis.sMembers(
        REDIS_KEY_FOLLOWER + authorId
      );

      for (let i = 0; i < followers.length; i++) {

        await redis.zAdd(
          REDIS_KEY_FEED + followers[i],
          [
            {
              value: tweetId,
              score: Date.now()
            }
          ]
        );
      }

    } else {

      // celebrities
      await redis.zAdd(
        REDIS_KEY_TWEETS_CELEBS + authorId,
        [
          {
            value: tweetId,
            score: Date.now()
          }
        ]
      );
    }

    res.json({
      success: true,
      tweetId
    });

  } catch (err) {

    console.log(
      'error in tweet service========',
      err
    );

    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;