const kafka = require('../kafka');

const producer = kafka.producer();

async function connectProducer() {

  await producer.connect();

  console.log(
    'FOLLOW PRODUCER CONNECTED'
  );
}

async function publishFollowEvent(data) {
  try {
    await producer.send({
      topic: 'follow-events',
      messages: [
        {
          value: JSON.stringify(data)
        }
      ],
      acks: 0
    });
  } catch (err) {
    console.error('FOLLOW EVENT PUBLISH FAILED =====', err.message || err);
    throw err;
  }
}

module.exports = {
  connectProducer,
  publishFollowEvent
};