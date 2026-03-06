import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useApp } from '../AppContext';

interface ScheduledTask {
  id: string;
  productId: string;
  scheduledTime: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
}

interface TaskSchedulerProps {
  onTaskComplete: (taskId: string, success: boolean) => void;
}

export const useTaskScheduler = ({ onTaskComplete }: TaskSchedulerProps) => {
  const { selectedProduct, addToCart } = useApp();
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // 检查任务是否应该执行
  const checkAndExecuteTasks = () => {
    const now = new Date();
    const tasksToRun = scheduledTasks.filter(task => {
      const taskTime = new Date(task.scheduledTime);
      return task.status === 'pending' && taskTime <= now;
    });

    tasksToRun.forEach(task => {
      executeTask(task);
    });
  };

  // 执行单个任务
  const executeTask = async (task: ScheduledTask) => {
    setIsRunning(true);
    setScheduledTasks(prev => 
      prev.map(t => 
        t.id === task.id ? { ...t, status: 'running' } : t
      )
    );

    try {
      // 模拟加入购物车操作
      await addToCart({
        id: task.productId,
        name: selectedProduct?.name || '未知商品',
        price: selectedProduct?.price || 0,
        description: selectedProduct?.description || '',
        category: selectedProduct?.category || '',
        stock_status: 'limited'
      });

      setScheduledTasks(prev => 
        prev.map(t => 
          t.id === task.id ? { ...t, status: 'completed' } : t
        )
      );
      onTaskComplete(task.id, true);
    } catch (error) {
      const newRetryCount = task.retryCount + 1;
      
      if (newRetryCount >= task.maxRetries) {
        setScheduledTasks(prev => 
          prev.map(t => 
            t.id === task.id ? { ...t, status: 'failed', retryCount: newRetryCount } : t
          )
        );
        onTaskComplete(task.id, false);
      } else {
        setScheduledTasks(prev => 
          prev.map(t => 
            t.id === task.id ? { ...t, retryCount: newRetryCount } : t
          )
        );
        
        // 设置重试间隔（指数退避）
        const retryDelay = Math.min(1000 * Math.pow(2, newRetryCount), 30000);
        setTimeout(() => executeTask({ ...task, retryCount: newRetryCount }), retryDelay);
      }
    } finally {
      setIsRunning(false);
    }
  };

  // 创建新任务
  const createScheduledTask = (productId: string, scheduledTime: Date) => {
    const newTask: ScheduledTask = {
      id: Date.now().toString(),
      productId,
      scheduledTime,
      status: 'pending',
      retryCount: 0,
      maxRetries: 10
    };

    setScheduledTasks(prev => [...prev, newTask]);
    return newTask;
  };

  // 取消任务
  const cancelTask = (taskId: string) => {
    setScheduledTasks(prev => prev.filter(task => task.id !== taskId));
  };

  // 获取待执行任务
  const getPendingTasks = () => {
    return scheduledTasks.filter(task => task.status === 'pending');
  };

  // 获取运行中任务
  const getRunningTasks = () => {
    return scheduledTasks.filter(task => task.status === 'running');
  };

  // 应用状态变化时检查任务
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        checkAndExecuteTasks();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [scheduledTasks]);

  // 定期检查任务（每分钟）
  useEffect(() => {
    const interval = setInterval(checkAndExecuteTasks, 60000);
    return () => clearInterval(interval);
  }, [scheduledTasks]);

  return {
    scheduledTasks,
    isRunning,
    createScheduledTask,
    cancelTask,
    getPendingTasks,
    getRunningTasks,
    executeTask
  };
};