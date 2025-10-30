import type { AvailabilitySlot } from '@/types/availability-slot';
import type { BlockedPeriod, BlockedPeriodCreate } from '@/types/blocked-period';
import type { Appointment } from '@/types/appointment';
import type { LoginRequest, LoginResponse, Doctor } from '@/types/auth';
import type { ApiResponse, AppointmentsResponse, GetAppointmentsParams } from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8010';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Add authorization header if token exists
  const token = globalThis.window === undefined ? null : localStorage.getItem('access_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  
  const response = await fetch(url, {
    headers,
    ...options,
  });

  if (!response.ok) {
    throw new ApiError(response.status, `API Error: ${response.statusText}`);
  }

  return response.json();
}

export const apiClient = {
  // Authentication
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async logout(): Promise<void> {
    return apiRequest<void>('/auth/logout', {
      method: 'POST',
    });
  },

  async getCurrentDoctor(): Promise<Doctor> {
    return apiRequest<Doctor>('/auth/me');
  },

  // Availability Slots
  async getMyAvailabilitySlots(): Promise<ApiResponse<AvailabilitySlot[]>> {
    return apiRequest<ApiResponse<AvailabilitySlot[]>>('/availability-slots');
  },

  async updateMyAvailabilitySlots(slots: AvailabilitySlot[]): Promise<ApiResponse<AvailabilitySlot[]>> {
    return apiRequest<ApiResponse<AvailabilitySlot[]>>('/availability-slots', {
      method: 'POST',
      body: JSON.stringify(slots),
    });
  },

  // Blocked Periods
  async getBlockedPeriods(): Promise<ApiResponse<BlockedPeriod[]>> {
    return apiRequest<ApiResponse<BlockedPeriod[]>>('/blocked-periods');
  },

  async createBlockedPeriod(period: BlockedPeriodCreate): Promise<ApiResponse<BlockedPeriod>> {
    return apiRequest<ApiResponse<BlockedPeriod>>('/blocked-periods', {
      method: 'POST',
      body: JSON.stringify(period),
    });
  },

  async deleteBlockedPeriod(id: number): Promise<void> {
    return apiRequest<void>(`/blocked-periods/${id}`, {
      method: 'DELETE',
    });
  },

  // Doctor Appointments
  async getDoctorAppointments(params: GetAppointmentsParams): Promise<ApiResponse<AppointmentsResponse>> {
    const query = new URLSearchParams();
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);
    if (params.status) query.append('status', params.status);
    if (params.limit) query.append('limit', params.limit.toString());
    if (params.offset) query.append('offset', params.offset.toString());

    return apiRequest(`/doctor/appointments?${query.toString()}`);
  },

  async updateAppointmentStatus(id: number, status: string): Promise<Appointment> {
    return apiRequest<Appointment>(`/doctor/appointments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
}