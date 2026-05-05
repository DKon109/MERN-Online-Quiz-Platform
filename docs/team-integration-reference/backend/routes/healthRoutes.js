const express = require('express');
const mongoose = require('mongoose');
const { successResponse } = require('../utils/apiResponse');

const router = express.Router();

router.get('/', (req, res) => {
  const mongoStatus = mongoose.connection.readyState;
  const statusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  return successResponse(
    res,
    {
      server: 'running',
      database: statusMap[mongoStatus] || 'unknown',
      timestamp: new Date().toISOString()
    },
    'Health check passed'
  );
});

module.exports = router;
