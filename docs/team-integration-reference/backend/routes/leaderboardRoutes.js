const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');
const { getLeaderboard } = require('../controllers/quiz.controller');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(getLeaderboard));

module.exports = router;
