import type { AvailableSlot, AppointmentRequest, AppointmentResponse } from '@/types/booking';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Get available slots from the API
export async function getAvailableSlots(
  doctorId: number = 1,
  fromDate?: string,
  toDate?: string
): Promise<AvailableSlot[]> {
  try {
    // Default to current date + 30 days if not provided
    const today = new Date();
    const defaultFrom = fromDate || today.toISOString().split('T')[0];
    const defaultTo = toDate || new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const params = new URLSearchParams({
      doctor_id: doctorId.toString(),
      from: defaultFrom,
      to: defaultTo,
    });

    console.log(`Calling API: ${API_BASE_URL}/availability?${params.toString()}`);

    const response = await fetch(`${API_BASE_URL}/availability?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('API response:', result);

    // Convert API response to AvailableSlot format
    const slots: AvailableSlot[] = result.data.slots.map((slot: { starts_at: string; ends_at: string }) => {
      const startsAt = new Date(slot.starts_at);
      const date = startsAt.toISOString().split('T')[0];
      const time = startsAt.toTimeString().slice(0, 5); // HH:MM format
      
      return {
        date,
        time,
        datetime: slot.starts_at,
      };
    });

    return slots;
  } catch (error) {
    console.error('Failed to fetch available slots:', error);
    // Return empty array instead of throwing to avoid breaking the UI
    return [];
  }
}

export async function createAppointment(
  appointmentData: AppointmentRequest
): Promise<AppointmentResponse> {
  try {
    console.log('Creating appointment:', appointmentData);
    
    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appointmentData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Create appointment error:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const result = await response.json();
    console.log('Appointment created:', result);
    
    return result.data;
  } catch (error) {
    console.error('Failed to create appointment:', error);
    throw new Error('Failed to book appointment. Please try again.');
  }
}