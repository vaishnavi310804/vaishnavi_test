import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { useCart } from '../../hooks/useCart';
import Button from '../../components/Button';
import { Ionicons } from '@expo/vector-icons';
import { createOrder } from '../../api/order.api';

const CartScreen = ({ navigation }) => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to cart before checkout');
      return;
    }

    setLoading(true);
    try {
      const products = cartItems.map(item => ({
        productId: item._id,
        quantity: item.quantity
      }));

      const orderData = {
        products,
        shippingAddress: {
            address: '123 Test St',
            city: 'Test City',
            state: 'Test State',
            postalCode: '12345',
            country: 'Country'
        },
        paymentMethod: 'cash_on_delivery'
      };

      console.log('Sending order data:', orderData);
      const response = await createOrder(orderData);
      console.log('Order created:', response);
      
      clearCart();
      
      navigation.navigate('Payment', { 
        orderId: response._id,
        totalAmount: response.grandTotal 
      });
      
    } catch (error) {
      console.error('Checkout error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create order';
      Alert.alert('Checkout Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.thumbnail || item.images?.[0] }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
        
        <View style={styles.qtyContainer}>
            <TouchableOpacity onPress={() => updateQuantity(item._id, item.quantity - 1)} style={styles.qtyBtn} activeOpacity={0.7}>
                <Ionicons name="remove-circle-outline" size={24} color="#4DA3FF" />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <TouchableOpacity onPress={() => updateQuantity(item._id, item.quantity + 1)} style={styles.qtyBtn} activeOpacity={0.7}>
                <Ionicons name="add-circle-outline" size={24} color="#4DA3FF" />
            </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity onPress={() => removeFromCart(item._id)} style={styles.removeBtn} activeOpacity={0.7}>
        <Ionicons name="trash-outline" size={22} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={80} color="#D1D5DB" />
            <Text style={styles.emptyText}>Your cart is empty</Text>
            <Text style={styles.emptySubtext}>Add products to get started</Text>
            <View style={styles.emptyButton}>
              <Button title="Start Shopping" onPress={() => navigation.navigate('Home')} type="secondary" />
            </View>
        </View>
      ) : (
        <>
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
            />
            <View style={styles.footer}>
                <View style={styles.totalContainer}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalValue}>${getCartTotal().toFixed(2)}</Text>
                </View>
                <Button title="Checkout" onPress={handleCheckout} loading={loading} />
            </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  listContent: {
    padding: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#4DA3FF',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE9F9',
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F3F4F6',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    color: '#0F3D91',
    marginVertical: 6,
    fontWeight: '700',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    padding: 2,
  },
  qtyText: {
    marginHorizontal: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  removeBtn: {
    padding: 8,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#4DA3FF',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F3D91',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 22,
    color: '#1F2937',
    marginTop: 20,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 8,
    marginBottom: 32,
  },
  emptyButton: {
    width: '100%',
    maxWidth: 250,
  },
});

export default CartScreen;
