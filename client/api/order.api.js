import api from './axios';

export const createOrder = async (orderData) => {
  try {
    const response = await api.post('/orders', orderData);
    return response.data.data;
  } catch (error) {
    console.error('API createOrder error:', error.response?.data || error.message);
    throw error;
  }
};

export const getOrders = async () => {
  const response = await api.get('/orders');
  return response.data.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data.data;
};

export const cancelOrder = async (id) => {
  try {
    console.log('Cancelling order:', id);
    const response = await api.put(`/orders/${id}/cancel`);
    console.log('Cancel order response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API cancelOrder error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    throw error;
  }
};
