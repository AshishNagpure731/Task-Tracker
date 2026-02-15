import mongoose, { Schema, Document } from 'mongoose';

// TypeScript interface for Task document
export interface ITask extends Document {
  title: string;
  description: string;
  status: 'pending' | 'completed';
  dueDate: Date;
  owner: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed'],
        message: 'Status must be either pending or completed',
      },
      default: 'pending',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      validate: {
        validator: function (value: Date) {
          // Due date must be in the future
          return value > new Date();
        },
        message: 'Due date must be in the future',
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User', // Reference to User model
      required: [true, 'Owner is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for faster queries
taskSchema.index({ owner: 1, status: 1 });
taskSchema.index({ owner: 1, createdAt: -1 });

// Create and export model
const Task = mongoose.model<ITask>('Task', taskSchema);

export default Task;