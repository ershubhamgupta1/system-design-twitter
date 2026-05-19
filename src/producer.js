const kafka = require('./kafka');

const producer = kafka.producer();

async function connectProducer() {

  await producer.connect();

  console.log('Kafka Producer Connected');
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
  connectProducer,
  publishTweetEvent
};