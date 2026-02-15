import Task from '../../models/task'
import User from '../../models/User';

describe('Task Model', () => {
  let userId: string;

  beforeEach(async () => {
    // Create a user for task ownership
    const user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    userId = user._id.toString();
  });

  describe('Validation', () => {
    it('should create task with valid data', async () => {
      const task = await Task.create({
        title: 'Test Task',
        description: 'Test description',
        dueDate: new Date(Date.now() + 86400000), // Tomorrow
        owner: userId,
      });

      expect(task.title).toBe('Test Task');
      expect(task.status).toBe('pending'); // Default
    });

    it('should fail without required fields', async () => {
      const task = new Task({});

      let error;
      try {
        await task.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });

    it('should fail with past due date', async () => {
      const task = new Task({
        title: 'Test Task',
        description: 'Test description',
        dueDate: new Date(Date.now() - 86400000), // Yesterday
        owner: userId,
      });

      let error;
      try {
        await task.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    //   expect(error.errors.dueDate).toBeDefined();
    });

    it('should fail with invalid status', async () => {
      const task = new Task({
        title: 'Test Task',
        description: 'Test description',
        status: 'invalid', // Not in enum
        dueDate: new Date(Date.now() + 86400000),
        owner: userId,
      });

      let error;
      try {
        await task.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });
  });

  describe('Default Values', () => {
    it('should set status to pending by default', async () => {
      const task = await Task.create({
        title: 'Test Task',
        description: 'Test description',
        dueDate: new Date(Date.now() + 86400000),
        owner: userId,
      });

      expect(task.status).toBe('pending');
    });
  });
});