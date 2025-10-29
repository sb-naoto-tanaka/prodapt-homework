import { apiClient } from '@/lib/api-client';
import type { LoginRequest, Doctor } from '@/types/availability';

export class AuthService {
  static async login(credentials: LoginRequest): Promise<Doctor> {
    try {
      const response = await apiClient.login(credentials);
      
      // Store the token in localStorage
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('doctor', JSON.stringify(response.data.doctor));
      
      return response.data.doctor;
    } catch (error) {
      console.error('Login failed:', error);
      throw new Error('Login failed. Please check your credentials.');
    }
  }

  static logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('doctor');
  }

  static getCurrentDoctor(): Doctor | null {
    const doctorData = localStorage.getItem('doctor');
    return doctorData ? JSON.parse(doctorData) : null;
  }

  static isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }
}

export const authService = AuthService;