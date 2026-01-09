import api from '../services/api';

export const businessService = {
  async getMyBusinesses() {
    const response = await api.get('/businesses');
    return response.data;
  },

  async createBusiness(formData) {
    const response = await api.post('/businesses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async getBusiness(businessId) {
    const response = await api.get(`/businesses/${businessId}`);
    return response.data;
  },

  async updateBusiness(businessId, formData) {
    const response = await api.put(`/businesses/${businessId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async deleteBusiness(businessId) {
    const response = await api.delete(`/businesses/${businessId}`);
    return response.data;
  },

  async checkSlug(slug) {
    const response = await api.get(`/businesses/check-slug/${slug}`);
    return response.data;
  },

  async getAnalytics(businessId, days = 30) {
    const response = await api.get(`/businesses/${businessId}/analytics`, {
      params: { days },
    });
    return response.data;
  },
};

export const serviceService = {
  async getServices(businessId) {
    const response = await api.get(`/businesses/${businessId}/services`);
    return response.data;
  },

  async createService(businessId, serviceData) {
    const response = await api.post(`/businesses/${businessId}/services`, serviceData);
    return response.data;
  },

  async updateService(businessId, serviceId, serviceData) {
    const response = await api.put(`/businesses/${businessId}/services/${serviceId}`, serviceData);
    return response.data;
  },

  async deleteService(businessId, serviceId) {
    const response = await api.delete(`/businesses/${businessId}/services/${serviceId}`);
    return response.data;
  },

  async getWhatsAppLink(serviceId) {
    const response = await api.get(`/businesses/services/${serviceId}/whatsapp-link`);
    return response.data;
  },
};

export const subscriptionService = {
  async getPlans() {
    const response = await api.get('/subscriptions/plans');
    return response.data;
  },

  async createOrder(businessId, planType) {
    const response = await api.post('/subscriptions/create-order', {
      businessId,
      planType,
    });
    return response.data;
  },

  async verifyPayment(businessId, paymentId, orderId, signature, planType) {
    const response = await api.post('/subscriptions/verify-payment', {
      businessId,
      paymentId,
      orderId,
      signature,
      planType,
    });
    return response.data;
  },

  async getSubscription(businessId) {
    const response = await api.get(`/subscriptions/${businessId}`);
    return response.data;
  },

  async cancelSubscription(businessId) {
    const response = await api.post(`/subscriptions/${businessId}/cancel`);
    return response.data;
  },

  async getHistory(businessId) {
    const response = await api.get(`/subscriptions/${businessId}/history`);
    return response.data;
  },
};

export const publicService = {
  async getPublicBusiness(slug) {
    const response = await api.get(`/public/business/${slug}`);
    return response.data;
  },

  async trackView(slug) {
    const response = await api.post(`/public/business/${slug}/track-view`);
    return response.data;
  },

  async trackWhatsAppClick(slug) {
    const response = await api.post(`/public/business/${slug}/track-whatsapp-click`);
    return response.data;
  },
};
