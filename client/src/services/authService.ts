import { apiClient } from "./apiClient";
import type { AuthResponse } from "../types/authTypes";

export const authService = {
  login: async (email: string, password: string) => {
    return apiClient.post<AuthResponse>("/auth/login", { email, password });
  },
  logout: async () => {
    await apiClient.post<void>("/auth/logout", {});
  },
};
