import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    category: string;
    stock_status: string;
    image_url?: string;
  };
  onPress?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.price}>${product.price}</Text>
      </View>
      <Text style={styles.category}>{product.category}</Text>
      <View style={styles.footer}>
        <Text
          style={[
            styles.stockStatus,
            product.stock_status === 'in_stock' ? styles.stockInStock : styles.stockLimited
          ]}
        >
          {product.stock_status === 'in_stock' ? '✅ 有貨' : '⚠️ 限量'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginLeft: 8,
  },
  category: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  footer: {
    justifyContent: 'flex-end',
  },
  stockStatus: {
    fontSize: 12,
  },
  stockInStock: {
    color: '#32CD32',
  },
  stockLimited: {
    color: '#FFA500',
  },
});

export default ProductCard;