import mongoose from 'mongoose';
import { redisClient } from './mocks/redis';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas before all tests
beforeAll(async () => {
  // Use test database (different from production)
  const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb+srv://ashishnagpure730_db_user:HUHor4mJLrPYJJgk@cluster0.zlwlqpj.mongodb.net/';
  
  if (!mongoUri) {
    throw new Error('MONGODB_TEST_URI or MONGODB_URI not defined');
  }
  
  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Test MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    throw error;
  }
});

// Clear database after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
  
  // Clear Redis mock
  redisClient._clear();
});

// Disconnect after all tests
afterAll(async () => {
  // Drop test database
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  console.log('✅ Test MongoDB Disconnected');
});

// Increase timeout for database operations
jest.setTimeout(60000); // 60 seconds for Atlas