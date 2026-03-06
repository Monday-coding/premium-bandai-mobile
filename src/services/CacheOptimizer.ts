import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheItem {
  key: string;
  value: any;
  timestamp: Date;
  ttl: number; // 生存时间（毫秒）
}

interface CacheOptimizerProps {
  onCacheUpdate: (cacheSize: number) => void;
}

export const useCacheOptimizer = ({ onCacheUpdate }: CacheOptimizerProps) => {
  const [cache, setCache] = useState<CacheItem[]>([]);
  const [cacheSize, setCacheSize] = useState(0);

  // 加载缓存数据
  useEffect(() => {
    loadCache();
  }, []);

  const loadCache = async () => {
    try {
      const storedCache = await AsyncStorage.getItem('premium_bandai_cache');
      if (storedCache) {
        const cacheData = JSON.parse(storedCache);
        setCache(cacheData.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
        setCacheSize(calculateCacheSize(cacheData));
      }
    } catch (error) {
      console.error('加載緩存失敗:', error);
    }
  };

  // 保存缓存数据
  const saveCache = async (cacheData: CacheItem[]) => {
    try {
      await AsyncStorage.setItem('premium_bandai_cache', JSON.stringify(cacheData));
      setCache(cacheData);
      const size = calculateCacheSize(cacheData);
      setCacheSize(size);
      onCacheUpdate(size);
    } catch (error) {
      console.error('保存緩存失敗:', error);
    }
  };

  // 计算缓存大小
  const calculateCacheSize = (cacheData: CacheItem[]) => {
    return cacheData.reduce((total, item) => {
      const valueSize = JSON.stringify(item.value).length;
      return total + valueSize;
    }, 0);
  };

  // 设置缓存项
  const setCacheItem = (key: string, value: any, ttl: number = 3600000) => { // 默认1小时
    const now = new Date();
    const newCacheItem: CacheItem = {
      key,
      value,
      timestamp: now,
      ttl
    };

    const newCache = [...cache.filter(item => {
      const itemAge = now.getTime() - item.timestamp.getTime();
      return itemAge < item.ttl; // 只保留未过期的项
    }), newCacheItem];

    saveCache(newCache);
  };

  // 获取缓存项
  const getCacheItem = (key: string) => {
    const now = new Date();
    const item = cache.find(cacheItem => 
      cacheItem.key === key && 
      (now.getTime() - cacheItem.timestamp.getTime()) < cacheItem.ttl
    );

    if (item) {
      return item.value;
    }
    return null;
  };

  // 清除过期缓存
  const clearExpiredCache = () => {
    const now = new Date();
    const newCache = cache.filter(item => 
      now.getTime() - item.timestamp.getTime() < item.ttl
    );
    
    if (newCache.length !== cache.length) {
      saveCache(newCache);
    }
  };

  // 清空所有缓存
  const clearAllCache = async () => {
    try {
      await AsyncStorage.removeItem('premium_bandai_cache');
      setCache([]);
      setCacheSize(0);
      onCacheUpdate(0);
    } catch (error) {
      console.error('清空緩存失敗:', error);
    }
  };

  // 获取缓存统计
  const getCacheStats = () => {
    const now = new Date();
    const validItems = cache.filter(item => 
      now.getTime() - item.timestamp.getTime() < item.ttl
    );

    const hitRate = cache.length > 0 ? (validItems.length / cache.length) * 100 : 0;

    return {
      totalItems: cache.length,
      validItems: validItems.length,
      hitRate: Math.round(hitRate),
      cacheSize
    };
  };

  // 自动清理过期缓存（每小时）
  useEffect(() => {
    const interval = setInterval(clearExpiredCache, 3600000); // 每小时清理一次
    return () => clearInterval(interval);
  }, [cache]);

  return {
    setCacheItem,
    getCacheItem,
    clearAllCache,
    getCacheStats,
    cacheSize
  };
};