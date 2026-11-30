import { isAxiosError } from "axios";
import axiosClient from "./axiosClient";
import { ApiResult } from "./auth";
import { Endpoints } from "./Endpoints";

// ponytail: response shape not confirmed with backend; UI reads fields defensively
export type AdminAgent = Record<string, unknown> & { id: number | string };

/* eslint-disable @typescript-eslint/no-explicit-any -- raw API bodies of unknown shape */
const E = Endpoints.adminAgents;
const withId = (p: string, id: number | string) => p.replace(":id", String(id));

async function call<T>(fn: () => Promise<{ data: unknown }>, pick?: (b: any) => T): Promise<ApiResult<T>> {
  try {
    const body: any = (await fn()).data;
    return { success: body?.success ?? true, message: body?.message, data: pick ? pick(body) : body?.data };
  } catch (error) {
    return {
      success: false,
      message: (isAxiosError(error) && error.response?.data?.message) || "An unexpected error occurred.",
    };
  }
}

export const listAgents = (role: "agent" | "user" = "agent") =>
  call<AdminAgent[]>(
    () => axiosClient.get(E.list, { params: { role } }),
    (b) => {
      const d = b?.data ?? b;
      return Array.isArray(d) ? d : d?.agents ?? d?.users ?? d?.data ?? [];
    },
  );
export const agentStats = () =>
  call<Record<string, unknown>>(() => axiosClient.get(E.stats), (b) => b?.data?.stats ?? b?.data ?? b);
export const approveAgent = (id: number | string) => call(() => axiosClient.post(withId(E.approve, id)));
// ponytail: body assumed { status }; adjust if backend expects another key
export const setAgentStatus = (id: number | string, status: string) =>
  call(() => axiosClient.put(withId(E.status, id), { status }));
export const deleteAgent = (id: number | string) => call(() => axiosClient.delete(withId(E.delete, id)));
