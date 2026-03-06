import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

interface PerformanceMonitorProps {
  onPerformanceUpdate: (data: PerformanceData) => void;
}

export const usePerformanceMonitor = ({ onPerformanceUpdate }: PerformanceMonitorProps) => {
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<PerformanceMetrics>({
    appLoadTime: 0,
    webViewLoadTime: 0,
    taskExecutionTime: 0,
    memoryUsage: 0,
    cpuUsage: 0,
    networkRequests: 0,
    cacheHitRate: 0
  });

  // 加载历史性能数据
  useEffect(() => {
    loadPerformanceData();
  }, []);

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

  // 保存性能数据
  const savePerformanceData = async (data: PerformanceData) => {
    try {
      const newData = [...performanceData, data];
      // 只保留最近30天的数据
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const filteredData = newData.filter(item => 
        item.timestamp >= thirtyDaysAgo
      );
      
      await AsyncStorage.setItem('premium_bandai_performance', JSON.stringify(filteredData));
      setPerformanceData(filteredData);
      onPerformanceUpdate(data);
    } catch (error) {
      console.error('保存性能數據失敗:', error);
    }
  };

  // 记录应用加载时间
  const recordAppLoadTime = (loadTime: number) => {
    const metrics = { ...currentMetrics, appLoadTime: loadTime };
    setCurrentMetrics(metrics);
    savePerformanceData({
      timestamp: new Date(),
      metrics
    });
  };

  // 记录WebView加载时间
  const recordWebViewLoadTime = (loadTime: number) => {
    const metrics = { ...currentMetrics, webViewLoadTime: loadTime };
    setCurrentMetrics(metrics);
    savePerformanceData({
      timestamp: new Date(),
      metrics
    });
  };

  // 记录任务执行时间
  const recordTaskExecutionTime = (executionTime: number) => {
    const metrics = { ...currentMetrics, taskExecutionTime: executionTime };
    setCurrentMetrics(metrics);
    savePerformanceData({
      timestamp: new Date(),
      metrics
    });
  };

  // 获取性能趋势
  const getPerformanceTrends = () => {
    if (performanceData.length < 2) return null;

    const trends = {
      appLoadTime: {
        avg: performanceData.reduce((sum, item) => sum + item.metrics.appLoadTime, 0) / performanceData.length,
        recent: performanceData.slice(-5).reduce((sum, item) => sum + item.metrics.appLoadTime, 0) / Math.min(5, performanceData.length)
      },
      webViewLoadTime: {
        avg: performanceData.reduce((sum, item) => sum + item.metrics.webViewLoadTime, 0) / performanceData.length,
        recent: performanceData.slice(-5).reduce((sum, item) => sum + item.metrics.webViewLoadTime, 0) / Math.min(5, performanceData.length)
      },
      taskExecutionTime: {
        avg: performanceData.reduce((sum, item) => sum + item.metrics.taskExecutionTime, 0) / performanceData.length,
        recent: performanceData.slice(-5).reduce((sum, item) => sum + item.metrics.taskExecutionTime, 0) / Math.min(5, performanceData.length)
      }
    };

    return trends;
  };

  // 获取性能报告
  const getPerformanceReport = () => {
    const trends = getPerformanceTrends();
    if (!trends) return null;

    return {
      overallScore: calculateOverallScore(trends),
      recommendations: generateRecommendations(trends)
    };
  };

  // 计算总体评分
  const calculateOverallScore = (trends: any) => {
    const scores = [
      calculateScore(trends.appLoadTime, 2000, 5000), // app加载时间
      calculateScore(trends.webViewLoadTime, 3000, 8000), // WebView加载时间
      calculateScore(trends.taskExecutionTime, 1000, 5000) // 任务执行时间
    ];

    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  };

  // 计算单个指标评分
  const calculateScore = (metric: any, good: number, bad: number) => {
    if (metric.recent <= good) return 100;
    if (metric.recent >= bad) return 0;
    return Math.round(100 - ((metric.recent - good) / (bad - good)) * 100);
  };

  // 生成优化建议
  const generateRecommendations = (trends: any) => {
    const recommendations = [];

    if (trends.appLoadTime.recent > 3000) {
      recommendations.push('應用加載時間較長，建議優化啟動流程');
    }

    if (trends.webViewLoadTime.recent > 5000) {
      recommendations.push('WebView加載時間較長，建議優化網頁緩存');
    }

    if (trends.taskExecutionTime.recent > 3000) {
      recommendations.push('任務執行時間較長，建議優化自動化邏輯');
    }

    return recommendations;
  };

  // 清空性能数据
  const clearPerformanceData = async () => {
    try {
      await AsyncStorage.removeItem('premium_bandai_performance');
      setPerformanceData([]);
      setCurrentMetrics({
        appLoadTime: 0,
        webViewLoadTime: 0,
        taskExecutionTime: 0,
        memoryUsage: 0,
        cpuUsage: 0,
        networkRequests: 0,
        cacheHitRate: 0
      });
    } catch (error) {
      console.error('清空性能數據失敗:', error);
    }
  };

  return {
    performanceData,
    currentMetrics,
    recordAppLoadTime,
    recordWebViewLoadTime,
    recordTaskExecutionTime,
    getPerformanceTrends,
    getPerformanceReport,
    clearPerformanceData
  };
};