const express = require('express');

const {
  publishFollowEvent
} = require('../kafka-infra/producers/followProducer');

const router = express.Router();
let i = 0;
router.post('/', (req, res) => {
  console.log('got follow request==========', i++);

  const {
    userId,
    targetUserId,
    isCelebrity
  } = req.body;

  publishFollowEvent({
    userId,
    targetUserId,
    isCelebrity
  }).catch(err => {
    console.error('Kafka publish failed =====', err.message || err);
  });

  return res.json({
    success: true,
    queued: true
  });
});

module.exports = router;