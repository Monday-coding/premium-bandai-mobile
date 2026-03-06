import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { store } from '../store';
import { setNotificationsEnabled, setAutoCheckEnabled, setDarkMode } from '../store/slices/settingsSlice';

const SettingsScreen = () => {
  const [settings, setSettings] = useState(() => store.getState().settings);

  const toggleNotifications = (value: boolean) => {
    store.dispatch(setNotificationsEnabled(value));
    setSettings((prev) => ({ ...prev, notificationsEnabled: value }));
  };

  const toggleAutoCheck = (value: boolean) => {
    store.dispatch(setAutoCheckEnabled(value));
    setSettings((prev) => ({ ...prev, autoCheckEnabled: value }));
  };

  const toggleDarkMode = (value: boolean) => {
    store.dispatch(setDarkMode(value));
    setSettings((prev) => ({ ...prev, darkMode: value }));
  };

  const handleLogout = () => {
    Alert.alert(
      '確認登出',
      '確定要登出嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '登出',
          style: 'destructive',
          onPress: () => {
            // 處理登出邏輯
            Alert.alert('成功', '已登出');
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      '確認清除數據',
      '確定要清除所有本地數據嗎？此操作無法撤銷。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: () => {
            // 清除本地數據
            Alert.alert('成功', '數據已清除');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>設置</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>通知設置</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={24} color="#007AFF" />
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>推送通知</Text>
                <Text style={styles.settingDescription}>接收商品上架通知</Text>
              </View>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={toggleNotifications}
              trackColor={{ false: '#ccc', true: '#007AFF' }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="clock" size={24} color="#007AFF" />
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>自動檢查</Text>
                <Text style={styles.settingDescription}>定期檢查商品狀態</Text>
              </View>
            </View>
            <Switch
              value={settings.autoCheckEnabled}
              onValueChange={toggleAutoCheck}
              trackColor={{ false: '#ccc', true: '#007AFF' }}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>外觀設置</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="moon" size={24} color="#007AFF" />
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>深色模式</Text>
                <Text style={styles.settingDescription}>啟用深色主題</Text>
              </View>
            </View>
            <Switch
              value={settings.darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#ccc', true: '#007AFF' }}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>賬號信息</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="person" size={24} color="#007AFF" />
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>賬號</Text>
                <Text style={styles.settingValue}>Evan</Text>
              </View>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle" size={24} color="#007AFF" />
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>版本</Text>
                <Text style={styles.settingValue}>v1.0.0</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>其他</Text>

          <TouchableOpacity style={styles.settingItem} onPress={handleClearData}>
            <View style={styles.settingLeft}>
              <Ionicons name="trash-outline" size={24} color="#FF4500" />
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { color: '#FF4500' }]}>清除所有數據</Text>
                <Text style={styles.settingDescription}>清除本地緩存和任務</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleLogout}>
            <View style={styles.settingLeft}>
              <Ionicons name="log-out-outline" size={24} color="#FF4500" />
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { color: '#FF4500' }]}>登出</Text>
                <Text style={styles.settingDescription}>退出當前賬號</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Premium Bandai Bot v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingInfo: {
    marginLeft: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});

export default SettingsScreen;