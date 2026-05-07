import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { env } from './env';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  // Augmenter les timeouts
  datasources: {
    db: {
      url: env.DATABASE_URL,
    },
  },
});

const startServer = async (): Promise<void> => {
  try {
    // Test connexion DB avec timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DB timeout')), 10000)
    );

    await Promise.race([
      prisma.$connect(),
      timeoutPromise,
    ]);
    
    console.log('✅ Database connected');

    // Démarrer serveur
    app.listen(env.PORT, () => {
      console.log(`✅ Server running on port ${env.PORT}`);
      console.log(`📍 Environment: ${env.NODE_ENV}`);
      console.log(`🌐 API: http://localhost:${env.PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n📤 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();