'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { tableAPI, orderAPI } from '@/lib/api';
import { Plus, Users } from 'lucide-react';

export default function RestaurantPage() {
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddTable, setShowAddTable] = useState(false);
  const [newTable, setNewTable] = useState({ number: '', capacity: 4 });

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const response = await tableAPI.getAll();
      setTables(response.data.tables || []);
    } catch (error) {
      console.error('Failed to load tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await tableAPI.create(newTable);
      setShowAddTable(false);
      setNewTable({ number: '', capacity: 4 });
      loadTables();
    } catch (error) {
      console.error('Failed to add table:', error);
      alert('Failed to add table');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'occupied': return 'bg-red-500';
      case 'reserved': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Restaurant Management</h1>
          <button
            onClick={() => setShowAddTable(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={20} />
            Add Table
          </button>
        </div>

        {showAddTable && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add New Table</h2>
              <form onSubmit={handleAddTable} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Table Number</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newTable.number}
                    onChange={(e) => setNewTable({ ...newTable, number: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Capacity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newTable.capacity}
                    onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
                  >
                    Add Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddTable(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {tables.map(table => (
            <div
              key={table.id}
              className={`bg-white p-6 rounded-lg shadow hover:shadow-lg cursor-pointer transition-shadow border-4 ${
                table.status === 'available' ? 'border-green-500' :
                table.status === 'occupied' ? 'border-red-500' :
                'border-yellow-500'
              }`}
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-2">Table {table.number}</h3>
                <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
                  <Users size={16} />
                  <span>{table.capacity}</span>
                </div>
                <div className={`inline-block px-3 py-1 rounded-full text-white text-sm ${getStatusColor(table.status)}`}>
                  {table.status}
                </div>
              </div>
            </div>
          ))}
        </div>

        {tables.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500">No tables found. Add your first table to get started.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
