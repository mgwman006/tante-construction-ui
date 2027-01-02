import { ApiResponse } from "../../../models/common";
import { SiteCreateDTO, SiteDetailsDTO, SiteTaskCreateDTO, SiteTaskDTO, TaskActivityCreateDTO, TaskActivityDTO } from "../models/site";
import { apiClient, handleResponse } from "./projectApi";

function requireApiUrl() {
  if (!import.meta.env.VITE_PROJECT_MANAGER_API_URL?.trim()) {
    throw new Error("VITE_PROJECT_MANAGER_API_URL is not configured.");
  }
}

export const siteApi = {
  async createSite(projectId: number, request: SiteCreateDTO, token: string) {
    requireApiUrl();
    const response = await apiClient.post<ApiResponse<SiteDetailsDTO>>(
      `/projects/${projectId}/sites`,
      request,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async getSitesByProject(projectId: number, token: string) {
    requireApiUrl();
    const response = await apiClient.get<ApiResponse<SiteDetailsDTO[]>>(
      `/projects/${projectId}/sites`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async getSite(siteId: number, token: string) {
    requireApiUrl();
    const response = await apiClient.get<ApiResponse<SiteDetailsDTO>>(
      `/sites/${siteId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async getTasks(siteId: number, token: string) {
    requireApiUrl();
    const response = await apiClient.get<ApiResponse<SiteTaskDTO[]>>(
      `/sites/${siteId}/tasks`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async createTask(siteId: number, request: SiteTaskCreateDTO, token: string) {
    requireApiUrl();
    const response = await apiClient.post<ApiResponse<SiteTaskDTO>>(
      `/sites/${siteId}/tasks`, request,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async createActivity(siteId: number, taskId: number, request: TaskActivityCreateDTO, token: string) {
    requireApiUrl();
    const response = await apiClient.post<ApiResponse<TaskActivityDTO>>(
      `/sites/${siteId}/tasks/${taskId}/activities`, request,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async completeTask(siteId: number, taskId: number, token: string) {
    requireApiUrl();
    const response = await apiClient.post<ApiResponse<SiteTaskDTO>>(
      `/sites/${siteId}/tasks/${taskId}/complete`, undefined,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },

  async completeActivity(siteId: number, taskId: number, activityId: number, token: string) {
    requireApiUrl();
    const response = await apiClient.post<ApiResponse<TaskActivityDTO>>(
      `/sites/${siteId}/tasks/${taskId}/activities/${activityId}/complete`, undefined,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(response.data);
  },
};
