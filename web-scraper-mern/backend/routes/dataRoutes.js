
const express = require('express');
const mongoose = require('mongoose');

const ScrapedData = require('../models/ScrapedData');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET ALL SCRAPED RECORDS
router.get('/', authMiddleware, async (req, res) => {
  try {
    const records = await ScrapedData.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json(records);

  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve records'
    });
  }
});

// GET SINGLE SCRAPED RECORD
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid record ID'
      });
    }

    const record = await ScrapedData.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!record) {
      return res.status(404).json({
        message: 'Record not found'
      });
    }

    res.json(record);

  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve record'
    });
  }
});

// DELETE SCRAPED RECORD
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid record ID'
      });
    }

    const record = await ScrapedData.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!record) {
      return res.status(404).json({
        message: 'Record not found'
      });
    }

    res.json({
      message: 'Record deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Unable to delete record'
    });
  }
});

module.exports = router;
