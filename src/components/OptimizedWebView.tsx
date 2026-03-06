import React, { useState, useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { usePerformanceMonitor } from '../services/PerformanceMonitor';
import { useCacheOptimizer } from '../services/CacheOptimizer';
import { useUserAgentManager } from '../services/UserAgentManager';
import { useApp } from '../AppContext';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface OptimizedWebViewProps {
  url: string;
  onProductSelected: (product: any) => void;
  accountId: string;
}

export const OptimizedWebView: React.FC<OptimizedWebViewProps> = ({ url, onProductSelected, accountId }) => {
  const [loading, setLoading] = useState(true);
  const [loadStartTime, setLoadStartTime] = useState<number>(0);
  const webViewRef = useRef<WebView>(null);
  
  const { recordWebViewLoadTime } = usePerformanceMonitor({
    onPerformanceUpdate: () => {}
  });
  
  const { setCacheItem, getCacheItem } = useCacheOptimizer({
    onCacheUpdate: () => {}
  });
  
  const { getCurrentUserAgent, getRandomUserAgent } = useUserAgentManager({
    onUserAgentChange: () => {}
  });
  
  const { getCurrentAccount } = useApp();
  const currentAccount = getCurrentAccount();

  // 缓存键生成
  const getCacheKey = (url: string) => {
    return `webview_cache_${accountId}_${url}`;
  };

  // 检查缓存
  const checkCache = () => {
    const cacheKey = getCacheKey(url);
    const cachedContent = getCacheItem(cacheKey);
    
    if (cachedContent) {
      console.log(`使用緩存: ${cacheKey}`);
    }
  };

  // 获取当前 User Agent
  const getCurrentUserAgentString = () => {
    return getCurrentUserAgent() || getRandomUserAgent();
  };

  // 记录加载时间
  const handleLoadStart = () => {
    setLoadStartTime(Date.now());
    setLoading(true);
  };

  const handleLoadEnd = () => {
    const loadTime = Date.now() - loadStartTime;
    recordWebViewLoadTime(loadTime);
    setLoading(false);
    
    // 保存到缓存
    const cacheKey = getCacheKey(url);
    setCacheItem(cacheKey, { url, timestamp: new Date() }, 1800000); // 缓存30分钟
  };

  const handleNavigationStateChange = (navState: any) => {
    if (navState.url.includes('/product/')) {
      console.log(`帳號 ${accountId} - 商品頁面已加載:`, navState.url);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PRODUCT_SELECTED') {
        onProductSelected({ ...data.product, accountId });
      }
    } catch (error) {
      console.log('消息解析錯誤:', error);
    }
  };

  // 组件挂载时检查缓存
  useEffect(() => {
    checkCache();
  }, [url, accountId]);

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>加載中...</Text>
        </View>
      )}
      
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webview}
        startInLoadingState={true}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        injectedJavaScript={`
          // 修改 User Agent
          Object.defineProperty(navigator, 'userAgent', {
            get: function() {
              return '${getCurrentUserAgentString()}';
            }
          });
          
          // 注入 JavaScript 以便與 React Native 通信
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ 
              type: 'WEBVIEW_READY',
              message: 'WebView 已準備就緒',
              accountId: '${accountId}'
            })
          );
        `}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1 },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16
  }
});