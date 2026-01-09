import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">
              Launch Your Business Website in Minutes
            </h1>
            <p className="text-xl mb-8 text-primary-100">
              AI-powered website creation, instant booking system, and WhatsApp integration for small businesses
            </p>
            <div className="flex justify-center space-x-4">
              <Link to="/signup" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
                Get Started Free
              </Link>
              <Link to="/login" className="bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-800 transition">
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold mb-2">AI-Powered Content</h3>
              <p className="text-gray-600">
                Automatically generate professional content for your business using AI
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">Instant Website</h3>
              <p className="text-gray-600">
                Create and launch your professional website in under 5 minutes
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold mb-2">WhatsApp Booking</h3>
              <p className="text-gray-600">
                Integrated WhatsApp booking system for easy customer communication
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12">Perfect For</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {['Salons', 'Bakeries', 'Gyms', 'Shops', 'Tutors', 'Clinics', 'Spas', 'Restaurants'].map((type) => (
              <div key={type} className="bg-white p-6 rounded-lg shadow-md text-center">
                <p className="font-semibold text-lg">{type}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="card border-2 border-gray-200">
              <h3 className="text-2xl font-bold mb-4">Free Plan</h3>
              <p className="text-4xl font-bold mb-6">₹0<span className="text-lg text-gray-600">/month</span></p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Professional website
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Up to 5 services
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  WhatsApp booking
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  AI content generation
                </li>
              </ul>
              <Link to="/signup" className="btn-secondary w-full text-center block">
                Get Started
              </Link>
            </div>
            
            <div className="card border-2 border-primary-600 relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary-600 text-white px-4 py-1 rounded-full text-sm">
                Popular
              </div>
              <h3 className="text-2xl font-bold mb-4">Pro Plan</h3>
              <p className="text-4xl font-bold mb-6">₹999<span className="text-lg text-gray-600">/month</span></p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Everything in Free
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Unlimited services
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Analytics dashboard
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Custom branding
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Priority support
                </li>
              </ul>
              <Link to="/signup" className="btn-primary w-full text-center block">
                Start Pro Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to grow your business?</h2>
          <p className="text-xl mb-8">Join thousands of businesses already using One-Click Business Builder</p>
          <Link to="/signup" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
            Start For Free
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
