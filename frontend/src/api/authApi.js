import axiosInstance from './axiosInstance';

export const authApi = {
  login: async (email, password) => {
    const response = await axiosInstance.post('/login', { email, password });
    return response.data;
  },
  
  logout: async () => {
    const response = await axiosInstance.post('/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await axiosInstance.get('/me');
    return response.data;
  }
};
