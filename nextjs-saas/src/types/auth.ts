export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: string;
  data: LoginData;
}

export interface LoginData {
  access_token: string;
  token_type: string;
  expires_in: number;
  doctor: Doctor;
}

export interface Doctor {
  id: number;
  email: string;
  name: string;
  specialization?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}