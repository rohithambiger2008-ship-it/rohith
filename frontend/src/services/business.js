import api from './api';

export const businessService = {
  createBusiness: async (businessData) => {
    const response = await api.post('/businesses', businessData);
    return response.data;
  },

  getUserBusinesses: async () => {
    const response = await api.get('/businesses');
    return response.data;
  },

  getBusiness: async (businessId) => {
    const response = await api.get(`/businesses/${businessId}`);
    return response.data;
  },

  updateBusiness: async (businessId, updates) => {
    const response = await api.put(`/businesses/${businessId}`, updates);
    return response.data;
  },

  deleteBusiness: async (businessId) => {
    const response = await api.delete(`/businesses/${businessId}`);
    return response.data;
  },

  checkSlugAvailability: async (slug) => {
    const response = await api.get(`/businesses/check-slug/${slug}`);
    return response.data;
  },

  getPublicBusiness: async (slug) => {
    const response = await api.get(`/public/business/${slug}`);
    return response.data;
  },

  trackPageView: async (slug) => {
    const response = await api.post(`/public/business/${slug}/track-view`);
    return response.data;
  },

  trackWhatsAppClick: async (slug) => {
    const response = await api.post(`/public/business/${slug}/track-whatsapp-click`);
    return response.data;
  },

  createService: async (businessId, serviceData) => {
    const response = await api.post(`/services/${businessId}`, serviceData);
    return response.data;
  },

  getServices: async (businessId) => {
    const response = await api.get(`/services/${businessId}`);
    return response.data;
  },

  updateService: async (businessId, serviceId, updates) => {
    const response = await api.put(`/services/${businessId}/${serviceId}`, updates);
    return response.data;
  },

  deleteService: async (businessId, serviceId) => {
    const response = await api.delete(`/services/${businessId}/${serviceId}`);
    return response.data;
  },

  getAnalytics: async (businessId, days = 30) => {
    const response = await api.get(`/analytics/${businessId}?days=${days}`);
    return response.data;
  },

  getSubscription: async (businessId) => {
    const response = await api.get(`/subscriptions/${businessId}`);
    return response.data;
  },

  createSubscriptionOrder: async (businessId) => {
    const response = await api.post('/subscriptions/create-order', { businessId });
    return response.data;
  },

  verifyPayment: async (paymentData) => {
    const response = await api.post('/subscriptions/verify-payment', paymentData);
    return response.data;
  },
};
