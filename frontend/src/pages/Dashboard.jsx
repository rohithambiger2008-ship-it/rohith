import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBusiness } from '../context/BusinessContext';
import { 
  LayoutDashboard, Scissors, Settings, CreditCard, LogOut, 
  ExternalLink, Copy, Plus, Edit2, Trash2, BarChart3, 
  Phone, MessageCircle, MapPin, Globe, Eye, MousePointer,
  ChevronDown, Check, AlertCircle, Loader2
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { businesses, loadBusinesses, currentBusiness, selectBusiness, services, loading } = useBusiness();
  const { businessId } = useParams();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedLink, setCopiedLink] = useState(null);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  useEffect(() => {
    if (businesses.length > 0 && !currentBusiness) {
      if (businessId) {
        selectBusiness(businessId);
      } else {
        selectBusiness(businesses[0].id);
      }
    }
  }, [businesses, businessId, currentBusiness, selectBusiness]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(type);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const getWebsiteUrl = () => {
    if (!currentBusiness) return '';
    return `https://${currentBusiness.website_slug}.${import.meta.env.VITE_PLATFORM_DOMAIN || 'localhost:5173'}`;
  };

  if (loading && !currentBusiness) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          <span>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (!currentBusiness) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="card p-8 max-w-md w-full text-center">
          <Globe className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Business Yet</h2>
          <p className="text-gray-600 mb-6">Create your first business website to get started</p>
          <Link to="/onboarding" className="btn-primary">
            Create Your Website
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'services', label: 'Services', icon: Scissors },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-200 flex flex-col`}>
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <Globe className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <h2 className="font-bold text-gray-900 truncate">One-Click Business</h2>
                <p className="text-xs text-gray-500">Dashboard</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <li key={tab.id}>
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span className="font-medium">{tab.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentBusiness.business_name}</h1>
              <p className="text-gray-500">{currentBusiness.category} • {currentBusiness.city}</p>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronDown className={`w-5 h-5 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
            </button>
          </div>
        </header>

        <div className="p-6">
          {activeTab === 'overview' && (
            <OverviewTab 
              currentBusiness={currentBusiness} 
              services={services}
              copyToClipboard={copyToClipboard}
              copiedLink={copiedLink}
              getWebsiteUrl={getWebsiteUrl}
            />
          )}

          {activeTab === 'services' && (
            <ServicesTab 
              currentBusiness={currentBusiness} 
              services={services}
              copyToClipboard={copyToClipboard}
              copiedLink={copiedLink}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab currentBusiness={currentBusiness} />
          )}

          {activeTab === 'subscription' && (
            <SubscriptionTab currentBusiness={currentBusiness} />
          )}
        </div>
      </main>
    </div>
  );
};

