import { apiClient } from "./apiClient";
import type { Activity } from "../types/activityTypes";

export const activityService = {
  list: async (token: string, limit = 50) => {
    return apiClient.get<Activity[]>(`/activity?limit=${limit}`, token);
  },
};
