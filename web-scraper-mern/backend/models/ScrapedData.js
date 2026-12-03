
const mongoose = require('mongoose');

const scrapedDataSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  url: {
    type: String,
    required: true
  },

  pageTitle: {
    type: String,
    default: 'Untitled'
  },

  headings: [{
    type: String
  }],

  links: [{
    text: String,
    url: String
  }],

  scrapedDate: {
    type: Date,
    default: Date.now
  }

}, {
  timestamps: true,
  collection: 'scraped_data'
});

module.exports = mongoose.model(
  'ScrapedData',
  scrapedDataSchema
);
