export interface AvailabilitySlot {
  id?: number;
  doctor_id?: number;
  weekday: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  start_time: string; // HH:MM format (frontend uses HH:MM, backend may use HH:MM:SS)
  end_time: string; // HH:MM format (frontend uses HH:MM, backend may use HH:MM:SS)
  slot_minutes: number; // minutes, default 30
  created_at?: string;
  updated_at?: string;
}

export interface AvailabilitySlotCreate {
  weekday: number;
  start_time: string;
  end_time: string;
}

export interface AvailabilitySlotUpdate {
  weekday?: number;
  start_time?: string;
  end_time?: string;
}