const OverviewTab = ({ currentBusiness, services, copyToClipboard, copiedLink, getWebsiteUrl }) => {
  const totalViews = currentBusiness.analytics?.totalViews || 0;
  const totalClicks = currentBusiness.analytics?.totalClicks || 0;

  const websiteUrl = getWebsiteUrl();

  return (
    <div className="space-y-6">
      {/* Website Link Card */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Website</h2>
        <div className="flex items-center gap-4">
          <div className="flex-1 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Globe className="w-4 h-4" />
              <span>Website URL</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-primary-600 font-medium truncate">{websiteUrl}</code>
              <button
                onClick={() => copyToClipboard(websiteUrl, 'website')}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                title="Copy link"
              >
                {copiedLink === 'website' ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <Copy className="w-5 h-5 text-gray-500" />
                )}
              </button>
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                title="Open website"
              >
                <ExternalLink className="w-5 h-5 text-gray-500" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Page Views</p>
              <p className="text-3xl font-bold text-gray-900">{totalViews.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">WhatsApp Clicks</p>
              <p className="text-3xl font-bold text-gray-900">{totalClicks.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {currentBusiness.phone && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium text-gray-900">{currentBusiness.phone}</p>
              </div>
            </div>
          )}
          {currentBusiness.whatsapp_number && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <MessageCircle className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">WhatsApp</p>
                <p className="font-medium text-gray-900">{currentBusiness.whatsapp_number}</p>
              </div>
            </div>
          )}
          {currentBusiness.address && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg md:col-span-2">
              <MapPin className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium text-gray-900">{currentBusiness.address}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Services Preview */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Services ({services.length})</h2>
        </div>
        {services.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.slice(0, 6).map((service) => (
              <div key={service.id} className="p-4 border border-gray-200 rounded-lg">
                <h3 className="font-medium text-gray-900">{service.service_name}</h3>
                <p className="text-primary-600 font-semibold">₹{service.price}</p>
                {service.duration && (
                  <p className="text-sm text-gray-500">{service.duration}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No services added yet</p>
        )}
      </div>
    </div>
  );
};

const ServicesTab = ({ currentBusiness, services, copyToClipboard, copiedLink }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const handleWhatsAppCopy = (service) => {
    const phone = currentBusiness.whatsapp_number || currentBusiness.phone;
    const message = `Hi ${currentBusiness.business_name}, I want to book ${service.service_name} for ₹${service.price}`;
    const link = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    copyToClipboard(link, `service-${service.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Manage Services</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Service
        </button>
      </div>

      {services.length > 0 ? (
        <div className="space-y-4">
          {services.map((service) => (
            <div key={service.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{service.service_name}</h3>
                    <span className="text-primary-600 font-semibold">₹{service.price}</span>
                  </div>
                  {service.description && (
                    <p className="text-gray-600 mb-2">{service.description}</p>
                  )}
                  {service.duration && (
                    <p className="text-sm text-gray-500">Duration: {service.duration}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleWhatsAppCopy(service)}
                    className="btn-secondary text-sm"
                  >
                    {copiedLink === `service-${service.id}` ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-4 h-4" /> Copied
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Copy className="w-4 h-4" /> WhatsApp Link
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setEditingService(service)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Edit2 className="w-5 h-5 text-gray-500" />
                  </button>
                  <button className="p-2 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Scissors className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Services Yet</h3>
          <p className="text-gray-500 mb-4">Add your first service to start accepting bookings</p>
          <button onClick={() => setShowAddModal(true)} className="btn-primary">
            <Plus className="w-5 h-5 mr-2" />
            Add Service
          </button>
        </div>
      )}
    </div>
  );
};

const SettingsTab = ({ currentBusiness }) => {
  const [formData, setFormData] = useState({
    businessName: currentBusiness.business_name,
    category: currentBusiness.category,
    city: currentBusiness.city,
    phone: currentBusiness.phone,
    whatsappNumber: currentBusiness.whatsapp_number,
    address: currentBusiness.address || '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Business Settings</h2>

      <div className="card p-6">
        <form className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="label">Business Name</label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="label">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="input">
                <option value="Salon">Salon</option>
                <option value="Bakery">Bakery</option>
                <option value="Gym">Gym</option>
                <option value="Shop">Shop</option>
                <option value="Tutor">Tutor</option>
                <option value="Clinic">Clinic</option>
                <option value="Restaurant">Restaurant</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="label">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="label">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="label">WhatsApp Number</label>
              <input
                type="tel"
                name="whatsappNumber"
                value={formData.whatsappNumber}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="input"
              rows="3"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SubscriptionTab = ({ currentBusiness }) => {
  const isPro = currentBusiness.plan === 'pro';

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Subscription</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className={`card p-6 border-2 ${!isPro ? 'border-primary-500' : ''}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Free Plan</h3>
            {!isPro && <span className="badge-primary">Current</span>}
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-4">
            ₹0<span className="text-lg font-normal text-gray-500">/month</span>
          </div>
          <ul className="space-y-3 mb-6">
            {['Up to 5 services', 'Basic analytics', 'Platform branding', 'WhatsApp booking'].map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
          {isPro && <button className="btn-outline w-full">Downgrade to Free</button>}
        </div>

        <div className={`card p-6 border-2 ${isPro ? 'border-primary-500' : ''}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Pro Plan</h3>
            {isPro && <span className="badge-primary">Current</span>}
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-4">
            ₹999<span className="text-lg font-normal text-gray-500">/year</span>
          </div>
          <ul className="space-y-3 mb-6">
            {['Unlimited services', 'Advanced analytics', 'Custom branding', 'Remove platform ads', 'Priority support'].map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
          {!isPro && <button className="btn-primary w-full">Upgrade to Pro</button>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
