import AsyncStorage from '@react-native-async-storage/async-storage';

const PAID_ORDERS_KEY = '@paid_orders';

/**
 * Check if an order has been marked as paid locally
 * @param {string} orderId - The order ID to check
 * @returns {Promise<object|null>} Payment info if paid, null otherwise
 */
export const getLocalPaymentStatus = async (orderId) => {
  try {
    const paidOrdersJson = await AsyncStorage.getItem(PAID_ORDERS_KEY);
    if (!paidOrdersJson) return null;
    
    const paidOrders = JSON.parse(paidOrdersJson);
    return paidOrders[orderId] || null;
  } catch (error) {
    console.error('Error getting local payment status:', error);
    return null;
  }
};

/**
 * Get all locally paid orders
 * @returns {Promise<object>} Object with orderIds as keys
 */
export const getAllPaidOrders = async () => {
  try {
    const paidOrdersJson = await AsyncStorage.getItem(PAID_ORDERS_KEY);
    return paidOrdersJson ? JSON.parse(paidOrdersJson) : {};
  } catch (error) {
    console.error('Error getting all paid orders:', error);
    return {};
  }
};

/**
 * Get the display status for an order (combines backend + local status)
 * @param {object} order - The order object from backend
 * @param {object|null} localPayment - Local payment info if exists
 * @returns {string} Display status
 */
export const getDisplayStatus = (order, localPayment) => {
  if (localPayment) {
    return localPayment.status || 'confirmed';
  }
  return order.status;
};

/**
 * Get the status color
 * @param {string} status - The status string
 * @returns {string} Color code
 */
export const getStatusColor = (status) => {
  const statusLower = status?.toLowerCase();
  switch (statusLower) {
    case 'pending': return 'orange';
    case 'confirmed': return '#4CAF50';
    case 'processing': return 'blue';
    case 'shipped': return 'purple';
    case 'delivered': return 'green';
    case 'cancelled': return 'red';
    default: return '#333';
  }
};
