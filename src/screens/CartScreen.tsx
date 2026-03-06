import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ShoppingCart } from '../components/ShoppingCart';

export const CartScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <ShoppingCart />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 }
});