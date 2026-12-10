import { Endpoints } from "./Endpoints";
import axiosClient from "./axiosClient";
import { ApiResult } from "./auth";

export type Property = {
  id: number | string;
  agent_id?: number;
  purpose?: string;
  status?: string;
  type?: string;
  category?: string;
  title?: string;
  bedrooms?: number;
  bathrooms?: number;
  car_spaces?: number;
  location?: string;
  area_sqft?: string;
  inspection_date?: string;
  inspection_time?: string;
  price_range?: string;
  duration?: string; // rent only: "weekly" | "monthly"
  description?: string;
  views?: number;
  is_auction?: boolean;
  photos?: string[];
  amenities?: { id: number; name?: string }[];
  agent?: {
    id: number;
    name?: string;
    email?: string;
    phone?: string;
    country_code?: string;
    company_name?: string;
    image?: string | null;
  };
};

type StatValue = number | { value?: number; change?: number; change_percentage?: number; change_type?: string; is_increase?: boolean; comparison_text?: string };

export type PropertyStats = {
  total_properties?: StatValue;
  buy_properties?: StatValue;
  rent_properties?: StatValue;
  active_properties?: StatValue;
  for_sale?: number;
  for_rent?: number;
  for_investment?: number;
};

export const call = async <T>(req: () => Promise<{ data: ApiResult<T> }>) => {
  try {
    return (await req()).data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || "An unexpected error occurred.",
    } as ApiResult<T>;
  }
};

export const createProperty = (form: FormData) =>
  call<Property>(() =>
    axiosClient.post(Endpoints.properties.create, form, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );

export const updateProperty = (id: number | string, form: FormData) =>
  call<Property>(() =>
    axiosClient.put(
      Endpoints.properties.update.replace(":id", String(id)),
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    ),
  );

export const deleteProperty = (id: number | string) =>
  call<null>(() =>
    axiosClient.delete(Endpoints.properties.delete.replace(":id", String(id))),
  );

export const listProperties = (params?: Record<string, string | number>) =>
  call<Property[]>(() =>
    axiosClient.get(Endpoints.properties.list, { params }),
  );

export const getSavedProperties = () =>
  call<Property[]>(() => axiosClient.get(Endpoints.properties.saved));

export const checkPropertySaved = (propertyId: number | string) =>
  call<{ is_saved: boolean }>(() =>
    axiosClient.get(
      Endpoints.properties.isSaved.replace(":id", String(propertyId)),
    ),
  );

export const removeSavedProperty = (propertyId: number | string) =>
  call<null>(() =>
    axiosClient.delete(
      Endpoints.savedProperties.remove.replace(":property_id", String(propertyId)),
    ),
  );

// each stat comes back either as a number or as { value, change, ... }
export const statNum = (v: unknown) => Number((v as { value?: unknown })?.value ?? v ?? 0);

// /api/dashboard/stats counts every listing on the platform, so active_listings comes from the agent's own property statistics
export const getAgentDashboard = async () => {
  const [dash, props] = await Promise.all([getDashboardStats(), getPropertyStats()]);
  if (!dash.success || !dash.data) return dash;
  const active = props.success ? statNum(props.data?.active_properties) : dash.data.active_listings;
  return { ...dash, data: { ...dash.data, active_listings: active } };
};

export const getPropertyStats = () =>
  call<PropertyStats>(() => axiosClient.get(Endpoints.properties.statistics));

export type DashboardStats = {
  total_leads?: number;
  active_listings?: number;
  closed_deals?: number;
  types_count?: Record<string, number>;
  recent_leads?: import("./leads").Lead[];
  breakdown?: {
    total_leads?: number;
    open_leads?: number;
    closed_leads?: number;
  };
};

export const getDashboardStats = () =>
  call<DashboardStats>(() =>
    axiosClient.get(Endpoints.agentdashboard.dashboardStats),
  );

/** Photos come back as server-relative paths like `/uploads/x.jpg`. */
export const photoUrl = (path: string) =>
  path.startsWith("http")
    ? path
    : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}${path}`;
