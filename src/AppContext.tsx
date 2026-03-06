import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTaskScheduler } from './services/TaskScheduler';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock_status: string;
}

interface CartItem {
  id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  addedAt: string;
}

interface ScheduledTask {
  id: string;
  product_id: string;
  name: string;
  scheduledTime: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
}

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  selectedProduct: Product | null;
  scheduledTasks: ScheduledTask[];
  addToCart: (product: Product) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  selectProduct: (product: Product) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  createScheduledTask: (productId: string, scheduledTime: Date, name: string) => ScheduledTask;
  getPendingTasks: () => ScheduledTask[];
  getRunningTasks: () => ScheduledTask[];
  cancelTask: (taskId: string) => void;
  onTaskComplete: (taskId: string, success: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: '高達 RX-78-2 1/100 MG 標準版',
    price: 328,
    description: '經典高達 RX-78-2 1/100 MG 標準版模型',
    category: '高達',
    stock_status: 'limited'
  },
  {
    id: '2',
    name: '幪面超人 1 記念版手辦',
    price: 450,
    description: '幪面超人 1 記念版手辦',
    category: '幪面超人',
    stock_status: 'limited'
  },
  {
    id: '3',
    name: '龍珠 Z 龍珠手辦',
    price: 280,
    description: '龍珠 Z 龍珠手辦',
    category: '龍珠',
    stock_status: 'in_stock'
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([]);
  const taskScheduler = useTaskScheduler({
    onTaskComplete: (taskId, success) => {
      setScheduledTasks(prev => 
        prev.map(task => 
          task.id === taskId ? { ...task, status: success ? 'completed' : 'failed' } : task
        )
      );
    }
  });

  useEffect(() => {
    loadCart();
    loadScheduledTasks();
  }, []);

  const loadCart = async () => {
    try {
      const storedCart = await AsyncStorage.getItem('premium_bandai_cart');
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error('加載購物車失敗:', error);
    }
  };

  const loadScheduledTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('premium_bandai_tasks');
      if (storedTasks) {
        const tasks = JSON.parse(storedTasks);
        setScheduledTasks(tasks.map((task: any) => ({
          ...task,
          scheduledTime: new Date(task.scheduledTime)
        })));
      }
    } catch (error) {
      console.error('加載任務失敗:', error);
    }
  };

  const addToCart = async (product: Product) => {
    const cartItem: CartItem = {
      id: Date.now().toString(),
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      addedAt: new Date().toISOString()
    };

    const newCart = [...cart, cartItem];
    setCart(newCart);
    
    try {
      await AsyncStorage.setItem('premium_bandai_cart', JSON.stringify(newCart));
    } catch (error) {
      console.error('保存購物車失敗:', error);
    }
  };

  const removeFromCart = async (itemId: string) => {
    const newCart = cart.filter(item => item.id !== itemId);
    setCart(newCart);
    
    try {
      await AsyncStorage.setItem('premium_bandai_cart', JSON.stringify(newCart));
    } catch (error) {
      console.error('刪除購物車項目失敗:', error);
    }
  };

  const clearCart = async () => {
    setCart([]);
    try {
      await AsyncStorage.removeItem('premium_bandai_cart');
    } catch (error) {
      console.error('清空購物車失敗:', error);
    }
  };

  const selectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const createScheduledTask = (productId: string, scheduledTime: Date, name: string) => {
    const task: ScheduledTask = {
      id: Date.now().toString(),
      product_id: productId,
      name,
      scheduledTime,
      status: 'pending',
      retryCount: 0,
      maxRetries: 10
    };

    const newTasks = [...scheduledTasks, task];
    setScheduledTasks(newTasks);
    
    try {
      AsyncStorage.setItem('premium_bandai_tasks', JSON.stringify(newTasks));
    } catch (error) {
      console.error('保存任務失敗:', error);
    }

    return task;
  };

  const cancelTask = (taskId: string) => {
    const newTasks = scheduledTasks.filter(task => task.id !== taskId);
    setScheduledTasks(newTasks);
    
    try {
      AsyncStorage.setItem('premium_bandai_tasks', JSON.stringify(newTasks));
    } catch (error) {
      console.error('刪除任務失敗:', error);
    }
  };

  const getPendingTasks = () => {
    return scheduledTasks.filter(task => task.status === 'pending');
  };

  const getRunningTasks = () => {
    return scheduledTasks.filter(task => task.status === 'running');
  };

  const getTotalItems = () => cart.length;

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price, 0);
  };

  const value: AppContextType = {
    products,
    cart,
    selectedProduct,
    scheduledTasks,
    addToCart,
    removeFromCart,
    clearCart,
    selectProduct,
    getTotalItems,
    getTotalPrice,
    createScheduledTask,
    getPendingTasks,
    getRunningTasks,
    cancelTask,
    onTaskComplete: taskScheduler.onTaskComplete
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};