import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal
} from 'react-native';
import { WebViewContainer } from '../components/WebViewContainer';
import { ProductSelector } from '../components/ProductSelector';
import { useApp } from '../AppContext';
import { TaskScheduler } from '../components/TaskScheduler';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

export const HomeScreen: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showTaskScheduler, setShowTaskScheduler] = useState(false);
  const { 
    addToCart, 
    selectProduct, 
    getPendingTasks,
    getRunningTasks 
  } = useApp();

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    selectProduct(product);
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) {
      Alert.alert('提示', '請先選擇商品');
      return;
    }

    await addToCart(selectedProduct);
    Alert.alert('成功', `${selectedProduct.name} 已加入購物車！`);
  };

  const handleScheduleTask = () => {
    if (!selectedProduct) {
      Alert.alert('提示', '請先選擇商品');
      return;
    }
    setShowTaskScheduler(true);
  };

  const handleTaskComplete = (taskId: string, success: boolean) => {
    if (success) {
      Alert.alert('任務完成', '商品已成功加入購物車！');
    } else {
      Alert.alert('任務失敗', '嘗試多次後仍無法加入購物車，可能商品已售罄');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Premium Bandai 購物助手</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.taskButton}
            onPress={handleScheduleTask}
          >
            <MaterialIcons name="schedule" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => {}}
          >
            <MaterialIcons name="shopping-cart" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ProductSelector
        onProductSelect={handleProductSelect}
        selectedProductId={selectedProduct?.id}
      />

      <WebViewContainer
        onProductSelected={handleProductSelect}
      />

      {selectedProduct && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.fab}
            onPress={handleAddToCart}
          >
            <Text style={styles.fabText}>加入購物車</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.fab, styles.scheduleFab]}
            onPress={handleScheduleTask}
          >
            <Text style={styles.fabText}>⏰ 設定時間</Text>
          </TouchableOpacity>
        </View>
      )}

      <TaskScheduler
        visible={showTaskScheduler}
        onClose={() => setShowTaskScheduler(false)}
        onTaskCreated={handleTaskComplete}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  headerButtons: {
    flexDirection: 'row',
    gap: 15
  },
  taskButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20
  },
  cartButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
    borderRadius: 20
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