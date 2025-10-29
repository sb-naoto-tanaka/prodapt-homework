"use client";

import { useState } from 'react';
import { ReactQueryProvider } from '@/components/providers/ReactQueryProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Header } from '@/components/molecules/Header';
import type { AvailabilitySlot } from '@/types/availability-slot';
import type { BlockedPeriod, BlockedPeriodCreate } from '@/types/blocked-period';

const WEEKDAYS = [
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
  { id: 0, name: 'Sunday' },
];

function AvailabilitySettingsInner() {
  const queryClient = useQueryClient();
  
  // State for weekly availability
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  
  // State for blocked periods
  const [blockedStartDate, setBlockedStartDate] = useState('');
  const [blockedStartTime, setBlockedStartTime] = useState('');
  const [blockedEndDate, setBlockedEndDate] = useState('');
  const [blockedEndTime, setBlockedEndTime] = useState('');
  const [blockedReason, setBlockedReason] = useState('');

  // Load availability slots
  const { isPending: isLoadingAvailability } = useQuery({
    queryKey: ['availabilitySlots'],
    queryFn: async () => {
      const data = await apiClient.getMyAvailabilitySlots();
      setSlots(data);
      return data;
    },
  });

  // Load blocked periods
  const { data: blockedPeriods, isLoading: isLoadingBlocked } = useQuery({
    queryKey: ['blockedPeriods'],
    queryFn: () => apiClient.getBlockedPeriods(),
  });

  // Save availability mutation
  const saveAvailabilityMutation = useMutation({
    mutationFn: (slots: AvailabilitySlot[]) => apiClient.updateMyAvailabilitySlots(slots),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availabilitySlots'] }).catch(console.error);
      alert('Availability settings saved successfully!');
    },
    onError: (error) => {
      console.error('Failed to save availability:', error);
      alert('Failed to save availability settings');
    },
  });

  // Add blocked period mutation
  const addBlockedPeriodMutation = useMutation({
    mutationFn: (period: BlockedPeriodCreate) => apiClient.createBlockedPeriod(period),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blockedPeriods'] }).catch(console.error);
      setBlockedStartDate('');
      setBlockedStartTime('');
      setBlockedEndDate('');
      setBlockedEndTime('');
      setBlockedReason('');
      alert('Blocked period added successfully!');
    },
    onError: (error) => {
      console.error('Failed to add blocked period:', error);
      alert('Failed to add blocked period');
    },
  });

  // Delete blocked period mutation
  const deleteBlockedPeriodMutation = useMutation({
    mutationFn: (id: number) => apiClient.deleteBlockedPeriod(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blockedPeriods'] }).catch(console.error);
      alert('Blocked period deleted successfully!');
    },
    onError: (error) => {
      console.error('Failed to delete blocked period:', error);
      alert('Failed to delete blocked period');
    },
  });

  const handleWeekdayToggle = (weekday: number) => {
    const currentSlots = slots || [];
    const existingSlot = currentSlots.find(slot => slot.weekday === weekday);
    
    if (existingSlot) {
      // Remove the slot
      setSlots(currentSlots.filter(slot => slot.weekday !== weekday));
    } else {
      // Add new slot with default times
      const newSlot: AvailabilitySlot = {
        weekday,
        start_time: '09:00:00',
        end_time: '17:00:00',
        slot_minutes: 30,
      };
      setSlots([...currentSlots, newSlot]);
    }
  };

  const updateSlotTime = (weekday: number, field: 'start_time' | 'end_time', value: string) => {
    const currentSlots = slots || [];
    setSlots(currentSlots.map(slot => 
      slot.weekday === weekday 
        ? { ...slot, [field]: value + ':00' }
        : slot
    ));
  };

  const handleSaveAvailability = () => {
    saveAvailabilityMutation.mutate(slots || []);
  };

  const handleAddBlockedPeriod = () => {
    if (!blockedStartDate || !blockedStartTime || !blockedEndDate || !blockedEndTime) {
      alert('Please fill in all required fields');
      return;
    }

    const startsAt = `${blockedStartDate}T${blockedStartTime}:00`;
    const endsAt = `${blockedEndDate}T${blockedEndTime}:00`;

    addBlockedPeriodMutation.mutate({
      starts_at: startsAt,
      ends_at: endsAt,
      reason: blockedReason || undefined,
    });
  };

  const handleDeleteBlockedPeriod = (id: number) => {
    if (confirm('Are you sure you want to delete this blocked period?')) {
      deleteBlockedPeriodMutation.mutate(id);
    }
  };

  if (isLoadingAvailability || isLoadingBlocked) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header currentPage="availability-settings" />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center py-8 text-gray-500">
            Loading...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage="availability-settings" />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Availability Settings</h1>
            <p className="text-gray-600">Configure your weekly schedule and blocked periods</p>
          </div>

          {/* Weekly Availability */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Weekly Availability</h2>
            
            <div className="space-y-4">
              {WEEKDAYS.map((day) => {
                const slot = (slots || []).find(s => s.weekday === day.id);
                const isEnabled = !!slot;
                
                return (
                  <div key={day.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`day-${day.id}`}
                        checked={isEnabled}
                        onChange={() => handleWeekdayToggle(day.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`day-${day.id}`} className="ml-2 block text-sm font-medium text-gray-700 w-20">
                        {day.name}
                      </label>
                    </div>
                    
                    {isEnabled && (
                      <div className="flex items-center space-x-4">
                        <div>
                          <label htmlFor={`start-time-${day.id}`} className="block text-xs text-gray-500 mb-1">Start Time</label>
                          <input
                            id={`start-time-${day.id}`}
                            type="time"
                            value={slot?.start_time.slice(0, 5) || '09:00'}
                            onChange={(e) => updateSlotTime(day.id, 'start_time', e.target.value)}
                            className="border rounded px-2 py-1 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor={`end-time-${day.id}`} className="block text-xs text-gray-500 mb-1">End Time</label>
                          <input
                            id={`end-time-${day.id}`}
                            type="time"
                            value={slot?.end_time.slice(0, 5) || '17:00'}
                            onChange={(e) => updateSlotTime(day.id, 'end_time', e.target.value)}
                            className="border rounded px-2 py-1 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6">
              <button
                onClick={handleSaveAvailability}
                disabled={saveAvailabilityMutation.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {saveAvailabilityMutation.isPending ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>

          {/* Blocked Periods */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Blocked Periods</h2>
            
            {/* Add New Blocked Period */}
            <div className="mb-6 p-4 border rounded-lg bg-gray-50">
              <h3 className="text-md font-medium text-gray-800 mb-4">Add New Blocked Period</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label htmlFor="blocked-start-date" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    id="blocked-start-date"
                    type="date"
                    value={blockedStartDate}
                    onChange={(e) => setBlockedStartDate(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="blocked-start-time" className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    id="blocked-start-time"
                    type="time"
                    value={blockedStartTime}
                    onChange={(e) => setBlockedStartTime(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="blocked-end-date" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    id="blocked-end-date"
                    type="date"
                    value={blockedEndDate}
                    onChange={(e) => setBlockedEndDate(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="blocked-end-time" className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    id="blocked-end-time"
                    type="time"
                    value={blockedEndTime}
                    onChange={(e) => setBlockedEndTime(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="blocked-reason" className="block text-sm font-medium text-gray-700 mb-1">Reason (Optional)</label>
                  <input
                    id="blocked-reason"
                    type="text"
                    value={blockedReason}
                    onChange={(e) => setBlockedReason(e.target.value)}
                    placeholder="e.g., Vacation"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="mt-4">
                <button
                  onClick={handleAddBlockedPeriod}
                  disabled={addBlockedPeriodMutation.isPending}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  {addBlockedPeriodMutation.isPending ? 'Adding...' : 'Add Blocked Period'}
                </button>
              </div>
            </div>

            {/* Blocked Periods List */}
            <div>
              <h3 className="text-md font-medium text-gray-800 mb-4">Current Blocked Periods</h3>
              {blockedPeriods && blockedPeriods.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Start</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">End</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Reason</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {blockedPeriods.map((period: BlockedPeriod) => (
                        <tr key={period.id}>
                          <td className="px-4 py-2 text-sm text-gray-700">
                            {new Date(period.starts_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-700">
                            {new Date(period.ends_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-700">
                            {period.reason || '-'}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-700">
                            <button
                              onClick={() => handleDeleteBlockedPeriod(period.id!)}
                              disabled={deleteBlockedPeriodMutation.isPending}
                              className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No blocked periods configured.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AvailabilitySettingsPage() {
  return (
    <ReactQueryProvider>
      <AvailabilitySettingsInner />
    </ReactQueryProvider>
  );
}