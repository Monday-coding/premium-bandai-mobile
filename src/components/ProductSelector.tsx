import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useApp } from '../AppContext';

interface ProductSelectorProps {
  onProductSelect: (product: any) => void;
  selectedProductId: string | null;
}

export const ProductSelector: React.FC<ProductSelectorProps> = ({
  onProductSelect,
  selectedProductId
}) => {
  const { products } = useApp();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>選擇商品</Text>
      {products.map(product => (
        <TouchableOpacity
          key={product.id}
          style={[
            styles.productItem,
            selectedProductId === product.id && styles.selectedProduct
          ]}
          onPress={() => onProductSelect(product)}
        >
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>${product.price}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 15 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  productItem: {
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 10
  },
  selectedProduct: {
    backgroundColor: '#e0f0ff',
    borderColor: '#007AFF',
    borderWidth: 2
  },
  productName: { fontSize: 16, fontWeight: 'bold' },
  productPrice: { fontSize: 14, color: '#666', marginTop: 5 }
});