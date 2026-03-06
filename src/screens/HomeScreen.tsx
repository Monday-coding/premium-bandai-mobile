import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Pressable
} from 'react-native';
import { OptimizedWebView } from '../components/OptimizedWebView';
import { ProductSelector } from '../components/ProductSelector';
import { AccountSelector } from '../components/AccountSelector';
import { NotificationPanel } from '../components/NotificationPanel';
import { ThemeSelector } from '../components/ThemeSelector';
import { UserAgentSelector } from '../components/UserAgentSelector';
import { useApp } from '../AppContext';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

export const HomeScreen: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showAccountSelector, setShowAccountSelector] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [showPerformanceReport, setShowPerformanceReport] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [showUserAgentSelector, setShowUserAgentSelector] = useState(false);
  const { 
    addToCart, 
    selectProduct, 
    getCurrentAccount,
    getAllAccounts,
    accountExists,
    showNotification,
    getUnreadCount,
    recordAppLoadTime,
    getPerformanceReport,
    clearPerformanceData,
    getCacheStats,
    switchTheme,
    getAllThemes,
    getCurrentTheme,
    switchUserAgent,
    getAllUserAgents,
    getCurrentUserAgent
  } = useApp();

  // 记录应用加载时间
  useEffect(() => {
    const loadTime = Date.now();
    return () => {
      recordAppLoadTime(Date.now() - loadTime);
    };
  }, []);

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    selectProduct(product);
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) {
      Alert.alert('提示', '請先選擇商品');
      return;
    }

    const currentAccount = getCurrentAccount();
    if (!currentAccount) {
      Alert.alert('提示', '請先登錄帳號');
      setShowAccountSelector(true);
      return;
    }

    await addToCart(selectedProduct, currentAccount.id);
    showNotification(
      '加入購物車成功',
      `${selectedProduct.name} 已加入購物車！`,
      'success'
    );
  };

  const handleScheduleTask = () => {
    if (!selectedProduct) {
      Alert.alert('提示', '請先選擇商品');
      return;
    }
    
    const currentAccount = getCurrentAccount();
    if (!currentAccount) {
      Alert.alert('提示', '請先登錄帳號');
      setShowAccountSelector(true);
      return;
    }
    
    showNotification(
      '任務設定',
      '自動任務功能即將推出',
      'info'
    );
  };

  const handleAccountManagement = () => {
    setShowAccountSelector(true);
  };

  const handleNotifications = () => {
    setShowNotificationPanel(true);
  };

  const handlePerformanceReport = () => {
    setShowPerformanceReport(true);
  };

  const handleThemeSelection = () => {
    setShowThemeSelector(true);
  };

  const handleUserAgentSelection = () => {
    setShowUserAgentSelector(true);
  };

  const handleClearPerformanceData = () => {
    clearPerformanceData();
    showNotification(
      '性能數據已清空',
      '所有性能記錄已刪除',
      'info'
    );
  };

  const cacheStats = getCacheStats();
  const currentTheme = getCurrentTheme();
  const themes = getAllThemes();
  const userAgents = getAllUserAgents();
  const currentAgent = getCurrentUserAgent();

  return (
    <View style={[styles.container, { backgroundColor: currentTheme?.colors.background || '#F5F5F5' }]}>
      <View style={[styles.header, { backgroundColor: currentTheme?.colors.primary || '#007AFF' }]}>
        <Text style={[styles.title, { color: currentTheme?.colors.text || '#FFFFFF' }]}>Premium Bandai 購物助手</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.accountButton}
            onPress={handleAccountManagement}
          >
            <MaterialIcons name="account-circle" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotifications}
          >
            <MaterialIcons name="notifications" size={24} color="white" />
            {getUnreadCount() > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{getUnreadCount()}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.performanceButton}
            onPress={handlePerformanceReport}
          >
            <MaterialIcons name="speed" size={24} color="white" />
            {cacheStats.hitRate > 0 && (
              <View style={styles.performanceBadge}>
                <Text style={styles.performanceBadgeText}>{cacheStats.hitRate}%</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.themeButton}
            onPress={handleThemeSelection}
          >
            <MaterialIcons name="palette" size={24} color="white" />
            {themes.length > 0 && (
              <View style={styles.themeBadge}>
                <Text style={styles.themeBadgeText}>{themes.length}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.userAgentButton}
            onPress={handleUserAgentSelection}
          >
            <MaterialIcons name="vpn-key" size={24} color="white" />
            {userAgents.length > 0 && (
              <View style={styles.userAgentBadge}>
                <Text style={styles.userAgentBadgeText}>{userAgents.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ProductSelector
        onProductSelect={handleProductSelect}
        selectedProductId={selectedProduct?.id}
      />

      <OptimizedWebView
        url="https://p-bandai.com/hk"
        onProductSelected={handleProductSelect}
        accountId={getCurrentAccount()?.id || 'default'}
      />

      {selectedProduct && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: currentTheme?.colors.primary || '#007AFF' }]}
            onPress={handleAddToCart}
          >
            <Text style={styles.fabText}>加入購物車</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.fab, styles.scheduleFab, { backgroundColor: currentTheme?.colors.accent || '#FF9500' }]}
            onPress={handleScheduleTask}
          >
            <Text style={styles.fabText}>⏰ 設定時間</Text>
          </TouchableOpacity>
        </View>
      )}

      <AccountSelector
        visible={showAccountSelector}
        onClose={() => setShowAccountSelector(false)}
        onAccountSelect={(accountId) => {
          setShowAccountSelector(false);
          showNotification(
            '帳號切換',
            `已切換到帳號 ${accountId}`,
            'info'
          );
        }}
      />

      <NotificationPanel
        visible={showNotificationPanel}
        onClose={() => setShowNotificationPanel(false)}
      />

      <Pressable style={styles.performancePanel} onPress={() => setShowPerformanceReport(true)}>
        <Text style={styles.performanceText}>
          緩存命中率: {cacheStats.hitRate || 0}%
        </Text>
      </Pressable>

      <Modal
        animationType="slide"
        transparent={true}
        visible={showPerformanceReport}
        onRequestClose={() => setShowPerformanceReport(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowPerformanceReport(false)}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>性能報告</Text>
              <TouchableOpacity onPress={() => setShowPerformanceReport(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.reportContent}>
              <Text style={styles.reportTitle}>應用性能評分</Text>
              <Text style={styles.reportScore}>
                {getPerformanceReport()?.overallScore || 0}/100
              </Text>

              <Text style={styles.reportTitle}>優化建議</Text>
              {getPerformanceReport()?.recommendations?.map((rec: string, index: number) => (
                <Text key={index} style={styles.recommendation}>
                  • {rec}
                </Text>
              )) || (
                <Text style={styles.noRecommendations}>無需優化建議</Text>
              )}

              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearPerformanceData}
              >
                <Text style={styles.clearButtonText}>清空性能數據</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      <ThemeSelector
        visible={showThemeSelector}
        onClose={() => setShowThemeSelector(false)}
        onThemeSelect={(theme) => {
          setShowThemeSelector(false);
          showNotification(
            '主題切換',
            `已切換到 ${theme.name} 主題`,
            'info'
          );
        }}
      />

      <UserAgentSelector
        visible={showUserAgentSelector}
        onClose={() => setShowUserAgentSelector(false)}
        onUserAgentSelect={(userAgent) => {
          setShowUserAgentSelector(false);
          showNotification(
            'User Agent 切換',
            `已切換 User Agent`,
            'info'
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  headerButtons: {
    flexDirection: 'row',
    gap: 15
  },
  accountButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20
  },
  notificationButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20,
    position: 'relative'
  },
  performanceButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20,
    position: 'relative'
  },
  themeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20,
    position: 'relative'
  },
  userAgentButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20,
    position: 'relative'
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4500',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5
  },
  performanceBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#32CD32',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5
  },
  themeBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#9C27B0',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5
  },
  userAgentBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#2196F3',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5
  },
  notificationBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white'
  },
  performanceBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white'
  },
  themeBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white'
  },
  userAgentBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white'
  },
  actionButtons: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    gap: 10
  },
  fab: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 30,
    elevation: 5,
    alignItems: 'center'
  },
  scheduleFab: {
    backgroundColor: '#FF9500',
  },
  fabText: { color: 'white', fontWeight: 'bold' }
});