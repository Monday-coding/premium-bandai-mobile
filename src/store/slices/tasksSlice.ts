import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '../../types';

interface TasksState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  executing: string | null;
}

const initialState: TasksState = {
  tasks: [],
  loading: false,
  error: null,
  executing: null,
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
      state.loading = false;
      state.error = null;
    },
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.unshift(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateTask: (state, action: PayloadAction<{ id: string; updates: Partial<Task> }>) => {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...action.payload.updates };
      }
      state.loading = false;
      state.error = null;
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      state.loading = false;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setExecuting: (state, action: PayloadAction<string | null>) => {
      state.executing = action.payload;
    },
  },
});

export const {
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  setLoading,
  setError,
  setExecuting,
} = tasksSlice.actions;

// Async actions
export const fetchTasks = () => async (dispatch: any) => {
  dispatch(setLoading(true));
  try {
    const response = await apiService.getTasks();
    dispatch(setTasks(response));
  } catch (error) {
    dispatch(setError(error.message || '獲取任務失敗'));
  }
};

export const createNewTask = (task: Omit<Task, 'id' | 'status' | 'created_at' | 'completed_at' | 'error_message' | 'result'>) => async (dispatch: any) => {
  dispatch(setLoading(true));
  try {
    const response = await apiService.createTask(task);
    dispatch(addTask(response));
  } catch (error) {
    dispatch(setError(error.message || '創建任務失敗'));
  }
};

export const executeTask = (taskId: string) => async (dispatch: any) => {
  dispatch(setExecuting(taskId));
  try {
    const response = await apiService.executeTask(taskId);
    dispatch(setExecuting(null));
    // Refresh tasks to get updated status
    dispatch(fetchTasks());
    return response;
  } catch (error) {
    dispatch(setError(error.message || '執行任務失敗'));
    dispatch(setExecuting(null));
    throw error;
  }
};

export const deleteTaskAction = (taskId: string) => async (dispatch: any) => {
  dispatch(setLoading(true));
  try {
    await apiService.deleteTask(taskId);
    dispatch(deleteTask(taskId));
  } catch (error) {
    dispatch(setError(error.message || '刪除任務失敗'));
  }
};

export default tasksSlice.reducer;