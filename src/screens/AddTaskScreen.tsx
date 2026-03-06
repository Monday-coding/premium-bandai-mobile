import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { store } from '../store';
import { addTask, executeTask } from '../store/slices/tasksSlice';
import { fetchProducts } from '../store/slices/productsSlice';

// Types
import { StackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<StackParamList>;

const AddTaskScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [taskName, setTaskName] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [taskType, setTaskType] = useState<'scheduled' | 'recurring'>('scheduled');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);

  const loadProducts = async () => {
    try {
      const action = fetchProducts();
      store.dispatch(action);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const products = store.getState().products.products;

  const handleSaveTask = async () => {
    if (!taskName.trim() || !selectedProduct) {
      Alert.alert('錯誤', '請填寫完整任務信息');
      return;
    }

    setLoading(true);
    try {
      const newTask = {
        id: `task_${Date.now()}`,
        name: taskName,
        type: taskType,
        status: 'pending',
        product_id: selectedProduct.id,
        created_at: new Date().toISOString(),
      };

      const action = addTask(newTask);
      store.dispatch(action);

      Alert.alert('成功', '任務已創建', [
        { text: '確定', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('錯誤', '創建任務失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteTask = async () => {
    if (!selectedProduct) {
      Alert.alert('錯誤', '請先選擇商品');
      return;
    }

    setExecuting(true);
    try {
      const action = executeTask(selectedProduct.id);
      store.dispatch(action);

      Alert.alert('成功', '任務已開始執行', [
        { text: '確定', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('錯誤', '執行任務失敗');
    } finally {
      setExecuting(false);
    }
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[
        styles.productSelect,
        selectedProduct?.id === item.id && styles.productSelectSelected,
      ]}
      onPress={() => setSelectedProduct(item)}
    >
      <View style={styles.productSelectHeader}>
        <Text style={styles.productSelectName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.productSelectPrice}>${item.price}</Text>
      </View>
      <View style={styles.productSelectFooter}>
        <Text style={styles.productSelectCategory}>{item.category}</Text>
        <Text
          style={[
            styles.productSelectStatus,
            item.stock_status === 'in_stock' ? styles.stockInStock : styles.stockLimited,
          ]}
        >
          {item.stock_status === 'in_stock' ? '有貨' : '限量'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>創建任務</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>任務名稱</Text>
          <TextInput
            style={styles.input}
            placeholder="輸入任務名稱"
            value={taskName}
            onChangeText={setTaskName}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>選擇商品</Text>
          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.productList}
            ListEmptyComponent={<Text style={styles.emptyText}>加載中...</Text>}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>任務類型</Text>
          <View style={styles.radioButtonGroup}>
            <TouchableOpacity
              style={[
                styles.radioButton,
                taskType === 'scheduled' && styles.radioButtonSelected,
              ]}
              onPress={() => setTaskType('scheduled')}
            >
              <Ionicons
                name={taskType === 'scheduled' ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color="#007AFF"
              />
              <Text style={styles.radioButtonText}>定時搶購</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioButton,
                taskType === 'recurring' && styles.radioButtonSelected,
              ]}
              onPress={() => setTaskType('recurring')}
            >
              <Ionicons
                name={taskType === 'recurring' ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color="#007AFF"
              />
              <Text style={styles.radioButtonText}>循環搶購</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>執行時間</Text>
          <TextInput
            style={styles.input}
            placeholder="例如: 10:00"
            value={time}
            onChangeText={setTime}
          />
        </View>

        <Button
          title="保存任務"
          onPress={handleSaveTask}
          loading={loading}
          style={styles.saveButton}
        />
        <Button
          title="立即執行"
          onPress={handleExecuteTask}
          loading={executing}
          style={styles.executeButton}
          variant="primary"
        />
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#007AFF',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginRight: 24,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  productList: {
    paddingBottom: 20,
  },
  productSelect: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  productSelectSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E0F0FF',
  },
  productSelectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  productSelectName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  productSelectPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginLeft: 8,
  },
  productSelectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  productSelectCategory: {
    fontSize: 12,
    color: '#666',
  },
  productSelectStatus: {
    fontSize: 12,
  },
  stockInStock: {
    color: '#32CD32',
  },
  stockLimited: {
    color: '#FFA500',
  },
  radioButtonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  radioButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
  },
  radioButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E0F0FF',
  },
  radioButtonText: {
    fontSize: 16,
    marginLeft: 8,
  },
  saveButton: {
    marginTop: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
});

export default AddTaskScreen;