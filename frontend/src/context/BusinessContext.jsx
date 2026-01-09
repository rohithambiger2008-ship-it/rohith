import React, { createContext, useContext, useState, useCallback } from 'react';
import { businessService, serviceService, subscriptionService } from '../services/business';

const BusinessContext = createContext(null);

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within BusinessProvider');
  }
  return context;
};

export const BusinessProvider = ({ children }) => {
  const [businesses, setBusinesses] = useState([]);
  const [currentBusiness, setCurrentBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      const response = await businessService.getMyBusinesses();
      setBusinesses(response.data.businesses);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load businesses');
    } finally {
      setLoading(false);
    }
  }, []);

  const selectBusiness = useCallback(async (businessId) => {
    try {
      setLoading(true);
      const [businessRes, servicesRes, subscriptionRes] = await Promise.all([
        businessService.getBusiness(businessId),
        serviceService.getServices(businessId),
        subscriptionService.getSubscription(businessId),
      ]);

      setCurrentBusiness(businessRes.data.business);
      setServices(servicesRes.data.services);
      setSubscription(subscriptionRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load business data');
    } finally {
      setLoading(false);
    }
  }, []);

  const createBusiness = async (formData) => {
    try {
      setLoading(true);
      const response = await businessService.createBusiness(formData);
      await loadBusinesses();
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create business';
      setError(message);
      return { success: false, message };
    }
  };

  const updateBusiness = async (businessId, formData) => {
    try {
      setLoading(true);
      const response = await businessService.updateBusiness(businessId, formData);
      setCurrentBusiness(response.data.business);
      await loadBusinesses();
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update business';
      setError(message);
      return { success: false, message };
    }
  };

  const addService = async (businessId, serviceData) => {
    try {
      const response = await serviceService.createService(businessId, serviceData);
      setServices((prev) => [...prev, response.data.service]);
      return { success: true, service: response.data.service };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to add service';
      return { success: false, message };
    }
  };

  const updateService = async (businessId, serviceId, serviceData) => {
    try {
      const response = await serviceService.updateService(businessId, serviceId, serviceData);
      setServices((prev) =>
        prev.map((s) => (s.id === serviceId ? response.data.service : s))
      );
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update service';
      return { success: false, message };
    }
  };

  const deleteService = async (businessId, serviceId) => {
    try {
      await serviceService.deleteService(businessId, serviceId);
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete service';
      return { success: false, message };
    }
  };

  const value = {
    businesses,
    currentBusiness,
    services,
    subscription,
    loading,
    error,
    loadBusinesses,
    selectBusiness,
    createBusiness,
    updateBusiness,
    addService,
    updateService,
    deleteService,
    setCurrentBusiness,
    setServices,
    clearError: () => setError(null),
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
};

export default BusinessContext;
