import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { businessService } from '../services/business';

const Dashboard = () => {
  const { currentBusiness, refetchBusinesses } = useBusiness();
  const [activeTab, setActiveTab] = useState('overview');
  const [services, setServices] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [newService, setNewService] = useState({
    service_name: '',
    description: '',
    price: '',
    duration: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentBusiness) {
      navigate('/onboarding');
    } else {
      fetchServices();
      if (currentBusiness.plan === 'pro') {
        fetchAnalytics();
      }
    }
  }, [currentBusiness]);

  const fetchServices = async () => {
    if (!currentBusiness) return;
    try {
      const response = await businessService.getServices(currentBusiness.id);
      setServices(response.data.services);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchAnalytics = async () => {
    if (!currentBusiness) return;
    try {
      const response = await businessService.getAnalytics(currentBusiness.id);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const getWebsiteUrl = () => {
    const domain = import.meta.env.VITE_PLATFORM_DOMAIN || 'localhost:5173';
    return `http://${domain}/${currentBusiness?.website_slug}`;
  };

  const getWhatsAppLink = (service) => {
    const phone = currentBusiness?.whatsapp_number;
    const message = `Hi! I want to book ${service.service_name} for ₹${service.price}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await businessService.createService(currentBusiness.id, {
        ...newService,
        price: parseFloat(newService.price),
        duration: newService.duration ? parseInt(newService.duration) : null,
      });
      setNewService({ service_name: '', description: '', price: '', duration: '' });
      fetchServices();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add service');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    
    try {
      await businessService.deleteService(currentBusiness.id, serviceId);
      fetchServices();
    } catch (error) {
      alert('Failed to delete service');
    }
  };

  if (!currentBusiness) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-white shadow-lg min-h-screen">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
          </div>
          <nav className="px-4">
            {['overview', 'services', 'settings', 'subscription'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-3 rounded-lg mb-2 capitalize ${
                  activeTab === tab
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-8">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">{currentBusiness.business_name}</h1>
                <p className="text-gray-600">
                  {currentBusiness.category} in {currentBusiness.city}
                </p>
              </div>

              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Your Website</h2>
                <div className="flex items-center space-x-4">
                  <input
                    type="text"
                    value={getWebsiteUrl()}
                    readOnly
                    className="input-field flex-1"
                  />
                  <button
                    onClick={() => copyToClipboard(getWebsiteUrl())}
                    className="btn-secondary"
                  >
                    Copy
                  </button>
                  <a
                    href={getWebsiteUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Visit
                  </a>
                </div>
              </div>

              {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-2">Page Views</h3>
                    <p className="text-4xl font-bold text-primary-600">
                      {analytics.totals.total_page_views}
                    </p>
                  </div>
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-2">WhatsApp Clicks</h3>
                    <p className="text-4xl font-bold text-green-600">
                      {analytics.totals.total_whatsapp_clicks}
                    </p>
                  </div>
                </div>
              )}

              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Business Details</h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="font-medium text-gray-700">Phone</dt>
                    <dd className="text-gray-900">{currentBusiness.phone}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-700">WhatsApp</dt>
                    <dd className="text-gray-900">{currentBusiness.whatsapp_number}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-700">Address</dt>
                    <dd className="text-gray-900">{currentBusiness.address || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-700">Plan</dt>
                    <dd className="text-gray-900 capitalize">{currentBusiness.plan}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">Manage Services</h1>

              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Add New Service</h2>
                <form onSubmit={handleAddService} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Service Name *"
                      className="input-field"
                      value={newService.service_name}
                      onChange={(e) =>
                        setNewService({ ...newService, service_name: e.target.value })
                      }
                      required
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Price (₹) *"
                      className="input-field"
                      value={newService.price}
                      onChange={(e) =>
                        setNewService({ ...newService, price: e.target.value })
                      }
                      required
                    />
                    <input
                      type="number"
                      placeholder="Duration (minutes)"
                      className="input-field"
                      value={newService.duration}
                      onChange={(e) =>
                        setNewService({ ...newService, duration: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Description"
                      className="input-field"
                      value={newService.description}
                      onChange={(e) =>
                        setNewService({ ...newService, description: e.target.value })
                      }
                    />
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? 'Adding...' : 'Add Service'}
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Your Services</h2>
                {services.map((service) => (
                  <div key={service.id} className="card">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold">{service.service_name}</h3>
                        <p className="text-gray-600">{service.description}</p>
                        <p className="text-xl font-bold text-primary-600 mt-2">
                          ₹{service.price}
                          {service.duration && (
                            <span className="text-sm text-gray-600 ml-2">
                              ({service.duration} mins)
                            </span>
                          )}
                        </p>
                        <div className="mt-3">
                          <label className="text-sm font-medium text-gray-700">
                            WhatsApp Booking Link:
                          </label>
                          <div className="flex items-center space-x-2 mt-1">
                            <input
                              type="text"
                              value={getWhatsAppLink(service)}
                              readOnly
                              className="input-field flex-1 text-sm"
                            />
                            <button
                              onClick={() => copyToClipboard(getWhatsAppLink(service))}
                              className="btn-secondary text-sm"
                            >
                              Copy
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="text-red-600 hover:text-red-800 ml-4"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">Settings</h1>
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Business Information</h2>
                <p className="text-gray-600">
                  Contact support to update business information.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">Subscription</h1>
              <div className="card">
                <h2 className="text-xl font-semibold mb-2">Current Plan</h2>
                <p className="text-2xl font-bold capitalize mb-4">{currentBusiness.plan}</p>
                {currentBusiness.plan === 'free' && (
                  <div>
                    <p className="text-gray-600 mb-4">
                      Upgrade to Pro to unlock unlimited services and analytics
                    </p>
                    <button className="btn-primary">Upgrade to Pro - ₹999/month</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
