// lib/api/auth.ts
import { Endpoints } from "./Endpoints";
import axiosClient from "./axiosClient";

export type Agent = {
  id?: number | string;
  name?: string;
  email?: string;
  role?: string;
  is_approved?: boolean | number;
  phone?: string;
  landline_no?: string | null;
  address?: string | null;
  bio?: string | null;
  company_address?: string | null;
  company_name?: string | null;
  country_code?: string;
  created_at?: string;
  email_notifications?: number;
  is_activated?: number;
  languages?: string[] | string | null;
  license_no?: string | null;
  member_since?: string | null;
  sms_notifications?: number;
  social_links?: string | null;
  status?: string;
  title?: string | null;
  total_experience?: number | string | null;
  updated_at?: string;
  website?: string | null;
  image?: string | null;
};

export type ApiResult<T> = {
  success: boolean;
  message?: string;
  data?: T;
  status?: number;
};

type Body = Record<string, unknown>;

// an agent waiting on admin approval: the reply says is_approved false, or a 403 whose message is about approval.
// any other 403 (duplicate email, bad code, ...) is a real error to show.
export function awaitingApproval(json: ApiResult<unknown>) {
  const agent = (json.data as any)?.agent ?? (json as any).agent;
  if (agent?.is_approved === false || agent?.is_approved === 0) return true;
  return json.status === 403 && /approv/i.test(json.message ?? "");
}

// Wrapper using our new Axios client
async function post<T>(path: string, body: Body): Promise<ApiResult<T>> {
  try {
    const response = await axiosClient.post<ApiResult<T>>(path, body);
    return response.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || "An unexpected error occurred.",
      status: error.response?.status,
    };
  }
}

export const login = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.login, body);

export const userLogin = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.userLogin, body);

export const googleLogin = (isAgent: boolean, id_token: string) =>
  post<{ token?: string }>(
    isAgent ? Endpoints.auth.googleLogin : Endpoints.auth.userGoogleLogin,
    { id_token },
  );

export const appleLogin = (isAgent: boolean, identity_token: string) =>
  post<{ token?: string }>(
    isAgent ? Endpoints.auth.appleLogin : Endpoints.auth.userAppleLogin,
    { identity_token },
  );

export const adminLogin = (body: Body) =>
  post<{ token?: string }>(Endpoints.auth.adminLogin, body);

export const adminForgotPassword = (body: Body) =>
  post<never>(Endpoints.auth.adminForgotPassword, body);

// ponytail: request bodies for these weren't shown; assumed { email }, { email, otp }, { email, otp, password, confirm_password }
export const adminVerifyOtp = (body: Body) => post<never>(Endpoints.auth.adminVerifyOtp, body);
export const adminResetPassword = (body: Body) => post<never>(Endpoints.auth.adminResetPassword, body);
export async function adminResendOtp(email: string): Promise<ApiResult<never>> {
  try {
    return (await axiosClient.get(Endpoints.auth.adminResendOtp, { params: { email } })).data;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || "An unexpected error occurred." };
  }
}

export const signup = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.signup, body);

export const userSignup = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.userSignup, body);

export const userVerifyCode = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.userVerifyCode, body);

export const verifyOtp = (body: Body) =>
  post<{ agent: Agent }>(Endpoints.auth.verifyOtp, body);

export const resendOtp = (body: Body) => post<never>(Endpoints.auth.resendOtp, body);

export const agentForgotPassword = (body: Body) => post<never>(Endpoints.auth.agentForgotPassword, body);
export const agentVerifyResetOtp = (body: Body) => post<{ reset_token?: string }>(Endpoints.auth.agentVerifyResetOtp, body);
export const agentResetPassword = (body: Body) => post<never>(Endpoints.auth.agentResetPassword, body);
export const userForgotPassword = (body: Body) => post<never>(Endpoints.auth.userForgotPassword, body);
export const userVerifyResetOtp = (body: Body) => post<{ reset_token?: string }>(Endpoints.auth.userVerifyResetOtp, body);
export const userResetPassword = (body: Body) => post<never>(Endpoints.auth.userResetPassword, body);
export const userResendCode = (body: Body) => post<never>(Endpoints.auth.userResendCode, body);
