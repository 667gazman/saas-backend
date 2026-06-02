import app from './app';
import { prisma } from './prisma/client';
import { initSentry } from './utils/sentry';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Test DB connection
    initSentry(); // Initialize Sentry before connecting to DB
    await prisma.$connect();
    console.log('✅ Database connected');

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 API: http://localhost:${PORT}/api`);
    });

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, closing server...');
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('❌ Server start error:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();