import React, { useState, useEffect } from 'react';
import { WebView } from 'react-native-webview';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { useApp } from '../AppContext';

interface WebViewContainerProps {
  onProductSelected: (product: any) => void;
}

export const WebViewContainer: React.FC<WebViewContainerProps> = ({ onProductSelected }) => {
  const [loading, setLoading] = useState(true);

  const handleNavigationStateChange = (navState: any) => {
    if (navState.url.includes('/product/')) {
      console.log('商品頁面已加載:', navState.url);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PRODUCT_SELECTED') {
        onProductSelected(data.product);
      }
    } catch (error) {
      console.log('消息解析錯誤:', error);
    }
  };

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>加載中...</Text>
        </View>
      )}
      <WebView
        source={{ uri: 'https://p-bandai.com/hk' }}
        style={styles.webview}
        startInLoadingState={true}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        injectedJavaScript={`
          // 注入 JavaScript 以便與 React Native 通信
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ 
              type: 'WEBVIEW_READY',
              message: 'WebView 已準備就緒'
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
  loadingText: { marginTop: 10, fontSize: 16 }
});