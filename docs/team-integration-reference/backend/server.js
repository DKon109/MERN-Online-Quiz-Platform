require('dotenv').config();

const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');
const API_ROUTES = require('./constants/apiRoutes');
const authRoutes = require('./routes/auth.routes');
const quizRoutes = require('./routes/quiz.routes');
const adminRoutes = require('./routes/admin.routes');
const healthRoutes = require('./routes/healthRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const historyRoutes = require('./routes/historyRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));
// Express 5 exposes req.query as a getter-only property.
// Some legacy sanitizers (e.g. express-mongo-sanitize) assign to req.query.
// Make req.query writable by shadowing it with a plain object copy.
app.use((req, res, next) => {
  try {
    Object.defineProperty(req, 'query', {
      value: { ...(req.query || {}) },
      writable: true,
      configurable: true,
      enumerable: true
    });
  } catch (error) {
    // If it can't be redefined directly, try deleting then redefining.
    try {
      // eslint-disable-next-line no-param-reassign
      delete req.query;
      Object.defineProperty(req, 'query', {
        value: { ...(req.query || {}) },
        writable: true,
        configurable: true,
        enumerable: true
      });
    } catch {
      // Fall back to leaving req.query unchanged.
    }
  }

  next();
});
app.use(mongoSanitize());
app.use(morgan('dev'));

app.use(API_ROUTES.HEALTH, healthRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/admin', adminRoutes);
app.use(API_ROUTES.LEADERBOARD, leaderboardRoutes);
app.use(API_ROUTES.HISTORY, historyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
