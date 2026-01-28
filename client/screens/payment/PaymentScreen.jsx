import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOrderById } from '../../api/order.api';
import Button from '../../components/Button';
import { Ionicons } from '@expo/vector-icons';

const PAID_ORDERS_KEY = '@paid_orders';

const PaymentScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  
  // Card details (for demo)
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      console.log('Fetching order for payment:', orderId);
      const data = await getOrderById(orderId);
      setOrder(data);
    } catch (error) {
      console.error('Error fetching order:', error);
      Alert.alert('Error', 'Failed to load order details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const markOrderAsPaid = async (orderId, transactionId) => {
    try {
      // Get existing paid orders
      const paidOrdersJson = await AsyncStorage.getItem(PAID_ORDERS_KEY);
      const paidOrders = paidOrdersJson ? JSON.parse(paidOrdersJson) : {};
      
      // Add this order
      paidOrders[orderId] = {
        paidAt: new Date().toISOString(),
        transactionId: transactionId,
        status: 'confirmed'
      };
      
      // Save back to AsyncStorage
      await AsyncStorage.setItem(PAID_ORDERS_KEY, JSON.stringify(paidOrders));
      console.log('Order marked as paid locally:', orderId);
    } catch (error) {
      console.error('Error saving paid status:', error);
    }
  };

  const handlePayment = async () => {
    // Validate card details if card payment
    if (paymentMethod === 'card') {
      if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
        Alert.alert('Error', 'Please fill in all card details');
        return;
      }
      
      if (cardNumber.length < 16) {
        Alert.alert('Error', 'Please enter a valid 16-digit card number');
        return;
      }
    }

    setProcessing(true);

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Demo: 90% success rate
      const isSuccess = Math.random() < 0.9;

      if (isSuccess) {
        // Generate demo transaction ID
        const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

        // Mark order as paid locally (frontend only)
        await markOrderAsPaid(orderId, transactionId);

        // Automatically navigate to Orders page
        navigation.navigate('Orders', { screen: 'OrdersMain' });
      } else {
        // Simulate payment failure
        Alert.alert(
          'Payment Failed',
          'Your payment could not be processed. Please try again.',
          [
            { text: 'Retry', style: 'default' },
            { text: 'Cancel', onPress: () => navigation.goBack(), style: 'cancel' }
          ]
        );
      }
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('Error', 'Payment processing failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!order) return null;

  return (
    <ScrollView style={styles.container}>
      {/* Order Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Order ID:</Text>
          <Text style={styles.summaryValue}>#{order._id.slice(-6).toUpperCase()}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Items:</Text>
          <Text style={styles.summaryValue}>{order.totalProducts} product(s)</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount:</Text>
          <Text style={styles.totalValue}>${order.grandTotal.toFixed(2)}</Text>
        </View>
      </View>

      {/* Payment Method Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        
        <TouchableOpacity
          style={[styles.paymentOption, paymentMethod === 'card' && styles.paymentOptionSelected]}
          onPress={() => setPaymentMethod('card')}
        >
          <Ionicons name="card-outline" size={24} color={paymentMethod === 'card' ? '#007AFF' : '#666'} />
          <Text style={[styles.paymentOptionText, paymentMethod === 'card' && styles.paymentOptionTextSelected]}>
            Credit/Debit Card
          </Text>
          {paymentMethod === 'card' && <Ionicons name="checkmark-circle" size={24} color="#007AFF" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.paymentOption, paymentMethod === 'paypal' && styles.paymentOptionSelected]}
          onPress={() => setPaymentMethod('paypal')}
        >
          <Ionicons name="logo-paypal" size={24} color={paymentMethod === 'paypal' ? '#007AFF' : '#666'} />
          <Text style={[styles.paymentOptionText, paymentMethod === 'paypal' && styles.paymentOptionTextSelected]}>
            PayPal
          </Text>
          {paymentMethod === 'paypal' && <Ionicons name="checkmark-circle" size={24} color="#007AFF" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.paymentOption, paymentMethod === 'cash_on_delivery' && styles.paymentOptionSelected]}
          onPress={() => setPaymentMethod('cash_on_delivery')}
        >
          <Ionicons name="cash-outline" size={24} color={paymentMethod === 'cash_on_delivery' ? '#007AFF' : '#666'} />
          <Text style={[styles.paymentOptionText, paymentMethod === 'cash_on_delivery' && styles.paymentOptionTextSelected]}>
            Cash on Delivery
          </Text>
          {paymentMethod === 'cash_on_delivery' && <Ionicons name="checkmark-circle" size={24} color="#007AFF" />}
        </TouchableOpacity>
      </View>

      {/* Card Details (only show if card payment selected) */}
      {paymentMethod === 'card' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Card Details</Text>
          <Text style={styles.demoNote}>💡 Demo: Enter any 16-digit number</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Card Number"
            value={cardNumber}
            onChangeText={setCardNumber}
            keyboardType="numeric"
            maxLength={16}
          />
          
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="MM/YY"
              value={expiryDate}
              onChangeText={setExpiryDate}
              maxLength={5}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="CVV"
              value={cvv}
              onChangeText={setCvv}
              keyboardType="numeric"
              maxLength={3}
              secureTextEntry
            />
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Cardholder Name"
            value={cardholderName}
            onChangeText={setCardholderName}
            autoCapitalize="words"
          />
        </View>
      )}

      {/* Demo Info */}
      <View style={styles.demoInfo}>
        <Ionicons name="information-circle-outline" size={20} color="#007AFF" />
        <Text style={styles.demoInfoText}>
          Demo payment: 90% success rate, 2-second delay. Status updated locally only (no backend changes).
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title={processing ? 'Processing...' : `Pay $${order.grandTotal.toFixed(2)}`}
          onPress={handlePayment}
          loading={processing}
          disabled={processing}
        />
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={processing}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#4DA3FF',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1F2937',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '600',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F3D91',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    marginBottom: 12,
  },
  paymentOptionSelected: {
    borderColor: '#4DA3FF',
    backgroundColor: '#EAF4FF',
  },
  paymentOptionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  paymentOptionTextSelected: {
    color: '#1E6FD9',
    fontWeight: '600',
  },
  demoNote: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#DCE9F9',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
    color: '#1F2937',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  demoInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF3C7',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  demoInfoText: {
    marginLeft: 10,
    fontSize: 13,
    color: '#92400E',
    flex: 1,
    lineHeight: 18,
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  cancelButton: {
    marginTop: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
});

export default PaymentScreen;
