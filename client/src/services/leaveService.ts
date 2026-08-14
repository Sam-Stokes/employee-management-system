import { apiClient } from './apiClient';
import type { Leave, LeaveStatus } from '../types/leaveTypes';

export const leaveService = {
  list: async (token: string) => apiClient.get<Leave[]>('/leave', token),
  create: async (data: { startDate: string; endDate: string; reason: string }, token: string) =>
    apiClient.post<Leave>('/leave', data, token),
  decide: async (id: string, status: Exclude<LeaveStatus, 'pending'>, token: string) =>
    apiClient.put<Leave>(`/leave/${id}`, { status }, token)
};
