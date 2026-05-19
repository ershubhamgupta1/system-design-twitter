const express = require('express');
const redis = require('../redis');


const router = express.Router();
const REDIS_KEY_FOLLOWING= 'following:';
const REDIS_KEY_FOLLOWER= 'followers:';
const REDIS_KEY_FOLLOWING_CELEBS= 'following:celebs:';

let i=0;
router.post('/', async(req,res)=>{
  try{
console.log("got follow request==========",i++)
    const {userId, targetUserId, isCelebrity} =req.body;
      await redis.sAdd(REDIS_KEY_FOLLOWING+userId, targetUserId);
      await redis.sAdd(REDIS_KEY_FOLLOWER+targetUserId, userId);

      if(isCelebrity){
        await redis.sAdd(REDIS_KEY_FOLLOWING_CELEBS+userId, targetUserId);
      }
      res.json({success: true});
  }
  catch(err){
    console.log('error in follow service========')
  }
});

module.exports = router;