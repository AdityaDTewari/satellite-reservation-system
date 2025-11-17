import amqp from 'amqplib';

const QUEUE_NAME = 'reservation_events';
const url = process.env.RABBITMQ_URL!;
// const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

(async () => {
  const conn = await amqp.connect(url);
  const channel = await conn.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  console.log(`Waiting for messages on queue ${QUEUE_NAME}...`);
  channel.consume(
    QUEUE_NAME,
    (msg) => {
      if (msg) {
        console.log('Received message:', msg.content.toString());
        channel.ack(msg); // acknowledge receipt
      }
    },
    { noAck: false }
  );
})();
