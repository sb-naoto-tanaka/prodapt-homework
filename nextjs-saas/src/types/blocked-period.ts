export interface BlockedPeriod {
  id?: number;
  doctor_id?: number;
  starts_at: string; // ISO timestamp
  ends_at: string; // ISO timestamp
  reason?: string | null;
  created_at?: string;
}

export interface BlockedPeriodCreate {
  starts_at: string;
  ends_at: string;
  reason?: string;
}

export interface BlockedPeriodUpdate {
  starts_at?: string;
  ends_at?: string;
  reason?: string;
}