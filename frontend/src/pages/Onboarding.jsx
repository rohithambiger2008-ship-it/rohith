import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBusiness } from '../context/BusinessContext';
import { X, Plus, Trash2, Sparkles, Globe, MapPin, Phone, MessageCircle, Building, Loader2 } from 'lucide-react';

const categories = [
  'Salon',
  'Bakery',
  'Gym',
  'Shop',
  'Tutor',
  'Clinic',
  'Restaurant',
  'Cafe',
  'Spa',
  'Other',
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createBusiness, businesses, loading: businessLoading } = useBusiness();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generatingAI, setGeneratingAI] = useState(false);
  
  const [formData, setFormData] = useState({
    businessName: '',
    category: '',
    city: '',
    phone: '',
    whatsappNumber: '',
    address: '',
    logo: null,
    services: [{ serviceName: '', description: '', price: '', duration: '' }],
    userInput: '',
  });

  const [aiContent, setAiContent] = useState({
    tagline: '',
    aboutUs: '',
    description: '',
  });

  useEffect(() => {
    if (businesses && businesses.length > 0) {
      navigate('/dashboard');
    }
  }, [businesses, navigate]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setError(null);
  };

  const handleServiceChange = (index, e) => {
    const { name, value } = e.target;
    const newServices = [...formData.services];
    newServices[index] = { ...newServices[index], [name]: value };
    setFormData((prev) => ({ ...prev, services: newServices }));
  };

  const addService = () => {
    setFormData((prev) => ({
      ...prev,
      services: [...prev.services, { serviceName: '', description: '', price: '', duration: '' }],
    }));
  };

  const removeService = (index) => {
    if (formData.services.length > 1) {
      setFormData((prev) => ({
        ...prev,
        services: prev.services.filter((_, i) => i !== index),
      }));
    }
  };

  const generateAIContent = async () => {
    if (!formData.businessName || !formData.category || !formData.city) {
      setError('Please fill in business name, category, and city first');
      return;
    }

    setGeneratingAI(true);
    try {
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'all',
          businessName: formData.businessName,
          category: formData.category,
          city: formData.city,
          userInput: formData.userInput,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAiContent(data.data);
        setStep(2);
      }
    } catch (err) {
      console.error('AI generation error:', err);
      setError('Failed to generate AI content. Please try again.');
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const filteredServices = formData.services.filter(
      (s) => s.serviceName && s.price !== ''
    );

    const data = new FormData();
    data.append('businessName', formData.businessName);
    data.append('category', formData.category);
    data.append('city', formData.city);
    data.append('phone', formData.phone);
    data.append('whatsappNumber', formData.whatsappNumber);
    data.append('address', formData.address);
    data.append('userInput', formData.userInput);
    data.append('services', JSON.stringify(filteredServices));
    data.append('tagline', aiContent.tagline);
    data.append('aboutUs', aiContent.aboutUs);
    data.append('description', aiContent.description);
    
    if (formData.logo) {
      data.append('logo', formData.logo);
    }

    const result = await createBusiness(data);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Failed to create business');
    }

    setLoading(false);
  };

  if (businessLoading && !formData.businessName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Your Business Website</h1>
          <p className="text-gray-600 mt-2">Tell us about your business and we'll create your website</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-8">
              <div className="flex items-center justify-center gap-2 mb-6">
                {['Business Info', 'AI Content', 'Services'].map((label, index) => (
                  <div key={label} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step > index + 1 ? 'bg-green-500 text-white' :
                      step === index + 1 ? 'bg-primary-600 text-white' :
                      'bg-gray-200 text-gray-600'
                    }`}>
                      {step > index + 1 ? '✓' : index + 1}
                    </div>
                    {index < 2 && (
                      <div className={`w-16 h-1 mx-2 ${step > index + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Business Information</h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="label">Business Name *</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        className="input pl-10"
                        placeholder="e.g., Fresh Cuts Salon"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="input"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">City *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="input pl-10"
                        placeholder="e.g., Mumbai"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="input pl-10"
                        placeholder="9876543210"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">WhatsApp Number</label>
                    <div className="relative">
                      <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        name="whatsappNumber"
                        value={formData.whatsappNumber}
                        onChange={handleChange}
                        className="input pl-10"
                        placeholder="Same as phone if empty"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">Logo (optional)</label>
                    <input
                      type="file"
                      name="logo"
                      onChange={handleChange}
                      accept="image/*"
                      className="input file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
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
                    rows="2"
                    placeholder="Full address of your business"
                  />
                </div>

                <button
                  type="button"
                  onClick={generateAIContent}
                  disabled={generatingAI || !formData.businessName || !formData.category || !formData.city}
                  className="btn-accent w-full py-3"
                >
                  {generatingAI ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating AI content...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Generate AI Content & Continue
                    </span>
                  )}
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">AI-Generated Content</h2>

                <div>
                  <label className="label">Additional Details (optional)</label>
                  <textarea
                    name="userInput"
                    value={formData.userInput}
                    onChange={handleChange}
                    className="input"
                    rows="3"
                    placeholder="Tell us more about your business, special offers, unique features..."
                  />
                </div>

                <div className="grid gap-4">
                  <div>
                    <label className="label">Tagline</label>
                    <input
                      type="text"
                      value={aiContent.tagline}
                      onChange={(e) => setAiContent((prev) => ({ ...prev, tagline: e.target.value }))}
                      className="input"
                      placeholder="AI generated tagline"
                    />
                  </div>

                  <div>
                    <label className="label">Description</label>
                    <textarea
                      value={aiContent.description}
                      onChange={(e) => setAiContent((prev) => ({ ...prev, description: e.target.value }))}
                      className="input"
                      rows="3"
                      placeholder="AI generated description"
                    />
                  </div>

                  <div>
                    <label className="label">About Us</label>
                    <textarea
                      value={aiContent.aboutUs}
                      onChange={(e) => setAiContent((prev) => ({ ...prev, aboutUs: e.target.value }))}
                      className="input"
                      rows="4"
                      placeholder="AI generated about us"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary flex-1"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="btn-primary flex-1"
                  >
                    Continue to Services
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Services</h2>

                {formData.services.map((service, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg relative">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="label">Service Name *</label>
                        <input
                          type="text"
                          name="serviceName"
                          value={service.serviceName}
                          onChange={(e) => handleServiceChange(index, e)}
                          className="input"
                          placeholder="e.g., Haircut"
                        />
                      </div>
                      <div>
                        <label className="label">Price (₹) *</label>
                        <input
                          type="number"
                          name="price"
                          value={service.price}
                          onChange={(e) => handleServiceChange(index, e)}
                          className="input"
                          placeholder="500"
                          min="0"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="label">Description</label>
                        <input
                          type="text"
                          name="description"
                          value={service.description}
                          onChange={(e) => handleServiceChange(index, e)}
                          className="input"
                          placeholder="What's included in this service"
                        />
                      </div>
                      <div>
                        <label className="label">Duration (optional)</label>
                        <input
                          type="text"
                          name="duration"
                          value={service.duration}
                          onChange={(e) => handleServiceChange(index, e)}
                          className="input"
                          placeholder="e.g., 30 min"
                        />
                      </div>
                    </div>
                    {formData.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeService(index)}
                        className="absolute top-2 right-2 p-1 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addService}
                  className="btn-secondary w-full"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Another Service
                </button>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn-secondary flex-1"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating Website...
                      </span>
                    ) : (
                      'Create My Website'
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
