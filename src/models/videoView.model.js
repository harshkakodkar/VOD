const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const VideoViewSchema = new Schema({
  videoId: { type: Schema.Types.ObjectId, ref: 'Video', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  watchedAt: { type: Date, default: Date.now },
  watchDuration: Number, // seconds
  ip: String,
  device: String
}, { timestamps: true });

module.exports = mongoose.model('VideoView', VideoViewSchema);
