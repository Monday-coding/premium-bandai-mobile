import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, Task } from '../types';

const STORAGE_KEYS = {
  TASKS: '@tasks',
  PRODUCTS: '@products',
  USER_INFO: '@user_info',
  SETTINGS: '@settings',
};

class StorageService {
  // 任務存儲
  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
      throw error;
    }
  }

  async getTasks(): Promise<Task[]> {
    try {
      const tasksJson = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
      return tasksJson ? JSON.parse(tasksJson) : [];
    } catch (error) {
      console.error('Failed to get tasks:', error);
      return [];
    }
  }

  async clearTasks(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.TASKS);
    } catch (error) {
      console.error('Failed to clear tasks:', error);
    }
  }

  // 商品存儲
  async saveProducts(products: Product[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch (error) {
      console.error('Failed to save products:', error);
      throw error;
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const productsJson = await AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return productsJson ? JSON.parse(productsJson) : [];
    } catch (error) {
      console.error('Failed to get products:', error);
      return [];
    }
  }

  async clearProducts(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    } catch (error) {
      console.error('Failed to clear products:', error);
    }
  }

  // 用戶信息存儲
  async saveUserInfo(userInfo: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
    } catch (error) {
      console.error('Failed to save user info:', error);
      throw error;
    }
  }

  async getUserInfo(): Promise<any> {
    try {
      const userInfoJson = await AsyncStorage.getItem(STORAGE_KEYS.USER_INFO);
      return userInfoJson ? JSON.parse(userInfoJson) : null;
    } catch (error) {
      console.error('Failed to get user info:', error);
      return null;
    }
  }

  async clearUserInfo(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_INFO);
    } catch (error) {
      console.error('Failed to clear user info:', error);
    }
  }

  // 設置存儲
  async saveSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  async getSettings(): Promise<any> {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return settingsJson ? JSON.parse(settingsJson) : {};
    } catch (error) {
      console.error('Failed to get settings:', error);
      return {};
    }
  }

  async clearSettings(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SETTINGS);
    } catch (error) {
      console.error('Failed to clear settings:', error);
    }
  }

  // 通用清除
  async clearAll(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Failed to clear all:', error);
    }
  }
}

// 創建單例實例
const storageService = new StorageService();

export default storageService;