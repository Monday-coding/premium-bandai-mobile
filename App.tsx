import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  TextInput,
  Button,
  SafeAreaView
} from 'react-native';
import { WebView } from 'react-native-webview';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// 類型定義
interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock_status: string;
  image_url?: string;
}

interface Task {
  id: string;
  name: string;
  type: string;
  status: string;
  product_id: string;
  created_at: string;
}

// 示例商品數據
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: '高達 RX-78-2 1/100 MG 標準版',
    price: 328,
    description: '經典高達 RX-78-2 1/100 MG 標準版模型',
    category: '高達',
    stock_status: 'limited'
  },
  {
    id: '2',
    name: '幪面超人 1 記念版手辦',
    price: 450,
    description: '幪面超人 1 記念版手辦',
    category: '幪面超人',
    stock_status: 'limited'
  },
  {
    id: '3',
    name: '龍珠 Z 龍珠手辦',
    price: 280,
    description: '龍珠 Z 龍珠手辦',
    category: '龍珠',
    stock_status: 'in_stock'
  }
];

// 示例任務數據
const SAMPLE_TASKS: Task[] = [
  {
    id: 'task_1',
    name: '高達 RX-78-2 模型搶購',
    type: 'scheduled',
    status: 'pending',
    product_id: '1',
    created_at: '2026-02-21T10:00:00Z'
  },
  {
    id: 'task_2',
    name: '每週新商品搶購',
    type: 'recurring',
    status: 'pending',
    product_id: '2',
    created_at: '2026-02-21T09:00:00Z'
  }
];

// 主屏幕
function HomeScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, []);

  const renderProductItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { product: item })}
    >
      <View style={styles.productHeader}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>${item.price}</Text>
      </View>
      <Text style={styles.productCategory}>{item.category}</Text>
      <View style={styles.productFooter}>
        <Text style={styles.stockStatus}>
          {item.stock_status === 'in_stock' ? '✅ 有貨' : '⚠️ 限量'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Premium Bandai</Text>
        <Text style={styles.subtitle}>自動搶購系統</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="搜索商品..."
          placeholderTextColor="#999"
        />
        <TouchableOpacity style={styles.searchButton}>
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// 商品詳情屏幕
function ProductDetailScreen({ route, navigation }: any) {
  const { product } = route.params;
  const [loading, setLoading] = useState(false);

  const handleAddToCart = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('成功', `已將 ${product.name} 添加到購物車`);
      navigation.goBack();
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← 返回</Text>
      </TouchableOpacity>

      <View style={styles.productDetail}>
        <View style={styles.productImagePlaceholder}>
          <Text style={styles.productImageText}>📦</Text>
        </View>

        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.productPrice}>${product.price}</Text>
        <Text style={styles.productCategory}>{product.category}</Text>
        <Text style={styles.productDescription}>{product.description}</Text>

        <View style={styles.specifications}>
          <Text style={styles.specTitle}>規格</Text>
          <Text style={styles.specText}>1/100 比例</Text>
          <Text style={styles.specText}>MG 系列</Text>
          <Text style={styles.specText}>標準版</Text>
        </View>

        <TouchableOpacity
          style={[styles.addButton, loading && styles.addButtonDisabled]}
          onPress={handleAddToCart}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.addButtonText}>加入購物車</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// 任務列表屏幕
function TaskScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);

  const handleDeleteTask = (taskId: string) => {
    Alert.alert(
      '確認刪除',
      '確定要刪除這個任務嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '刪除',
          style: 'destructive',
          onPress: () => {
            setTasks(tasks.filter(t => t.id !== taskId));
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'running':
        return '#00BFFF';
      case 'completed':
        return '#32CD32';
      case 'failed':
        return '#FF4500';
      default:
        return '#999';
    }
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <View style={styles.taskCard}>
      <View style={styles.taskHeader}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
        <View style={styles.taskInfo}>
          <Text style={styles.taskName}>{item.name}</Text>
          <Text style={styles.taskType}>{item.type}</Text>
        </View>
      </View>
      <View style={styles.taskFooter}>
        <Text style={styles.taskStatus}>{item.status}</Text>
        <TouchableOpacity onPress={() => handleDeleteTask(item.id)}>
          <Text style={styles.deleteButton}>刪除</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>任務管理</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddTask')}
        >
          <Text style={styles.addButtonText}>+ 新任務</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

// 添加任務屏幕
function AddTaskScreen({ navigation }: any) {
  const [taskName, setTaskName] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [taskType, setTaskType] = useState<'scheduled' | 'recurring'>('scheduled');
  const [time, setTime] = useState('');

  const products = SAMPLE_PRODUCTS;

  const handleSaveTask = () => {
    if (!taskName || !selectedProduct) {
      Alert.alert('錯誤', '請填寫完整任務信息');
      return;
    }

    const newTask: Task = {
      id: `task_${Date.now()}`,
      name: taskName,
      type: taskType,
      status: 'pending',
      product_id: selectedProduct,
      created_at: new Date().toISOString()
    };

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← 返回</Text>
      </TouchableOpacity>

      <View style={styles.form}>
        <Text style={styles.formTitle}>創建新任務</Text>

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
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.productSelect,
                  selectedProduct === item.id && styles.productSelectSelected
                ]}
                onPress={() => setSelectedProduct(item.id)}
              >
                <Text style={styles.productSelectName}>{item.name}</Text>
                <Text style={styles.productSelectPrice}>${item.price}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            maxHeight={200}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>任務類型</Text>
          <View style={styles.radioButtonGroup}>
            <TouchableOpacity
              style={[
                styles.radioButton,
                taskType === 'scheduled' && styles.radioButtonSelected
              ]}
              onPress={() => setTaskType('scheduled')}
            >
              <Text style={styles.radioButtonText}>定時搶購</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioButton,
                taskType === 'recurring' && styles.radioButtonSelected
              ]}
              onPress={() => setTaskType('recurring')}
            >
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

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveTask}>
          <Text style={styles.saveButtonText}>保存任務</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// 設置屏幕
function SettingsScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>設置</Text>
      </View>

      <View style={styles.settingsList}>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>通知設置</Text>
          <Text style={styles.settingValue}>已啟用</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>賬號設置</Text>
          <Text style={styles.settingValue}>Evan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>關於我們</Text>
          <Text style={styles.settingValue}>v1.0.0</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// WebView 瀏覽屏幕
function WebViewScreen({ route }: any) {
  const { url } = route.params || { url: 'https://p-bandai.com/hk' };

  return (
    <WebView
      source={{ uri: url }}
      style={{ flex: 1 }}
      startInLoadingState={true}
      renderLoading={() => (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>加載中...</Text>
        </View>
      )}
    />
  );
}

// 導航配置
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: '商品' }}
      />
      <Tab.Screen
        name="Tasks"
        component={TaskScreen}
        options={{ tabBarLabel: '任務' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarLabel: '設置' }}
      />
    </Tab.Navigator>
  );
}

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{ title: '商品詳情' }}
        />
        <Stack.Screen
          name="AddTask"
          component={AddTaskScreen}
          options={{ title: '創建任務' }}
        />
        <Stack.Screen
          name="WebView"
          component={WebViewScreen}
          options={{ title: '網頁瀏覽' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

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
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginTop: -20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
  },
  searchButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 20,
  },
  listContent: {
    padding: 10,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  productCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  productFooter: {
    justifyContent: 'flex-end',
  },
  stockStatus: {
    fontSize: 12,
    color: '#32CD32',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: {
    fontSize: 30,
    color: '#fff',
  },
  backButton: {
    padding: 15,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  productDetail: {
    padding: 20,
  },
  productImagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  productImageText: {
    fontSize: 60,
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  productCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  productDescription: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
    marginBottom: 20,
  },
  specifications: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  specTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  specText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#999',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  taskCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 2,
    marginRight: 10,
  },
  taskInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  taskType: {
    fontSize: 12,
    color: '#666',
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskStatus: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    fontSize: 12,
    color: '#FF4500',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  form: {
    padding: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
  },
  productSelect: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  productSelectSelected: {
    backgroundColor: '#E0F0FF',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  productSelectName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productSelectPrice: {
    fontSize: 12,
    color: '#666',
  },
  radioButtonGroup: {
    flexDirection: 'row',
  },
  radioButton: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginRight: 10,
  },
  radioButtonSelected: {
    backgroundColor: '#E0F0FF',
    borderColor: '#007AFF',
  },
  radioButtonText: {
    fontSize: 14,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  settingsList: {
    backgroundColor: '#fff',
    marginTop: 20,
  },
  settingItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  settingTitle: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 16,
    color: '#666',
  },
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
});

export default App;