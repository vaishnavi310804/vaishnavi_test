import api from './axios';

export const getProducts = async () => {
  const response = await api.get('/products');
  return response.data.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data.data;
};

export const searchProducts = async (query) => {
  const response = await api.get(`/products/search?q=${query}`);
  return response.data.data;
};

export const getProductsByCategory = async (category) => {
  const response = await api.get(`/products/category/${category}`);
  return response.data.data;
};

export const getCategories = async () => {
  const response = await api.get('/products/categories');
  return response.data.data;
};

export const getBrands = async () => {
  const response = await api.get('/products/brands');
  return response.data.data;
};
