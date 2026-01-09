import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { publicService } from '../services/business';
import { 
  Phone, MessageCircle, MapPin, Clock, ArrowLeft, 
  ExternalLink, Loader2, Sparkles
} from 'lucide-react';

const PublicWebsite = () => {
  const { slug } = useParams();
  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadBusiness = async () => {
      try {
        setLoading(true);
        const response = await publicService.getPublicBusiness(slug);
        setBusiness(response.data.business);
        setServices(response.data.services);
        
        await publicService.trackView(slug);
      } catch (err) {
        setError(err.response?.data?.message || 'Business not found');
      } finally {
        setLoading(false);
      }
    };

    loadBusiness();
  }, [slug]);

  const handleWhatsAppClick = async (service) => {
    await publicService.trackWhatsAppClick(slug);
    window.open(service.whatsappLink, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
          <p className="text-gray-600">{error || 'Business not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-primary text-white">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {business.logoUrl && (
            <img 
              src={`${import.meta.env.VITE_API_URL || ''}${business.logoUrl}`}
              alt={business.businessName}
              className="w-24 h-24 rounded-xl object-cover mb-4"
            />
          )}
          <h1 className="text-4xl font-bold mb-2">{business.businessName}</h1>
          {business.tagline && (
            <p className="text-xl text-white/80 mb-4">{business.tagline}</p>
          )}
          <div className="flex flex-wrap gap-4">
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span>{business.phone}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-6 py-3 overflow-x-auto">
            <a href="#about" className="text-gray-600 hover:text-primary-600 whitespace-nowrap">About</a>
            <a href="#services" className="text-gray-600 hover:text-primary-600 whitespace-nowrap">Services</a>
            <a href="#location" className="text-gray-600 hover:text-primary-600 whitespace-nowrap">Location</a>
            <a href="#contact" className="text-gray-600 hover:text-primary-600 whitespace-nowrap">Contact</a>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* About Section */}
        <section id="about" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About Us</h2>
          {business.description && (
            <p className="text-gray-600 leading-relaxed mb-4">{business.description}</p>
          )}
          {business.aboutUs && (
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-600 leading-relaxed">{business.aboutUs}</p>
            </div>
          )}
        </section>

        {/* Services Section */}
        <section id="services" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Services</h2>
          {services.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {services.map((service) => (
                <div key={service.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{service.service_name}</h3>
                      {service.description && (
                        <p className="text-gray-600 text-sm mt-1">{service.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary-600">₹{service.price}</p>
                      {service.duration && (
                        <p className="text-sm text-gray-500 flex items-center gap-1 justify-end">
                          <Clock className="w-3 h-3" />
                          {service.duration}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleWhatsAppClick(service)}
                    className="w-full btn bg-green-500 hover:bg-green-600 text-white mt-4"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Book on WhatsApp
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No services available</p>
          )}
        </section>

        {/* Location Section */}
        {business.address && (
          <section id="location" className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Location</h2>
            <div className="card p-6">
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="w-6 h-6 text-primary-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-gray-900">{business.address}</p>
                  <p className="text-gray-500">{business.city}</p>
                </div>
              </div>
              <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                <p className="text-gray-500">Map preview</p>
              </div>
            </div>
          </section>
        )}

        {/* Contact Section */}
        <section id="contact" className="card p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Phone className="w-6 h-6 text-primary-600" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{business.phone}</p>
                </div>
              </a>
            )}
            {business.whatsappNumber && (
              <a
                href={`https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <MessageCircle className="w-6 h-6 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">WhatsApp</p>
                  <p className="font-medium text-gray-900">{business.whatsappNumber}</p>
                </div>
              </a>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="mb-2">{business.businessName}</p>
          <p className="text-sm">
            Powered by{' '}
            <a href="/" className="text-primary-400 hover:text-primary-300">
              One-Click Business Builder
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PublicWebsite;
