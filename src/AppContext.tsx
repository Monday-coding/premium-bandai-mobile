import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAccountManager } from './services/AccountManager';
import { useTaskScheduler } from './services/TaskScheduler';
import { useNotificationService } from './services/NotificationService';
import { usePerformanceMonitor } from './services/PerformanceMonitor';
import { useCacheOptimizer } from './services/CacheOptimizer';
import { useThemeManager } from './services/ThemeManager';
import { useUserAgentManager } from './services/UserAgentManager';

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
  accountId: string;
}

interface ScheduledTask {
  id: string;
  product_id: string;
  name: string;
  scheduledTime: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
  accountId: string;
}

interface Account {
  id: string;
  username: string;
  password: string;
  isLoggedIn: boolean;
  lastLogin: string | null;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
  timestamp: Date;
}

interface PerformanceMetrics {
  appLoadTime: number;
  webViewLoadTime: number;
  taskExecutionTime: number;
  memoryUsage: number;
  cpuUsage: number;
  networkRequests: number;
  cacheHitRate: number;
}

interface PerformanceData {
  timestamp: Date;
  metrics: PerformanceMetrics;
}

interface CacheItem {
  key: string;
  value: any;
  timestamp: Date;
  ttl: number;
}

interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
}

interface UserAgent {
  id: string;
  userAgent: string;
  description: string;
  isDefault: boolean;
}

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  accounts: Account[];
  currentAccount: Account | null;
  selectedProduct: Product | null;
  scheduledTasks: ScheduledTask[];
  notifications: Notification[];
  performanceData: PerformanceData[];
  cacheStats: any;
  currentTheme: Theme | null;
  themes: Theme[];
  userAgents: UserAgent[];
  currentAgent: string;
  addToCart: (product: Product, accountId: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  selectProduct: (product: Product) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  createScheduledTask: (productId: string, scheduledTime: Date, name: string, accountId: string) => ScheduledTask;
  getPendingTasks: () => ScheduledTask[];
  getRunningTasks: () => ScheduledTask[];
  cancelTask: (taskId: string) => void;
  onTaskComplete: (taskId: string, success: boolean) => void;
  addAccount: (username: string, password: string) => Promise<Account>;
  loginAccount: (accountId: string) => Promise<void>;
  logoutAccount: (accountId: string) => Promise<void>;
  deleteAccount: (accountId: string) => Promise<void>;
  getCurrentAccount: () => Account | null;
  getAllAccounts: () => Account[];
  accountExists: (username: string) => boolean;
  showNotification: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  getNotifications: () => Notification[];
  clearNotifications: () => void;
  getUnreadCount: () => number;
  recordAppLoadTime: (loadTime: number) => void;
  getPerformanceReport: () => any;
  clearPerformanceData: () => void;
  setCacheItem: (key: string, value: any, ttl: number) => void;
  getCacheItem: (key: string) => any;
  clearAllCache: () => void;
  getCacheStats: () => any;
  switchTheme: (themeName: string) => void;
  addCustomTheme: (theme: Theme) => void;
  deleteTheme: (themeName: string) => void;
  getCurrentTheme: () => Theme | null;
  getAllThemes: () => Theme[];
  switchUserAgent: (userAgent: string) => void;
  addCustomUserAgent: (userAgent: string, description: string) => void;
  getCurrentUserAgent: () => string;
  getAllUserAgents: () => UserAgent[];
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [cacheStats, setCacheStats] = useState<any>({});
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [userAgents, setUserAgents] = useState<UserAgent[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string>('');
  
  const accountManager = useAccountManager({
    onAccountLogin: () => {},
    onAccountLogout: () => {}
  });
  
  const taskScheduler = useTaskScheduler({
    onTaskComplete: (taskId, success) => {
      setScheduledTasks(prev => 
        prev.map(task => 
          task.id === taskId ? { ...task, status: success ? 'completed' : 'failed' } : task
        )
      );
    }
  });
  
  const notificationService = useNotificationService({
    onNotification: (notification) => {
      setNotifications(prev => [...prev, notification]);
    }
  });
  
  const performanceMonitor = usePerformanceMonitor({
    onPerformanceUpdate: (data) => {
      setPerformanceData(prev => [...prev, data]);
    }
  });
  
  const cacheOptimizer = useCacheOptimizer({
    onCacheUpdate: (size) => {
      setCacheStats(cacheOptimizer.getCacheStats());
    }
  });
  
  const themeManager = useThemeManager({
    onThemeChange: (theme) => {
      setCurrentTheme(theme);
    }
  });
  
  const userAgentManager = useUserAgentManager({
    onUserAgentChange: (userAgent) => {
      setCurrentAgent(userAgent);
    }
  });

  useEffect(() => {
    loadCart();
    loadScheduledTasks();
    loadNotifications();
    loadPerformanceData();
    loadCache();
    loadThemes();
    loadUserAgents();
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

  const loadNotifications = async () => {
    try {
      const storedNotifications = await AsyncStorage.getItem('premium_bandai_notifications');
      if (storedNotifications) {
        const notificationsData = JSON.parse(storedNotifications);
        setNotifications(notificationsData.map((notif: any) => ({
          ...notif,
          timestamp: new Date(notif.timestamp)
        })));
      }
    } catch (error) {
      console.error('加載通知失敗:', error);
    }
  };

  const loadPerformanceData = async () => {
    try {
      const storedData = await AsyncStorage.getItem('premium_bandai_performance');
      if (storedData) {
        const data = JSON.parse(storedData);
        setPerformanceData(data.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      }
    } catch (error) {
      console.error('加載性能數據失敗:', error);
    }
  };

  const loadCache = async () => {
    try {
      const storedCache = await AsyncStorage.getItem('premium_bandai_cache');
      if (storedCache) {
        const cacheData = JSON.parse(storedCache);
        setCacheStats(performanceMonitor.getCacheStats());
      }
    } catch (error) {
      console.error('加載緩存失敗:', error);
    }
  };

  const loadThemes = async () => {
    try {
      const storedThemes = await AsyncStorage.getItem('premium_bandai_themes');
      if (storedThemes) {
        const themesData = JSON.parse(storedThemes);
        setThemes(themesData);
        setCurrentTheme(themesData[0] || null);
      }
    } catch (error) {
      console.error('加載主題失敗:', error);
    }
  };

  const loadUserAgents = async () => {
    try {
      const storedAgents = await AsyncStorage.getItem('premium_bandai_useragents');
      if (storedAgents) {
        const agentsData = JSON.parse(storedAgents);
        setUserAgents(agentsData);
        const defaultAgent = agentsData.find((agent: any) => agent.isDefault);
        if (defaultAgent) {
          setCurrentAgent(defaultAgent.userAgent);
        }
      }
    } catch (error) {
      console.error('加載 User Agent 失敗:', error);
    }
  };

  const addToCart = async (product: Product, accountId: string) => {
    const cartItem: CartItem = {
      id: Date.now().toString(),
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      addedAt: new Date().toISOString(),
      accountId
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

  const createScheduledTask = (productId: string, scheduledTime: Date, name: string, accountId: string) => {
    const task: ScheduledTask = {
      id: Date.now().toString(),
      product_id: productId,
      name,
      scheduledTime,
      status: 'pending',
      retryCount: 0,
      maxRetries: 10,
      accountId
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

  const showNotification = (title: string, message: string, type: 'success' | 'error' | 'info') => {
    notificationService.showNotification(title, message, type);
  };

  const getNotifications = () => {
    return notifications;
  };

  const clearNotifications = () => {
    notificationService.clearAllNotifications();
    setNotifications([]);
  };

  const getUnreadCount = () => {
    return notifications.length;
  };

  const recordAppLoadTime = (loadTime: number) => {
    performanceMonitor.recordAppLoadTime(loadTime);
  };

  const getPerformanceReport = () => {
    return performanceMonitor.getPerformanceReport();
  };

  const clearPerformanceData = () => {
    performanceMonitor.clearPerformanceData();
  };

  const setCacheItem = (key: string, value: any, ttl: number) => {
    cacheOptimizer.setCacheItem(key, value, ttl);
  };

  const getCacheItem = (key: string) => {
    return cacheOptimizer.getCacheItem(key);
  };

  const clearAllCache = () => {
    cacheOptimizer.clearAllCache();
  };

  const getCacheStats = () => {
    return cacheOptimizer.getCacheStats();
  };

  const switchTheme = (themeName: string) => {
    themeManager.switchTheme(themeName);
  };

  const addCustomTheme = (theme: Theme) => {
    themeManager.addCustomTheme(theme);
  };

  const deleteTheme = (themeName: string) => {
    themeManager.deleteTheme(themeName);
  };

  const getCurrentTheme = () => {
    return themeManager.getCurrentTheme();
  };

  const getAllThemes = () => {
    return themeManager.getAllThemes();
  };

  const switchUserAgent = (userAgent: string) => {
    userAgentManager.switchUserAgent(userAgent);
  };

  const addCustomUserAgent = (userAgent: string, description: string) => {
    userAgentManager.addCustomUserAgent(userAgent, description);
  };

  const getCurrentUserAgent = () => {
    return userAgentManager.getCurrentUserAgent();
  };

  const getAllUserAgents = () => {
    return userAgentManager.getAllUserAgents();
  };

  const value: AppContextType = {
    products,
    cart,
    accounts: accountManager.accounts,
    currentAccount: accountManager.currentAccount ? accountManager.getCurrentAccount() : null,
    selectedProduct,
    scheduledTasks,
    notifications,
    performanceData,
    cacheStats,
    currentTheme,
    themes,
    userAgents,
    currentAgent,
    addToCart,
    removeFromCart,
    clearCart,
    selectProduct,
    getTotalItems: () => cart.length,
    getTotalPrice: () => {
      return cart.reduce((total, item) => total + item.price, 0);
    },
    createScheduledTask,
    getPendingTasks: () => scheduledTasks.filter(task => task.status === 'pending'),
    getRunningTasks: () => scheduledTasks.filter(task => task.status === 'running'),
    cancelTask,
    onTaskComplete: taskScheduler.onTaskComplete,
    addAccount: accountManager.addAccount,
    loginAccount: accountManager.loginAccount,
    logoutAccount: accountManager.logoutAccount,
    deleteAccount: accountManager.deleteAccount,
    getCurrentAccount: accountManager.getCurrentAccount,
    getAllAccounts: accountManager.getAllAccounts,
    accountExists: accountManager.accountExists,
    showNotification,
    getNotifications,
    clearNotifications,
    getUnreadCount,
    recordAppLoadTime,
    getPerformanceReport,
    clearPerformanceData,
    setCacheItem,
    getCacheItem,
    clearAllCache,
    getCacheStats,
    switchTheme,
    addCustomTheme,
    deleteTheme,
    getCurrentTheme,
    getAllThemes,
    switchUserAgent,
    addCustomUserAgent,
    getCurrentUserAgent,
    getAllUserAgents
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