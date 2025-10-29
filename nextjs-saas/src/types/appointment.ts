export type AppointmentStatus = "SCHEDULED" | "COMPLETED" | "NO_SHOW" | "CANCELLED";

export interface Appointment {
  id: number;
  doctor_id: number;
  starts_at: string; // ISO timestamp
  ends_at: string; // ISO timestamp
  patient_name: string;
  patient_email: string;
  status: AppointmentStatus;
  created_at: string;
  notes?: string | null;
}

export interface DoctorAppointmentsResponse {
  appointments: Appointment[];
  total: number;
  limit: number;
  offset: number;
}
