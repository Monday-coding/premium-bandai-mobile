import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  SafeAreaView,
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
import { fetchProducts } from '../store/slices/productsSlice';

// Types
import { StackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<StackParamList>;

const ProductDetailScreen = ({ route }: any) => {
  const navigation = useNavigation<NavigationProp>();
  const { product } = route.params;
  const [loading, setLoading] = useState(false);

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

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      // 模擬添加到購物車
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert(
        '成功',
        `已將 ${product.name} 添加到購物車`,
        [
          { text: '確定', onPress: () => navigation.goBack() },
        ]
      );
    } catch (error) {
      Alert.alert('錯誤', '添加到購物車失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTask = () => {
    navigation.navigate('AddTask', { product });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>商品詳情</Text>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleAddToTask}
        >
          <Ionicons name="add-circle" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.productImagePlaceholder}>
          <Ionicons name="cube-outline" size={80} color="#ccc" />
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>${product.price}</Text>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.specifications}>
            <Text style={styles.specTitle}>規格</Text>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>比例</Text>
              <Text style={styles.specValue}>1/100</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>系列</Text>
              <Text style={styles.specValue}>MG</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>版本</Text>
              <Text style={styles.specValue}>標準版</Text>
            </View>
          </View>

          <View style={styles.stockStatus}>
            <Text
              style={[
                styles.stockStatusText,
                product.stock_status === 'in_stock' ? styles.stockInStock : styles.stockLimited
              ]}
            >
              {product.stock_status === 'in_stock' ? '✅ 有貨' : '⚠️ 限量'}
            </Text>
          </View>

          <Button
            title="加入購物車"
            onPress={handleAddToCart}
            loading={loading}
            style={styles.addButton}
          />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#007AFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  iconButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  productImagePlaceholder: {
    width: '100%',
    height: 250,
    backgroundColor: '#E0E0E0',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  productInfo: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  category: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 24,
  },
  specifications: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  specTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  specLabel: {
    fontSize: 14,
    color: '#666',
  },
  specValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  stockStatus: {
    marginBottom: 24,
  },
  stockStatusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stockInStock: {
    color: '#32CD32',
  },
  stockLimited: {
    color: '#FFA500',
  },
  addButton: {
    width: '100%',
  },
});

export default ProductDetailScreen;