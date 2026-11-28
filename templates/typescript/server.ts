import app from './src/app.js';
import { config } from './src/config/env.js';

const PORT = config.PORT;

const server = app.listen(PORT, () => {
  console.log(`Server Server running on port ${PORT} in ${config.NODE_ENV} mode`);
});

const shutdown = (signal: string) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after 10s');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));