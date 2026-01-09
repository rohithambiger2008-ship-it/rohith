import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { businessService } from '../services/business';

const PublicWebsite = () => {
  const { slug } = useParams();
  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBusinessData();
  }, [slug]);

  const fetchBusinessData = async () => {
    try {
      const response = await businessService.getPublicBusiness(slug);
      setBusiness(response.data.business);
      setServices(response.data.services);
      
      await businessService.trackPageView(slug);
    } catch (err) {
      setError('Business not found');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppClick = async (service) => {
    try {
      await businessService.trackWhatsAppClick(slug);
    } catch (error) {
      console.error('Failed to track click:', error);
    }
    
    const phone = business.whatsapp_number;
    const message = `Hi! I want to book ${service.service_name} for ₹${service.price}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCall = () => {
    window.location.href = `tel:${business.phone}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Business Not Found</h1>
          <p className="text-gray-600">The business you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-4">
            {business.logo_url && (
              <img
                src={business.logo_url}
                alt={business.business_name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{business.business_name}</h1>
              {business.tagline && (
                <p className="text-lg text-primary-600">{business.tagline}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {business.about_us && (
          <section className="mb-12">
            <div className="card">
              <h2 className="text-2xl font-bold mb-4">About Us</h2>
              <p className="text-gray-700 leading-relaxed">{business.about_us}</p>
            </div>
          </section>
        )}

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div key={service.id} className="card hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-semibold mb-2">{service.service_name}</h3>
                {service.description && (
                  <p className="text-gray-600 mb-4">{service.description}</p>
                )}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary-600">
                    ₹{service.price}
                  </span>
                  {service.duration && (
                    <span className="text-sm text-gray-600">{service.duration} mins</span>
                  )}
                </div>
                <button
                  onClick={() => handleWhatsAppClick(service)}
                  className="btn-primary w-full flex items-center justify-center space-x-2"
                >
                  <span>📱</span>
                  <span>Book on WhatsApp</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Contact Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Phone</h3>
                <p className="text-gray-900 mb-4">{business.phone}</p>
                <button onClick={handleCall} className="btn-secondary">
                  📞 Call Now
                </button>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">WhatsApp</h3>
                <p className="text-gray-900 mb-4">{business.whatsapp_number}</p>
                <button
                  onClick={() => window.open(`https://wa.me/${business.whatsapp_number}`, '_blank')}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                >
                  💬 Chat on WhatsApp
                </button>
              </div>
            </div>
            {business.address && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-700 mb-2">Address</h3>
                <p className="text-gray-900">{business.address}</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            {business.business_name} - {business.category} in {business.city}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Powered by One-Click Business Builder
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PublicWebsite;
