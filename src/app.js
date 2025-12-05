const express = require('express');
const app = express();

app.use(express.json());

// routes
const userRoutes = require('./routes/user.routes');
const videoRoutes = require('./routes/video.routes');

app.use('/api/users', userRoutes);
app.use('/api/videos', videoRoutes);

// health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// error handler
const errorHandler = require('./middleware/error.middleware');
app.use(errorHandler);

module.exports = app;
