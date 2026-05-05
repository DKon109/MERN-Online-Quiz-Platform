const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 'Validation failed', 400, errors.array());
  }

  const { username, email, password } = req.body;

  try {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return errorResponse(res, 'User with given email or username already exists', 409, 'Conflict');
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashed,
    });

    const token = signToken(user);

    return successResponse(
      res,
      {
        token,
        user: { id: user._id, username: user.username, email: user.email, role: user.role },
      },
      'Registration successful',
      201
    );
  } catch (err) {
    return errorResponse(res, 'Failed to register user', 500, err.message);
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 'Validation failed', 400, errors.array());
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401, 'Unauthorized');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials', 401, 'Unauthorized');
    }

    const token = signToken(user);

    return successResponse(
      res,
      {
        token,
        user: { id: user._id, username: user.username, email: user.email, role: user.role },
      },
      'Login successful'
    );
  } catch (err) {
    return errorResponse(res, 'Failed to login', 500, err.message);
  }
};

const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return errorResponse(res, 'User not found', 404, 'NotFound');
    }
    return successResponse(res, { user }, 'User fetched');
  } catch (err) {
    return errorResponse(res, 'Failed to fetch user', 500, err.message);
  }
};

module.exports = { register, login, me };
