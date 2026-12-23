import { Endpoints } from "./Endpoints";
import axiosClient from "./axiosClient";
import { Agent, ApiResult } from "./auth";
export type { Agent };

export type User = {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  phone?: string;
  address?: string | null;
  bio?: string | null;
  image?: string | null;
  social_links?: Record<string, string> | string | null;
  created_at?: string;
  email_notifications?: number;
  sms_notifications?: number;
};

async function get<T>(path: string): Promise<ApiResult<T>> {
  try {
    const response = await axiosClient.get<ApiResult<T>>(path);
    return response.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || "An unexpected error occurred.",
    };
  }
}

// Generic PUT helper
async function put<T>(
  path: string,
  body: Record<string, unknown> | FormData,
): Promise<ApiResult<T>> {
  try {
    // the client defaults to JSON, which would flatten FormData and drop files
    const response = await axiosClient.put<ApiResult<T>>(path, body, body instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : undefined);
    return response.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || "An unexpected error occurred.",
    };
  }
}

// Fetch Agent Profile
export const getAgentProfile = () => {
  return get<Agent>(Endpoints.agentprofile.get);
};

// Update Agent Profile
export const updateAgentProfile = (body: Record<string, unknown> | FormData) => {
  return put<Agent>(Endpoints.agentprofile.update, body);
};

// Fetch User Profile
export const getUserProfile = () => {
  return get<User>(Endpoints.userprofile.get);
};

export const updateUserProfile = (body: Record<string, unknown> | FormData) => {
  return put<User>(Endpoints.userprofile.update, body);
};
