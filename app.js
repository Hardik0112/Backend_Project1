const express = require('express');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP Request Logger
app.use(logger);

// Welcome Root Route
app.get('/', (req, res) => {
  res.send('Welcome to the StudyStack API');
});

// API Routes
app.use('/', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

module.exports = app;
