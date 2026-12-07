export const CATEGORIES = ['Work', 'Personal', 'Shopping', 'Health', 'Other'];

export interface Todo {
  id: string;
  title: string;
  category: string;
  dueDate: string; // YYYY-MM-DD, empty string if none
  completed: boolean;
  createdAt: number; // ms timestamp
  completedAt: number | null; // ms timestamp, set when marked done
}
