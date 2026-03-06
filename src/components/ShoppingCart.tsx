import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { useApp } from '../AppContext';

interface CartItemProps {
  item: any;
  onRemove: (itemId: string) => void;
}

const CartItem: React.FC<CartItemProps> = ({ item, onRemove }) => (
  <View style={styles.cartItem}>
    <View style={styles.cartItemInfo}>
      <Text style={styles.cartItemName}>{item.name}</Text>
      <Text style={styles.cartItemPrice}>${item.price}</Text>
    </View>
    <TouchableOpacity onPress={() => onRemove(item.id)}>
      <Text style={styles.removeButton}>刪除</Text>
    </TouchableOpacity>
  </View>
);

export const ShoppingCart: React.FC = () => {
  const { cart, removeFromCart, clearCart, getTotalPrice } = useApp();

  const handleClearCart = () => {
    Alert.alert(
      '確認清空',
      '確定要清空購物車嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清空',
          style: 'destructive',
          onPress: () => clearCart()
        }
      ]
    );
  };

  const renderCartItem = ({ item }: any) => (
    <CartItem item={item} onRemove={removeFromCart} />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>購物車</Text>
        <Text style={styles.totalPrice}>
          總計: ${getTotalPrice()}
        </Text>
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyText}>購物車是空的</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />

          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={handleClearCart}
          >
            <Text style={styles.checkoutButtonText}>清空購物車</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  totalPrice: { fontSize: 16, color: 'white' },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  emptyText: { fontSize: 16, color: '#666' },
  listContent: { padding: 15 },
  cartItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cartItemInfo: { flex: 1 },
  cartItemName: { fontSize: 16, fontWeight: 'bold' },
  cartItemPrice: { fontSize: 14, color: '#666' },
  removeButton: { fontSize: 14, color: '#FF4500' },
  checkoutButton: {
    margin: 15,
    backgroundColor: '#FF4500',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  checkoutButtonText: { fontSize: 16, fontWeight: 'bold', color: 'white' }
});