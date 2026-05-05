const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');
const { getMyAttempts } = require('../controllers/quiz.controller');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(getMyAttempts));

module.exports = router;
