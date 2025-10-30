import type { Appointment } from './appointment';

export interface ApiResponse<T> {
  status: string;
  data: T;
}

export interface AppointmentsResponse {
  appointments: Appointment[];
  total: number;
}

export interface GetAppointmentsParams {
  from?: string;
  to?: string;
  status?: string;
  limit?: number;
  offset?: number;
}