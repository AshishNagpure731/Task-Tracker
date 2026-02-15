// User type
export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

// Task type
export interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  dueDate: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

// Auth response
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

// Tasks response
export interface TasksResponse {
  success: boolean;
  source?: string;
  count: number;
  data: Task[];
}