const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Application name is required'],
    unique: true,
    trim: true,
    validate: {
      validator: (v) => !/\s/.test(v),   // no whitespace allowed
      message: 'Application name must not contain whitespace',
    },
  },
  developer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Developer',
    required: true,
  },
}, { timestamps: true });   

module.exports = mongoose.model('Application', applicationSchema);