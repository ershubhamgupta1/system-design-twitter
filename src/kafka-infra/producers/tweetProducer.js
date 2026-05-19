const kafka = require('../kafka');

const producer = kafka.producer();

async function connectTweetProducer() {

  await producer.connect();

  console.log(
    'TWEET PRODUCER CONNECTED'
  );
}

async function publishTweetEvent(data) {

  await producer.send({
    topic: 'tweet-events',
    messages: [
      {
        value: JSON.stringify(data)
      }
    ]
  });
}

module.exports = {
  connectTweetProducer,
  publishTweetEvent
};