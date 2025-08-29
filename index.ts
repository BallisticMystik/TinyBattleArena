import app from './src/server';

const port = parseInt(process.env.PORT || '3000');

console.log(`🚀 Starting TinyBattleArenaPro server on port ${port}`);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

export default {
  port,
  fetch: app.fetch,
};