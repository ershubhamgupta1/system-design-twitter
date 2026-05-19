const express = require('express');
const redis = require('../redis');
const REDIS_KEY_FEED = 'feed:';
const REDIS_KEY_FOLLOWING_CELEBS= 'following:celebs:';
const REDIS_KEY_TWEETS_CELEBS = 'tweets:celebs:';
const REDIS_KEY_TWEETS = 'tweets:';

const router = express.Router();
const MAX_TWEETS = 20;

router.get('/:userId', async(req, res)=>{
  try{
    console.log('enter to get feed=========')
    const userId = req.params.userId;
    const normalUserFeeds = await redis.zRangeWithScores(REDIS_KEY_FEED+userId, 0, 10, {REV: true, withScores:true});
    console.log("normalUserFeeds===========", normalUserFeeds);
    let celebsTweetsArr = [];
    const celebsFollewedByUser = await redis.sMembers(REDIS_KEY_FOLLOWING_CELEBS+userId);
    console.log('ready to return response normalUserFeeds---------', normalUserFeeds);
    console.log('ready to return response celebsFollewedByUser---------', normalUserFeeds);
    for(let i=0; i < celebsFollewedByUser.length; i++){
      let celebsTweets = await redis.zRangeWithScores(REDIS_KEY_TWEETS_CELEBS+celebsFollewedByUser[i], 0, 1, {REV: true, WITHSCORES: true});
      console.log('celebsTweets===========', celebsTweets);
      if(celebsTweets && celebsTweets.length){
        celebsTweetsArr = [...celebsTweetsArr, ...celebsTweets];
      }
    }
    const finalTweetIds = [...normalUserFeeds, ...celebsTweetsArr];
    let finalTweets = [];
    for(let i=0; i < finalTweetIds.length; i++){
      const tweet = await redis.hGetAll(REDIS_KEY_TWEETS+finalTweetIds[i].value);
      console.log("tweet=============", tweet)
      finalTweets.push({...tweet});
    }
    console.log("finalTweets==========", finalTweets);
    res.json({normalUserFeeds, celebsTweetsArr});
  }
  catch(err){
    console.log('error in feed service========')    
  }
})
module.exports = router;