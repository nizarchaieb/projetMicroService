const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Notification = require('./models/Notification');
const { startConsumer } = require('./messaging/consumer');
const { registerWithEureka } = require('./eureka');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Endpoint SYNC - appelé directement par book-service via Feign (POST)
app.post('/api/notifications/sync', async (req, res) => {
  try {
    const { type, message, userId, bookId } = req.body;
    const notification = await Notification.create({
      type,
      message,
      userId,
      bookId,
      source: 'SYNC'
    });
    console.log('[SYNC/Feign POST] Notification créée:', notification.type);
    res.status(201).json(notification);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint SYNC - vérification utilisateur avant emprunt (Feign GET)
app.get('/api/notifications/user/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const count = await Notification.countDocuments({ userId });
    console.log('[SYNC/Feign GET] Stats utilisateur:', userId, 'count:', count);
    res.json({ userId, count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/notifications/health', (req, res) => {
  res.json({ status: 'UP', service: 'notification-service' });
});

// DELETE single notification by id
app.delete('/api/notifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Notification.findByIdAndDelete(id);
    if (!result) return res.status(404).json({ error: 'Notification not found' });
    console.log('[DELETE] Notification supprimée:', id);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE all notifications
app.delete('/api/notifications', async (req, res) => {
  try {
    const result = await Notification.deleteMany({});
    console.log('[DELETE ALL] Notifications supprimées:', result.deletedCount);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function start() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/notifications';
  const rabbitUrl = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

  await mongoose.connect(mongoUri);
  console.log('[MongoDB] Connecté');

  await startConsumer(rabbitUrl);

  app.listen(PORT, () => {
    console.log(`[Server] notification-service sur le port ${PORT}`);
    registerWithEureka(PORT);
  });
}

start().catch((err) => {
  console.error('Démarrage échoué:', err);
  process.exit(1);
});
