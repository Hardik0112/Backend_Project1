require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`🚀 StudyStack Express server is running on http://localhost:${PORT}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EACCES' || error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is unavailable (${error.code}). Trying port ${Number(PORT) + 1}...`);
        const fallbackPort = Number(PORT) + 1;
        app.listen(fallbackPort, () => {
          console.log(`🚀 StudyStack Express server is running on http://localhost:${fallbackPort}`);
        });
      } else {
        console.error('Server error:', error.message);
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
