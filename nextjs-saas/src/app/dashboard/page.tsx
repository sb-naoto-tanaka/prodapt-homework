"use client";

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { AppointmentTable } from '@/components/organisms/AppointmentTable';
import { Header } from '@/components/molecules/Header';
import type { Appointment } from '@/types/appointment';

export default function DashboardPage() {
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  // Data and loading states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load appointments data
  const loadAppointments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await apiClient.getDoctorAppointments({ 
        from: from || undefined, 
        to: to || undefined, 
        status: status || undefined,
        limit: 100,
        offset: 0 
      });
      
      setAppointments(data.data.appointments);
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    loadAppointments();
  }, [from, to, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApplyFilters = () => {
    loadAppointments();
  };

  const handleClearFilters = () => {
    setFrom('');
    setTo('');
    setStatus('');
    // Load appointments without filters after clearing
    setTimeout(() => {
      loadAppointments();
    }, 0);
  };

  const handleRefresh = () => {
    loadAppointments();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage="dashboard" />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Appointments</h1>
            <p className="text-gray-600">Manage your appointments and update their status</p>
          </div>

          {/* Filters */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label htmlFor="filter-from" className="block text-sm font-medium text-gray-700 mb-1">
                  From Date
                </label>
                <input 
                  id="filter-from"
                  type="date" 
                  value={from} 
                  onChange={(e) => setFrom(e.target.value)} 
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="filter-to" className="block text-sm font-medium text-gray-700 mb-1">
                  To Date
                </label>
                <input 
                  id="filter-to"
                  type="date" 
                  value={to} 
                  onChange={(e) => setTo(e.target.value)} 
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select 
                  id="filter-status"
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)} 
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="NO_SHOW">NO_SHOW</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-4">
              <button 
                onClick={handleApplyFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Apply Filters
              </button>
              <button 
                onClick={handleClearFilters}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Appointments Table */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Your Appointments</h2>
            </div>
            <div className="p-6">
              {(() => {
                if (error) {
                  return (
                    <div className="text-center py-8 text-red-600">
                      Error loading appointments: {error}
                    </div>
                  );
                }
                
                if (isLoading) {
                  return (
                    <div className="text-center py-8 text-gray-500">
                      Loading appointments...
                    </div>
                  );
                }
                
                return (
                  <AppointmentTable 
                    items={appointments} 
                    onRefresh={handleRefresh} 
                  />
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}