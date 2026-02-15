'use client';

import { useState } from 'react';
import { Task } from '../types';
import { taskAPI } from '../utils/api';

interface TaskCardProps {
  task: Task;
  onDelete: () => void;
  onUpdate: () => void;
}

export default function TaskCard({ task, onDelete, onUpdate }: TaskCardProps) {
  const [loading, setLoading] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState(task.status);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      setLoading(true);
      await taskAPI.deleteTask(task._id);
      onDelete();
    } catch (err: any) {
      alert(err.message || 'Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      setLoading(true);
      
      // Optimistic update - change UI immediately
      const newStatus = optimisticStatus === 'pending' ? 'completed' : 'pending';
      setOptimisticStatus(newStatus);
      
      // Then update server
      await taskAPI.updateTask(task._id, { status: newStatus });
      onUpdate();
    } catch (err: any) {
      // Revert on error
      setOptimisticStatus(task.status);
      alert(err.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOverdue = () => {
    return new Date(task.dueDate) < new Date() && optimisticStatus === 'pending';
  };

  return (
    <div
      className={`bg-white p-4 rounded-lg shadow-md border-l-4 ${
        optimisticStatus === 'completed'
          ? 'border-green-500'
          : isOverdue()
          ? 'border-red-500'
          : 'border-blue-500'
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <h3 className={`text-lg font-semibold ${optimisticStatus === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
          {task.title}
        </h3>
        <span
          className={`px-2 py-1 text-xs rounded ${
            optimisticStatus === 'completed'
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {optimisticStatus}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-3">{task.description}</p>

      {/* Due Date */}
      <div className="text-sm mb-4">
        <span className={`${isOverdue() ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
          Due: {formatDate(task.dueDate)}
          {isOverdue() && ' (Overdue!)'}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleToggleStatus}
          disabled={loading}
          className={`flex-1 py-2 px-3 rounded text-sm ${
            optimisticStatus === 'completed'
              ? 'bg-yellow-500 hover:bg-yellow-600'
              : 'bg-green-500 hover:bg-green-600'
          } text-white disabled:bg-gray-400 disabled:cursor-not-allowed`}
        >
          {loading ? 'Updating...' : optimisticStatus === 'completed' ? 'Mark Pending' : 'Mark Complete'}
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? '...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}