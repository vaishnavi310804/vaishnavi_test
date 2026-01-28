import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { getOrders } from '../../api/order.api';
import { getAllPaidOrders } from '../../utils/orderStatus';
import OrderItem from '../../components/OrderItem';
import Loader from '../../components/Loader';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

const OrdersScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [paidOrders, setPaidOrders] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      console.log('Fetching orders...');
      const data = await getOrders();
      console.log('Orders data received:', data);
      
      if (data && data.orders) {
        setOrders(data.orders);
        console.log('Orders set:', data.orders.length, 'orders');
      } else {
        console.warn('No orders array in response:', data);
        setOrders([]);
      }

      const localPaid = await getAllPaidOrders();
      setPaidOrders(localPaid);
      console.log('Local paid orders:', Object.keys(localPaid).length);
    } catch (error) {
      console.error('Error fetching orders:', error);
      console.error('Error response:', error.response?.data);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  if (loading && !refreshing) return <Loader />;

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={80} color="#D1D5DB" />
          <Text style={styles.emptyText}>No orders yet</Text>
          <Text style={styles.emptySubtext}>Your orders will appear here once you make a purchase</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigation.navigate('OrderDetails', { orderId: item._id })} activeOpacity={0.9}>
              <OrderItem order={item} localPayment={paidOrders[item._id]} />
            </TouchableOpacity>
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4DA3FF']} tintColor="#4DA3FF" />}
          contentContainerStyle={styles.listContent}
        />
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
    paddingVertical: 8,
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
    textAlign: 'center',
  },
});

export default OrdersScreen;
