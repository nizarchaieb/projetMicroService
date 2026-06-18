const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: { type: String, required: true },
  message: { type: String, required: true },
  userId: { type: String },
  bookId: { type: Number },
  source: { type: String, enum: ['SYNC', 'ASYNC'], default: 'ASYNC' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
