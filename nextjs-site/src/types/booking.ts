export interface AvailableSlot {
  date: string; // "2024-01-15"
  time: string; // "09:00"
  datetime: string; // "2024-01-15T09:00:00"
}

export interface AppointmentRequest {
  doctor_id: number;
  starts_at: string; // ISO datetime
  ends_at: string;   // ISO datetime
  patient_name: string;
  patient_email: string;
}

export interface AppointmentResponse {
  id: number;
  doctor_id: number;
  starts_at: string;
  ends_at: string;
  patient_name: string;
  patient_email: string;
  status: string;
  created_at: string;
}