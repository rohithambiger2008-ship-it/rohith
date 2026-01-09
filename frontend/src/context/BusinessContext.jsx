import { createContext, useState, useContext, useEffect } from 'react';
import { businessService } from '../services/business';
import { useAuth } from './AuthContext';

const BusinessContext = createContext(null);

export const BusinessProvider = ({ children }) => {
  const [businesses, setBusinesses] = useState([]);
  const [currentBusiness, setCurrentBusiness] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchBusinesses = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const response = await businessService.getUserBusinesses();
      setBusinesses(response.data.businesses);
      if (response.data.businesses.length > 0) {
        setCurrentBusiness(response.data.businesses[0]);
      }
    } catch (error) {
      console.error('Error fetching businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, [isAuthenticated]);

  const value = {
    businesses,
    currentBusiness,
    setCurrentBusiness,
    loading,
    refetchBusinesses: fetchBusinesses,
  };

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
