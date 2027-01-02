import axios from 'axios';
import { ApiResponse } from '../../../models/common';
import { ApiError } from '../../../models/error';
import { ACCOUNT_STORAGE_KEY } from '../../../utilities/constant';
import { ProjectCreateDTO, ProjectDetailsDTO } from '../models/project';

const apiUrl = import.meta.env.VITE_PROJECT_MANAGER_API_URL?.trim().replace(/\/+$/, "");
const authUrl = import.meta.env.VITE_AUTH_URL?.trim();
let redirectingToAuth = false;


export const apiClient = axios.create({
  baseURL: apiUrl
    ? `${import.meta.env.DEV ? "" : apiUrl}/project-manager/api`
    : undefined,
  headers: {
    'Content-Type': 'application/json',
  },
});


apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401 && !redirectingToAuth) {
        try {
          localStorage.removeItem(ACCOUNT_STORAGE_KEY);
        } catch (storageError) {
          console.error("Failed to clear the signed-in session", storageError);
        }

        if (!authUrl) {
          console.error("VITE_AUTH_URL is not configured.");
          return Promise.reject(new ApiError({
            message: "Sign-in is unavailable: VITE_AUTH_URL is not configured.",
            data: null,
            statusCode: 401,
          }));
        }

        try {
          const authRedirect = new URL(authUrl);
          authRedirect.searchParams.set("outGoingUrl", `${window.location.origin}/management`);
          authRedirect.searchParams.set("phoneNumber", "");
          redirectingToAuth = true;
          window.location.replace(authRedirect.toString());
        } catch (redirectError) {
          console.error("Failed to redirect to sign-in", redirectError);
          return Promise.reject(new ApiError({
            message: "Unable to redirect to sign-in. Check VITE_AUTH_URL.",
            data: null,
            statusCode: 401,
          }));
        }
      }

      const { message, data, statusCode } = error.response.data ?? {};

      return Promise.reject(
        new ApiError({
          message: message ?? "SERVER_ERROR",
          data: data ?? null,
          statusCode: statusCode ?? error.response.status,
        })
      );
    }

    if (error.request) {
      return Promise.reject(
        new ApiError({
          message: "NETWORK_ERROR",
          data: "No response from server",
          statusCode: 0,
        })
      );
    }

    return Promise.reject(
      new ApiError({
        message: "CLIENT_ERROR",
        data: "Unexpected error occurred",
        statusCode: 0,
      })
    );
  }
);



export const projectApi = {
  completeProject: async (projectId: number, token: string) => {
    if (!apiUrl) {
      throw new Error("VITE_PROJECT_MANAGER_API_URL is not configured.");
    }
    const res = await apiClient.post<ApiResponse<ProjectDetailsDTO>>(
      `/projects/${projectId}/complete`,
      undefined,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(res.data);
  },

  createProject: async (requestBody: ProjectCreateDTO, token: string) => {
    const res = await apiClient.post<ApiResponse<ProjectDetailsDTO>>(
      `/projects`,
      requestBody,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    return handleResponse(res.data);
  },

  getProjectDetails: async (projectId: number, token: string) => {
    const res = await apiClient.get<ApiResponse<ProjectDetailsDTO>>(
      `/projects/${projectId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    return handleResponse(res.data);
  },

  getAllProjects: async (token: string) => {
    if (!apiUrl) {
      throw new Error("VITE_PROJECT_MANAGER_API_URL is not configured.");
    }

    const res = await apiClient.get<ApiResponse<ProjectDetailsDTO[]>>(
      `/projects`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    return handleResponse(res.data);
  },

  getProjectsByOrganization: async (organizationId: number, token: string) => {
    if (!apiUrl) {
      throw new Error("VITE_PROJECT_MANAGER_API_URL is not configured.");
    }

    const res = await apiClient.get<ApiResponse<ProjectDetailsDTO[]>>(
      `/projects/organizations/${organizationId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return handleResponse(res.data);
  }
};





export function handleResponse<T>(response: ApiResponse<T>): T {
  if (!response.success) {
    throw new Error(response.message ?? "Request failed");
  }

  return response.data;
}