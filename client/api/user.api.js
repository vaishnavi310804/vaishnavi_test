import api from './axios';

export const getUserProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put('/users/profile', profileData);
  return response.data.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.put('/users/password', passwordData);
  return response.data; 
};
