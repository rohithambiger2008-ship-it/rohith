import api from '../services/api';

export const authService = {
  async signup(email, password, confirmPassword) {
    const response = await api.post('/auth/signup', {
      email,
      password,
      confirmPassword,
    });
    return response.data;
  },

  async login(email, password, rememberMe = false) {
    const response = await api.post('/auth/login', {
      email,
      password,
      rememberMe,
    });
    return response.data;
  },

  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  async refreshToken(refreshToken) {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  async requestPasswordReset(email) {
    const response = await api.post('/auth/password-reset', { email });
    return response.data;
  },

  async resetPassword(token, password) {
    const response = await api.post(`/auth/password-reset/${token}`, { password });
    return response.data;
  },
};
