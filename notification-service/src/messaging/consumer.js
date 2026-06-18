const amqp = require('amqplib');
const Notification = require('../models/Notification');

const QUEUE_NAME = 'book.events';

async function startConsumer(rabbitUrl) {
  const connection = await amqp.connect(rabbitUrl);
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  console.log(`[RabbitMQ] En écoute sur la queue: ${QUEUE_NAME}`);

  channel.consume(QUEUE_NAME, async (msg) => {
    if (!msg) return;

    try {
      const event = JSON.parse(msg.content.toString());
      console.log('[RabbitMQ] Événement reçu:', event);

      await Notification.create({
        type: event.eventType,
        message: event.message,
        userId: event.userId,
        bookId: event.bookId,
        source: 'ASYNC'
      });

      channel.ack(msg);
    } catch (err) {
      console.error('[RabbitMQ] Erreur traitement:', err.message);
      channel.nack(msg, false, false);
    }
  });
}

module.exports = { startConsumer };
