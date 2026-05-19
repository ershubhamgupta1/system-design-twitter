const express = require('express');

const { v4: uuid } =
  require('uuid');

const {
  publishTweetEvent
} = require(
  '../kafka-infra/producers/tweetProducer'
);

const router = express.Router();
let i=0;
router.post('/', async (
  req,
  res
) => {
    return res.json({ success: true });

  try {

    const {
      authorId,
      text,
      isCelebrity
    } = req.body;

    const tweetId = uuid();

    const timeStamp = Date.now();

    await publishTweetEvent({

      tweetId,
      authorId,
      text,
      isCelebrity,
      timeStamp
    });

    return res.json({
      success: true,
      queued: true,
      tweetId
    });

  } catch (err) {

    console.log(
      'ERROR IN TWEET ROUTE =====',
      err.message
    );

    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;