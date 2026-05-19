const express = require('express');
const bodyParser = require('body-parser');

const tweetRoutes = require('./routes/tweet-kafka');
const feedRoutes = require('./routes/feed');
const followRoutes = require('./routes/follow-kafka');

const {
  connectProducer
} = require('./kafka-infra/producers/followProducer');
const {
  connectTweetProducer
} = require(
  './kafka-infra/producers/tweetProducer'
);


const app = express();

app.use(bodyParser.json());

app.use('/tweet', tweetRoutes);
app.use('/feed', feedRoutes);
app.use('/follow', followRoutes);

process.on('unhandledRejection', err => {
  console.log("unhandledRejection==========",err);
});

process.on('uncaughtException', err => {
  console.log("uncaughtException==========",err);
});


async function startServer() {

  await connectProducer();
  await connectTweetProducer();

  app.listen(3002, () => {

    console.log(
      'SERVER RUNNING ON 3002'
    );
  });
}

startServer();

