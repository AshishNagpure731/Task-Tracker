import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Task from '../models/task'
import { getCache, setCache, deleteCache } from '../utils/cachehelper';


export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
      return;
    }
    const { status, dueDate } = req.query;

    const filter: any = { owner: userId };

    if (status && (status === 'pending' || status === 'completed')) {
      filter.status = status;
    }

        if (dueDate) {
      const targetDate = new Date(dueDate as string);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      
      filter.dueDate = {
        $gte: targetDate,
        $lt: nextDay
      };
    }
    // Create cache key for this user
    const cacheKey = `tasks:${userId}:${status || 'all'}:${dueDate || 'all'}`;

    // Try to get from cache first
    const cachedTasks = await getCache(cacheKey);

    if (cachedTasks) {
      console.log('✅ Cache HIT - Returning tasks from Redis');
      res.status(200).json({
        success: true,
        source: 'cache',
        count: cachedTasks.length,
        data: cachedTasks,
      });
      return;
    }

    // Cache MISS - Query from MongoDB
    console.log('❌ Cache MISS - Fetching tasks from MongoDB');
    // const tasks = await Task.find({ owner: userId }).sort({ createdAt: -1 });
    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    // Store in cache (expire in 1 hour)
    await setCache(cacheKey, tasks, 3600);

    res.status(200).json({
      success: true,
      source: 'database',
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks',
    });
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, owner: userId });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('Get task by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task',
    });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check for validation errors
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log()
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    const userId = req.user?._id;
    const { title, description, status, dueDate } = req.body;

    // Create task
    const task = await Task.create({
      title,
      description,
      status: status || 'pending',
      dueDate,
      owner: userId,
    });

    // Invalidate cache for this user
    const cacheKey = `tasks:${userId}`;
    await deleteCache(cacheKey);
    console.log('🗑️ Cache invalidated for user:', userId);
    
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating task',
    });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    const userId = req.user?._id;
    const { id } = req.params;
    const { title, description, status, dueDate } = req.body;

    // Find and update task (only if owned by this user)
    const task = await Task.findOneAndUpdate(
      { _id: id, owner: userId },
      { title, description, status, dueDate },
      { new: true, runValidators: true } // Return updated doc, run validators
    );

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission',
      });
      return;
    }

    // Invalidate cache
    const cacheKey = `tasks:${userId}`;
    await deleteCache(cacheKey);
    console.log('🗑️ Cache invalidated for user:', userId);

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating task',
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    // Find and delete task (only if owned by this user)
    const task = await Task.findOneAndDelete({ _id: id, owner: userId });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission',
      });
      return;
    }

    // Invalidate cache
    const cacheKey = `tasks:${userId}`;
    await deleteCache(cacheKey);
    console.log('🗑️ Cache invalidated for user:', userId);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { _id: task._id },
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting task',
    });
  }
};