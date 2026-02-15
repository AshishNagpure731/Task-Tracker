import request from 'supertest';
import express from 'express';
import authRoutes from '../../routes/authRoutes';
import taskRoutes from '../../routes/taskRoutes';
import { connectRedis } from '../mocks/redis';

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

describe('Task API Integration Tests', () => {
  let token: string;
  let userId: string;

  beforeAll(async () => {
    await connectRedis();
  });

  beforeEach(async () => {
    // Create user and get token
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

    token = response.body.data.token;
    userId = response.body.data.user._id;
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Task',
          description: 'Test description',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Task');
      expect(response.body.data.status).toBe('pending');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({
          title: 'Test Task',
          description: 'Test description',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        });

      expect(response.status).toBe(401);
    });

    it('should fail with invalid data', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'T', // Too short
          description: 'Test',
          dueDate: new Date(Date.now() - 86400000).toISOString(), // Past date
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Create some tasks
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Task 1',
          description: 'Description 1',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        });

      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Task 2',
          description: 'Description 2',
          dueDate: new Date(Date.now() + 172800000).toISOString(),
        });
    });

    it('should return all user tasks', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
    });

    it('should cache tasks (second request)', async () => {
      // First request (cache miss)
      const response1 = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(response1.body.source).toBe('database');

      // Second request (cache hit)
      const response2 = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(response2.body.source).toBe('cache');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    let taskId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Task to Update',
          description: 'Original description',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        });

      taskId = response.body.data._id;
    });

    it('should update task', async () => {
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          status: 'completed',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('completed');
    });

    it('should fail to update other user task', async () => {
      // Create another user
      const otherUserResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Other User',
          email: 'other@example.com',
          password: 'password123',
        });

      const otherToken = otherUserResponse.body.data.token;

      // Try to update first user's task
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          status: 'completed',
        });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    let taskId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Task to Delete',
          description: 'Will be deleted',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        });

      taskId = response.body.data._id;
    });

    it('should delete task', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should fail to delete other user task', async () => {
      // Create another user
      const otherUserResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Other User',
          email: 'other@example.com',
          password: 'password123',
        });

      const otherToken = otherUserResponse.body.data.token;

      // Try to delete first user's task
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(response.status).toBe(404);
    });
  });
});