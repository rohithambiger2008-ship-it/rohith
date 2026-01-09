import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { businessService } from '../services/business';

const CATEGORIES = ['Salon', 'Bakery', 'Gym', 'Shop', 'Tutor', 'Clinic', 'Spa', 'Restaurant', 'Other'];

const Onboarding = () => {
  const [formData, setFormData] = useState({
    business_name: '',
    category: '',
    city: '',
    phone: '',
    whatsapp_number: '',
    address: '',
    logo_url: '',
  });
  const [services, setServices] = useState([
    { service_name: '', description: '', price: '', duration: '' },
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleServiceChange = (index, field, value) => {
    const newServices = [...services];
    newServices[index][field] = value;
    setServices(newServices);
  };

  const addService = () => {
    setServices([
      ...services,
      { service_name: '', description: '', price: '', duration: '' },
    ]);
  };

  const removeService = (index) => {
    if (services.length > 1) {
      const newServices = services.filter((_, i) => i !== index);
      setServices(newServices);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validServices = services.filter(
      (service) => service.service_name && service.price
    );

    if (validServices.length === 0) {
      setError('Please add at least one service with name and price');
      return;
    }

    try {
      setLoading(true);
      await businessService.createBusiness({
        ...formData,
        services: validServices.map(s => ({
          ...s,
          price: parseFloat(s.price),
          duration: s.duration ? parseInt(s.duration) : null,
        })),
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Set Up Your Business</h2>
          <p className="mt-2 text-gray-600">Fill in your business details to create your website</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Name *
              </label>
              <input
                type="text"
                name="business_name"
                required
                className="input-field"
                value={formData.business_name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                name="category"
                required
                className="input-field"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                name="city"
                required
                className="input-field"
                value={formData.city}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                required
                className="input-field"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                name="whatsapp_number"
                required
                className="input-field"
                placeholder="With country code (e.g., 919876543210)"
                value={formData.whatsapp_number}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Logo URL (optional)
              </label>
              <input
                type="url"
                name="logo_url"
                className="input-field"
                value={formData.logo_url}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <textarea
              name="address"
              rows="3"
              className="input-field"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div className="border-t pt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Services</h3>
              <button
                type="button"
                onClick={addService}
                className="btn-secondary"
              >
                + Add Service
              </button>
            </div>

            <div className="space-y-4">
              {services.map((service, index) => (
                <div key={index} className="border rounded-lg p-4 relative">
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeService(index)}
                      className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Service Name *
                      </label>
                      <input
                        type="text"
                        className="input-field"
                        value={service.service_name}
                        onChange={(e) =>
                          handleServiceChange(index, 'service_name', e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="input-field"
                        value={service.price}
                        onChange={(e) =>
                          handleServiceChange(index, 'price', e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Duration (minutes)
                      </label>
                      <input
                        type="number"
                        className="input-field"
                        value={service.duration}
                        onChange={(e) =>
                          handleServiceChange(index, 'duration', e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        className="input-field"
                        value={service.description}
                        onChange={(e) =>
                          handleServiceChange(index, 'description', e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Creating your business...' : 'Create Business'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
