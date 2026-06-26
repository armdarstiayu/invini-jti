import { create } from 'zustand';

const getInitialState = () => {
  const storedUser = localStorage.getItem('user');
  const storedToken = localStorage.getItem('token');
  
  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken || null,
    isAuthenticated: !!storedToken
  };
};

const useAuthStore = create((set) => ({
  ...getInitialState(),

  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    
    set({
      user,
      token,
      isAuthenticated: true
    });
  },

  clearAuth: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    set({
      user: null,
      token: null,
      isAuthenticated: false
    });
  }
}));

export default useAuthStore;
