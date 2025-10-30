import { useState } from 'react';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import { apiClient } from '@/lib/api-client';

type Props = {
  readonly items?: Appointment[];
  readonly onRefresh?: () => void;
};

function getStatusBadgeClass(status: AppointmentStatus): string {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-blue-100 text-blue-800';
    case 'COMPLETED':
      return 'bg-green-100 text-green-800';
    case 'NO_SHOW':
      return 'bg-yellow-100 text-yellow-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function AppointmentTable({ items = [], onRefresh }: Props) {
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function changeStatus(id: number, status: AppointmentStatus) {
    setUpdatingId(id);
    try {
      await apiClient.updateAppointmentStatus(id, status);
      onRefresh?.();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No appointments found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">No</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Date & Time</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Patient</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Email</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.map((a, i) => (
            <tr key={a.id}>
              <td className="px-4 py-2 text-sm text-gray-700">{i + 1}</td>
              <td className="px-4 py-2 text-sm text-gray-700">
                {new Date(a.starts_at).toLocaleString()}
              </td>
              <td className="px-4 py-2 text-sm text-gray-700">{a.patient_name}</td>
              <td className="px-4 py-2 text-sm text-gray-700">{a.patient_email}</td>
              <td className="px-4 py-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeClass(a.status)}`}>
                  {a.status}
                </span>
              </td>
              <td className="px-4 py-2 text-sm text-gray-700">
                <div className="flex gap-2">
                  <button
                    disabled={updatingId === a.id || a.status === 'COMPLETED'}
                    className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => changeStatus(a.id, 'COMPLETED')}
                  >
                    Complete
                  </button>
                  <button
                    disabled={updatingId === a.id || a.status === 'NO_SHOW'}
                    className="px-2 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => changeStatus(a.id, 'NO_SHOW')}
                  >
                    No-Show
                  </button>
                  <button
                    disabled={updatingId === a.id || a.status === 'CANCELLED'}
                    className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => changeStatus(a.id, 'CANCELLED')}
                  >
                    Cancel
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
