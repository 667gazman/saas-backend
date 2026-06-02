import 'dotenv/config';

// Ensure required env vars for tests (parsed by src/env.ts before tests run)
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-which-is-at-least-32-characters!!';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5433/saasdb_test';
