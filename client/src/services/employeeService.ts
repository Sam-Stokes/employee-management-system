import { apiClient } from "./apiClient";
import type { Employee } from "../types/employeeTypes";
import type { PagedResponse } from "../types/pagedResponse";

export const employeeService = {
  list: async (token: string) => apiClient.get<Employee[]>("/employees", token),
  listPaged: async (
    params: {
      q?: string;
      department?: string;
      status?: Employee["employmentStatus"];
      page?: number;
      limit?: number;
    },
    token: string,
  ) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.department) qs.set("department", params.department);
    if (params.status) qs.set("status", params.status);
    if (typeof params.page === "number") qs.set("page", String(params.page));
    if (typeof params.limit === "number") qs.set("limit", String(params.limit));

    const query = qs.toString();
    return apiClient.get<PagedResponse<Employee>>(
      `/employees/paged${query ? `?${query}` : ""}`,
      token,
    );
  },
  getById: async (id: string, token: string) =>
    apiClient.get<Employee>(`/employees/${id}`, token),
  create: async (data: Omit<Employee, "_id">, token: string) =>
    apiClient.post<Employee>("/employees", data, token),
  update: async (id: string, data: Partial<Employee>, token: string) =>
    apiClient.put<Employee>(`/employees/${id}`, data, token),
  remove: async (id: string, token: string) =>
    apiClient.del(`/employees/${id}`, token),
};
