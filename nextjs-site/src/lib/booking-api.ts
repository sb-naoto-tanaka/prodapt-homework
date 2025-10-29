import type { AvailableSlot, AppointmentRequest, AppointmentResponse } from '@/types/booking';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// For demo purposes, we'll use mock data for available slots
// In real implementation, this would call GET /doctors/{id}/availability
export async function getAvailableSlots(doctorId: number = 1): Promise<AvailableSlot[]> {
  // Mock data for demonstration
  const mockSlots: AvailableSlot[] = [
    { date: '2024-10-30', time: '09:00', datetime: '2024-10-30T09:00:00' },
    { date: '2024-10-30', time: '09:30', datetime: '2024-10-30T09:30:00' },
    { date: '2024-10-30', time: '10:00', datetime: '2024-10-30T10:00:00' },
    { date: '2024-10-30', time: '14:00', datetime: '2024-10-30T14:00:00' },
    { date: '2024-10-30', time: '14:30', datetime: '2024-10-30T14:30:00' },
    { date: '2024-10-31', time: '09:00', datetime: '2024-10-31T09:00:00' },
    { date: '2024-10-31', time: '09:30', datetime: '2024-10-31T09:30:00' },
    { date: '2024-10-31', time: '11:00', datetime: '2024-10-31T11:00:00' },
  ];

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return mockSlots;
}

export async function createAppointment(
  appointmentData: AppointmentRequest,
  doctorId: number = 1
): Promise<AppointmentResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appointmentData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Failed to create appointment:', error);
    throw new Error('Failed to book appointment. Please try again.');
  }
}