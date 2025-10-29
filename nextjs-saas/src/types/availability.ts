export interface AvailabilitySlot {
  id?: number;
  weekday: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  start_time: string; // "09:00:00" format
  end_time: string;   // "12:00:00" format
  slot_minutes: number; // minutes, default 30
}

export interface AvailabilitySlotCreate {
  weekday: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
}

export interface Doctor {
  id: number;
  email: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: string;
  data: {
    access_token: string;
    token_type: string;
    expires_in: number;
    doctor: Doctor;
  };
}