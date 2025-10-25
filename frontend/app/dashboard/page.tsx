'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { analyticsAPI } from '@/lib/api';
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Package } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await analyticsAPI.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <p>Loading dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  const summary = stats?.summary || {};
  const salesTrend = stats?.salesTrend || [];
  const topProducts = stats?.topProducts || [];

  return (
    <DashboardLayout>
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 text-sm font-medium">Total Sales</h3>
              <DollarSign className="text-green-600" size={24} />
            </div>
            <p className="text-3xl font-bold">₹{summary.totalSales?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500 mt-2">
              {summary.totalOrders || 0} orders
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 text-sm font-medium">Profit</h3>
              <TrendingUp className="text-blue-600" size={24} />
            </div>
            <p className="text-3xl font-bold">₹{summary.profit?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500 mt-2">
              After expenses
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 text-sm font-medium">Customers</h3>
              <Users className="text-purple-600" size={24} />
            </div>
            <p className="text-3xl font-bold">{summary.totalCustomers || 0}</p>
            <p className="text-sm text-gray-500 mt-2">
              +{summary.newCustomers || 0} new
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 text-sm font-medium">Avg Order</h3>
              <ShoppingBag className="text-orange-600" size={24} />
            </div>
            <p className="text-3xl font-bold">₹{summary.averageOrderValue?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500 mt-2">
              Per transaction
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Sales Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Top Products</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a href="/pos" className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors text-center">
              <ShoppingBag className="mx-auto mb-2 text-blue-600" size={32} />
              <p className="font-medium">New Sale</p>
            </a>
            <a href="/restaurant" className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors text-center">
              <Package className="mx-auto mb-2 text-green-600" size={32} />
              <p className="font-medium">Manage Tables</p>
            </a>
            <a href="/retail/inventory" className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors text-center">
              <Package className="mx-auto mb-2 text-purple-600" size={32} />
              <p className="font-medium">Inventory</p>
            </a>
            <a href="/ai" className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors text-center">
              <TrendingUp className="mx-auto mb-2 text-orange-600" size={32} />
              <p className="font-medium">AI Insights</p>
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
