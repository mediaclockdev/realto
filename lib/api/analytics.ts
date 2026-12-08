import { Endpoints } from "./Endpoints";
import axiosClient from "./axiosClient";
import { call } from "./properties";

export type ListingsOverviewPoint = {
  period: string;
  total_listings: number;
  active: number;
  sold: number;
};

export const listingsOverview = (period: string) =>
  call<{ overview: ListingsOverviewPoint[] }>(() =>
    axiosClient.get(Endpoints.agentdashboard.listingsOverview, {
      params: { period },
    }),
  );

// ponytail: item shape guessed — the sample response had an empty list
export type TopListing = {
  id: number | string;
  title?: string;
  location?: string;
  image?: string;
  views?: number;
  leads?: number;
  enquiries?: number;
  conversion_rate?: number | string;
};

export const topPerformingListings = (limit = 4, page = 1) =>
  call<{ total: number; limit: number; page: number; listings: TopListing[] }>(
    () =>
      axiosClient.get(Endpoints.agentdashboard.topPerformingListings, {
        params: { limit, page },
      }),
  );

export type LeadsViewsPoint = {
  period: string;
  short_label: string;
  leads: number;
  views: number;
  views_formatted: string;
};

export const leadsViewsOverview = (filter: string) =>
  call<{
    filter: string;
    total_leads: number;
    total_views: number;
    overview: LeadsViewsPoint[];
  }>(() =>
    axiosClient.get(Endpoints.agentdashboard.leadsViewsOverview, {
      params: { filter },
    }),
  );
