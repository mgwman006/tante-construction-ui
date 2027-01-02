import { ApiResponse } from "../../../models/common";
import { SiteCreateDTO, SiteDetailsDTO } from "../models/site";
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
};
