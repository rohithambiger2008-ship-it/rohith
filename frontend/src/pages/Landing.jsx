import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Globe, MessageCircle, BarChart3, CheckCircle, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Globe,
    title: 'Instant Website',
    description: 'Create a professional website in seconds with our AI-powered builder. No coding required.',
  },
  {
    icon: Zap,
    title: 'AI-Powered Content',
    description: 'Let AI generate your business tagline, description, and about us content automatically.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Booking',
    description: 'Let customers book services directly through WhatsApp with one click.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Track page views, WhatsApp clicks, and understand your customers better.',
  },
];

const FeatureCard = ({ feature, index }) => {
  const Icon = feature.icon;
  
  return (
    <div 
      className="card-hover p-6 animate-fade-in"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-primary-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
      <p className="text-gray-600">{feature.description}</p>
    </div>
  );
};

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">One-Click Business</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium">
              Login
            </Link>
            <Link to="/signup" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Build Your Business Website{' '}
              <span className="text-gradient">In One Click</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Perfect for salons, bakeries, gyms, clinics, and more. 
              Create a stunning website with instant booking and WhatsApp integration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="btn-primary text-lg px-8 py-3">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link to="#features" className="btn-outline text-lg px-8 py-3">
                Learn More
              </Link>
            </div>
          </div>

          <div className="mt-16 relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-primary-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Globe className="w-10 h-10 text-primary-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Your Website is Ready!</h3>
                <p className="text-gray-600">Get your custom business website in minutes</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="section-title mb-4">Everything You Need</h2>
              <p className="section-subtitle mx-auto">
                Powerful features to help your business grow online
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <FeatureCard key={index} feature={feature} index={index} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="section-title mb-4">Simple Pricing</h2>
              <p className="section-subtitle mx-auto">
                Choose the plan that works best for your business
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="card p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
                <div className="text-4xl font-bold text-gray-900 mb-4">
                  ₹0<span className="text-lg font-normal text-gray-500">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    'Up to 5 services',
                    'Basic website template',
                    'WhatsApp booking',
                    'Basic analytics',
                    'Platform branding',
                  ].map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/signup" className="btn-outline w-full">
                  Get Started Free
                </Link>
              </div>
              <div className="card p-8 border-2 border-primary-500 relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Pro</h3>
                <div className="text-4xl font-bold text-gray-900 mb-4">
                  ₹999<span className="text-lg font-normal text-gray-500">/year</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    'Unlimited services',
                    'Custom branding',
                    'Advanced analytics',
                    'Remove platform ads',
                    'Priority support',
                  ].map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-primary-600" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/signup" className="btn-primary w-full">
                  Upgrade to Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-primary text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Grow Your Business?
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Start building your professional website today
            </p>
            <Link to="/signup" className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Create Your Website
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">One-Click Business</span>
            </div>
            <p className="text-sm">
              © 2024 One-Click Business Builder. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
