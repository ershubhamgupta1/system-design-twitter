# Twitter System Design

![Architecture](kafka-twitter-design.drawio.svg)

# Twitter System Design Demo

This project is a simple Twitter-like system design demo built with Node.js.
It shows how a follow and tweet service can work with Redis and Kafka.

## What this project is

- `server.js` is the version without Kafka.
- `server-kafka.js` is the version with Kafka events.
- Redis stores follow relationships and tweets.
- Kafka is used to publish follow events and tweet events.

## Difference between servers

### Without Kafka (`server.js`)

- Receives HTTP requests.
- Writes data directly to Redis.
- Returns a response after Redis operations finish.
- Simpler and faster for direct writes.

### With Kafka (`server-kafka.js`)

- Receives HTTP requests.
- Sends events to Kafka instead of writing directly.
- Kafka can be consumed later by a consumer service.
- Adds an extra step, so it is not faster than direct Redis writes.

## Run the project

1. Start Redis and Kafka.
2. Run the server without Kafka:

```bash
npm run dev
```

3. Or run the Kafka server manually:

```bash
node src/server-kafka.js
```

## Docker commands for Kafka

Start Kafka and Zookeeper using Docker Compose:

```bash
docker compose up -d
```

This uses the `docker-compose.yml` in the project root.

## Docker commands for Kafka UI

Start Kafka UI to monitor the Kafka cluster:

```bash
docker run -d \
  --name kafka-ui \
  -p 8080:8080 \
  -e KAFKA_CLUSTERS_0_NAME=local \
  -e KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS=host.docker.internal:9092 \
  provectuslabs/kafka-ui:latest
```

Then open Kafka UI at:

```bash
http://localhost:8080
```

## Scripts folder

The `scripts/` folder contains helper scripts for load testing and data setup.

- `scripts/test-data-for-load-testing-kafka.js` sends batched requests to the Kafka-enabled server.
- `scripts/test-data.js` adds test data directly to Redis and the app without Kafka.

## Consumers

The `src/kafka-infra/consumers/` folder contains Kafka consumers that read events and apply business logic.

- `src/kafka-infra/consumers/followConsumer-2.js` listens for follow events and can update Redis or other services.
- `src/kafka-infra/consumers/tweetConsumer.js` listens for tweet events and can store tweets or build feeds.

## Notes

- `server.js` is best for direct Redis-heavy workloads.
- `server-kafka.js` is useful when you want to decouple event production from processing.
- Kafka is not automatically faster for simple request handling.
# system-design-twitter
