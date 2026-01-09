import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, businessesRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/businesses'),
      ]);
      setStats(analyticsRes.data.data);
      setBusinesses(businessesRes.data.data.businesses);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <h3 className="text-gray-600 mb-2">Total Users</h3>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
            </div>
            <div className="card">
              <h3 className="text-gray-600 mb-2">Total Businesses</h3>
              <p className="text-3xl font-bold">{stats.totalBusinesses}</p>
            </div>
            <div className="card">
              <h3 className="text-gray-600 mb-2">Pro Subscribers</h3>
              <p className="text-3xl font-bold">{stats.proPlanCount}</p>
            </div>
            <div className="card">
              <h3 className="text-gray-600 mb-2">Total Revenue</h3>
              <p className="text-3xl font-bold">₹{stats.totalRevenue}</p>
            </div>
          </div>
        )}

        <div className="card">
          <h2 className="text-2xl font-bold mb-4">All Businesses</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Business Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    City
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {businesses.map((business) => (
                  <tr key={business.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{business.business_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{business.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{business.city}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="capitalize">{business.plan}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded ${
                          business.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {business.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
