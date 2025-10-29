import type { LoginRequest, LoginResponse, AvailabilitySlot } from '@/types/availability';
import type { DoctorAppointmentsResponse, Appointment } from '@/types/appointment';
import type { BlockedPeriod, BlockedPeriodCreate, BlockedPeriodUpdate } from '@/types/blocked-period';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    console.log('Request config:', config);
    console.log('Request body:', config.body);

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error ${response.status}:`, errorText);
      console.error('Request URL:', url);
      console.error('Request config:', config);
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    return response.json();
  }

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('access_token');
    if (!token) {
      throw new Error('No access token found');
    }
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  // Availability slots endpoints
  async getMyAvailabilitySlots(): Promise<AvailabilitySlot[]> {
    const resp = await this.request<{ status: string; data: AvailabilitySlot[] }>('/availability-slots', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return resp.data;
  }

  async updateMyAvailabilitySlots(slots: AvailabilitySlot[]): Promise<AvailabilitySlot[]> {
    console.log('updateMyAvailabilitySlots called with:', slots);
    const resp = await this.request<{ status: string; data: AvailabilitySlot[] }>('/availability-slots', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(slots),
    });

    return resp.data;
  }

  // Blocked periods endpoints
  async getBlockedPeriods(): Promise<BlockedPeriod[]> {
    const resp = await this.request<{ status: string; data: BlockedPeriod[] }>('/blocked-periods', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return resp.data;
  }

  async createBlockedPeriod(period: BlockedPeriodCreate): Promise<BlockedPeriod> {
    const resp = await this.request<{ status: string; data: BlockedPeriod }>('/blocked-periods', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(period),
    });

    return resp.data;
  }

  async updateBlockedPeriod(id: number, period: BlockedPeriodUpdate): Promise<BlockedPeriod> {
    const resp = await this.request<{ status: string; data: BlockedPeriod }>(`/blocked-periods/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(period),
    });

    return resp.data;
  }

  async deleteBlockedPeriod(id: number): Promise<void> {
    // Backend returns a {status, data} envelope for consistency; ignore data for delete
    await this.request<{ status: string; data?: unknown }>(`/blocked-periods/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
  }

  // Appointments (doctor)
  async getDoctorAppointments(params: {
    from?: string | null;
    to?: string | null;
    status?: string | null;
    limit?: number;
    offset?: number;
  }): Promise<DoctorAppointmentsResponse> {
    const query = new URLSearchParams();
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    if (params.status) query.set('status', params.status);
    if (params.limit != null) query.set('limit', String(params.limit));
    if (params.offset != null) query.set('offset', String(params.offset));

    const resp = await this.request<{ status: string; data: DoctorAppointmentsResponse }>(`/doctor/appointments?${query.toString()}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    
    return resp.data;
  }

  async patchAppointmentStatus(appointmentId: number, update: Partial<Appointment>): Promise<Appointment> {
    return this.request<Appointment>(`/appointments/${appointmentId}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(update),
    });
  }
}

export const apiClient = new ApiClient();