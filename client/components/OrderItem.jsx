import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStatusColor } from '../utils/orderStatus';

const OrderItem = ({ order, localPayment }) => {
  const displayStatus = localPayment ? (localPayment.status || 'confirmed') : order.status;
  const statusColor = getStatusColor(displayStatus);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{order._id.slice(-6).toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{displayStatus}</Text>
        </View>
      </View>
      
      <Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</Text>
      <Text style={styles.total}>Total: ${(order.grandTotal || order.totalPrice || 0).toFixed(2)}</Text>
      
      {localPayment && (
        <View style={styles.localBadge}>
          <Text style={styles.localBadgeText}>✓ Paid</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE9F9',
    shadowColor: '#4DA3FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontWeight: '700',
    fontSize: 16,
    color: '#0F3D91',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 11,
    textTransform: 'capitalize',
    letterSpacing: 0.5,
  },
  date: {
    color: '#6B7280',
    marginBottom: 8,
    fontSize: 13,
  },
  total: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    color: '#0F3D91',
  },
  localBadge: {
    marginTop: 12,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  localBadgeText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default OrderItem;
