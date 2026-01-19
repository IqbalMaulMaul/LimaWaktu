import api from './axios';

// ==================== AUTH SERVICES ====================
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
    }
    return response.data;
  },

  logout: async () => {
    await api.post('/logout');
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },

  getToken: () => localStorage.getItem('token'),
};

// ==================== MENU SERVICES ====================
export const menuAPI = {
  // Get all menus
  getAll: async () => {
    const response = await api.get('/menus');
    return response.data;
  },

  // Get single menu
  getById: async (id) => {
    const response = await api.get(`/menus/${id}`);
    return response.data;
  },

  // Create new menu
  create: async (menuData) => {
    const response = await api.post('/menus', menuData);
    return response.data;
  },

  // Update menu
  update: async (id, menuData) => {
    const response = await api.put(`/menus/${id}`, menuData);
    return response.data;
  },

  // Delete menu
  delete: async (id) => {
    const response = await api.delete(`/menus/${id}`);
    return response.data;
  },
};

// ==================== TRANSACTION SERVICES ====================
export const transactionAPI = {
  // Get all transactions
  getAll: async () => {
    const response = await api.get('/transactions');
    return response.data;
  },

  // Create new transaction
  create: async (items, paid = 0) => {
    const response = await api.post('/transactions', { items, paid });
    return response.data;
  },

  // Get single transaction
  getById: async (id) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },
};

// Initialize token on app start
const token = localStorage.getItem('token');
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export default api;
