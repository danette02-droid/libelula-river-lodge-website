import { api } from "./client";
import type { Company, Contact, Deal, Task, DashboardData } from "../types";

export const companiesApi = {
  list: (search?: string) =>
    api.get<Company[]>(`/companies${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  get: (id: string) => api.get<Company>(`/companies/${id}`),
  create: (data: Partial<Company>) => api.post<Company>("/companies", data),
  update: (id: string, data: Partial<Company>) => api.put<Company>(`/companies/${id}`, data),
  remove: (id: string) => api.delete<void>(`/companies/${id}`),
};

export const contactsApi = {
  list: (params?: { search?: string; companyId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.companyId) qs.set("companyId", params.companyId);
    const query = qs.toString();
    return api.get<Contact[]>(`/contacts${query ? `?${query}` : ""}`);
  },
  get: (id: string) => api.get<Contact>(`/contacts/${id}`),
  create: (data: Partial<Contact>) => api.post<Contact>("/contacts", data),
  update: (id: string, data: Partial<Contact>) => api.put<Contact>(`/contacts/${id}`, data),
  remove: (id: string) => api.delete<void>(`/contacts/${id}`),
};

export const dealsApi = {
  list: (params?: { stage?: string; companyId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.stage) qs.set("stage", params.stage);
    if (params?.companyId) qs.set("companyId", params.companyId);
    const query = qs.toString();
    return api.get<Deal[]>(`/deals${query ? `?${query}` : ""}`);
  },
  get: (id: string) => api.get<Deal>(`/deals/${id}`),
  create: (data: Partial<Deal>) => api.post<Deal>("/deals", data),
  update: (id: string, data: Partial<Deal>) => api.put<Deal>(`/deals/${id}`, data),
  remove: (id: string) => api.delete<void>(`/deals/${id}`),
};

export const tasksApi = {
  list: (params?: { status?: string; companyId?: string; contactId?: string; dealId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.companyId) qs.set("companyId", params.companyId);
    if (params?.contactId) qs.set("contactId", params.contactId);
    if (params?.dealId) qs.set("dealId", params.dealId);
    const query = qs.toString();
    return api.get<Task[]>(`/tasks${query ? `?${query}` : ""}`);
  },
  create: (data: Partial<Task>) => api.post<Task>("/tasks", data),
  update: (id: string, data: Partial<Task>) => api.put<Task>(`/tasks/${id}`, data),
  remove: (id: string) => api.delete<void>(`/tasks/${id}`),
};

export const dashboardApi = {
  get: () => api.get<DashboardData>("/dashboard"),
};
