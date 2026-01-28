import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { getOrderById, cancelOrder } from '../../api/order.api';
import { getLocalPaymentStatus, getDisplayStatus } from '../../utils/orderStatus';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const OrderDetailsScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [localPayment, setLocalPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      console.log('Fetching order details for:', orderId);
      const data = await getOrderById(orderId);
      console.log('Order details received:', data);
      setOrder(data);

      // Fetch local payment status
      const localPaid = await getLocalPaymentStatus(orderId);
      setLocalPayment(localPaid);
      console.log('Local payment status:', localPaid);
    } catch (error) {
      console.error('Error fetching order details:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Attempting to cancel order:', orderId);
              const result = await cancelOrder(orderId);
              console.log('Cancel result:', result);
              Alert.alert('Success', 'Order cancelled successfully');
              fetchOrderDetails(); // Refresh
            } catch (error) {
              console.error('Error cancelling order:', error);
              const errorMessage = error.response?.data?.message || error.message || 'Failed to cancel order';
              Alert.alert('Error', errorMessage);
            }
          }
        }
      ]
    );
  };

  if (loading) return <Loader />;
  if (!order) return null;

  const displayStatus = getDisplayStatus(order, localPayment);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.header}>Order #{order._id.slice(-6).toUpperCase()}</Text>
        <Text style={styles.status}>Status: {displayStatus}</Text>
        <Text style={styles.date}>Date: {new Date(order.createdAt).toLocaleString()}</Text>
        {localPayment && (
          <View style={styles.paidBadge}>
            <Text style={styles.paidBadgeText}>✓ Paid</Text>
            {localPayment.transactionId && (
              <Text style={styles.transactionId}>Transaction: {localPayment.transactionId}</Text>
            )}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items</Text>
        {(order.products || []).map((item, index) => (
            <View key={index} style={styles.itemRow}>
                <Text style={styles.itemName}>{item.title || 'Product'} x {item.quantity}</Text>
                <Text style={styles.itemPrice}>${(item.total || item.discountedPrice * item.quantity || 0).toFixed(2)}</Text>
            </View>
        ))}
      </View>

      <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <Text>{order.shippingAddress.address}</Text>
          <Text>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</Text>
          <Text>{order.shippingAddress.country}</Text>
      </View>

      <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <Text>Method: {order.paymentMethod}</Text>
          <Text style={styles.total}>Total: ${(order.grandTotal || order.totalPrice || 0).toFixed(2)}</Text>
      </View>
      
      {order.status?.toLowerCase() === 'pending' && !localPayment && (
          <View style={styles.actionContainer}>
            <Button title="Cancel Order" onPress={handleCancelOrder} type="secondary" />
          </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#4DA3FF',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#1F2937',
  },
  status: {
    fontSize: 16,
    color: '#0F3D91',
    marginBottom: 6,
    fontWeight: '600',
  },
  date: {
    color: '#6B7280',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 6,
    color: '#1F2937',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemName: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  itemPrice: {
    fontWeight: '700',
    color: '#0F3D91',
  },
  total: {
      fontSize: 20,
      fontWeight: '700',
      marginTop: 12,
      alignSelf: 'flex-end',
      color: '#1F2937',
  },
  actionContainer: {
      marginBottom: 32,
  },
  paidBadge: {
    marginTop: 14,
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  paidBadgeText: {
    color: '#065F46',
    fontWeight: '700',
    fontSize: 14,
  },
  transactionId: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 6,
  },
});

export default OrderDetailsScreen;
