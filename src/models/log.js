const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  message: {
    type: String,
    required: [true, 'Log message is required'],
    trim: true,
  },
  level: {
    type: String,
    enum: {
      values: ['INFO', 'WARN', 'ERROR'],
      message: 'Level must be INFO, WARN, or ERROR',
    },
    required: [true, 'Log level is required'],
  },
  count: {
    type: Number,
    default: 1,
  },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
  },
}, { timestamps: true });   // gives us createdAt + updatedAt

module.exports = mongoose.model('Log', logSchema);