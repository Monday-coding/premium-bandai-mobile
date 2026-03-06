import React, { useState, useEffect } from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useAccountManager } from '../services/AccountManager';

interface MultiWebViewProps {
  accountId: string;
  onProductSelected: (product: any) => void;
}

export const MultiWebView: React.FC<MultiWebViewProps> = ({ accountId, onProductSelected }) => {
  const [loading, setLoading] = useState(true);
  const { getCurrentAccount } = useAccountManager({
    onAccountLogin: () => {},
    onAccountLogout: () => {}
  });

  const currentAccount = getCurrentAccount();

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

  const getWebViewUrl = () => {
    // 根据账号信息生成不同的URL或添加登录参数
    return 'https://p-bandai.com/hk';
  };

  return (
    <View style={styles.container}>
      <View style={styles.accountHeader}>
        <Text style={styles.accountName}>
          帳號: {currentAccount?.username || '未知'}
        </Text>
        <Text style={styles.accountStatus}>
          {loading ? '🔄 加載中' : '✅ 就緒'}
        </Text>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>加載中...</Text>
        </View>
      )}
      
      <WebView
        source={{ uri: getWebViewUrl() }}
        style={styles.webview}
        startInLoadingState={true}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        injectedJavaScript={`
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
  accountHeader: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  accountName: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  accountStatus: {
    fontSize: 12,
    color: '#666'
  },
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