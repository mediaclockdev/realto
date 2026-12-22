import { photoUrl, type Property } from "@/lib/api/properties";
import type { ListingVariant } from "@/lib/listings/types";
import { buyPropertyFeatureIcons, rentPropertyFeatureIcons } from "@/lib/properties/property-card-icons";
import type { ListingProperty } from "@/lib/properties/types";

// Sample listings also use ids like "1", so real ones are prefixed to keep their links apart
const PREFIX = "api-";
export const isApiListing = (id: string) => id.startsWith(PREFIX);

const PERSON = "/agentpanelicons/sidebarprofileicon.svg";
const NO_PHOTO = "/propertyhouse.svg";
const LOGO = "/Realto%20Logo%20-%201.webp"; // the API has no agency logo

// "14:30" → "2:30 PM"
export const formatTime = (time?: string | null) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  return m ? `${+m[1] % 12 || 12}:${m[2]} ${+m[1] < 12 ? "AM" : "PM"}` : "—";
};

// rent: "450" + "weekly" → "$450 / week"; others unchanged
export const priceLabel = (p: Property) => {
  const per = { weekly: "week", monthly: "month" }[p.duration?.toLowerCase() ?? ""];
  if (!p.price_range || !per) return p.price_range ?? "";
  const price = /^\d/.test(p.price_range) ? `$${p.price_range}` : p.price_range;
  return `${price} / ${per}`;
};

export const variantOf = (p: Property): ListingVariant => {
  const purpose = p.purpose?.toLowerCase();
  return purpose === "rent" || purpose === "land" ? purpose : "buy";
};

export function toListing(p: Property): ListingProperty {
  const photos = p.photos?.length ? p.photos.map(photoUrl) : [NO_PHOTO];
  const agentImage = p.agent?.image ? photoUrl(p.agent.image) : PERSON;
  const company = p.agent?.company_name ?? "";
  const isLand = variantOf(p) === "land";
  return {
    id: `${PREFIX}${p.id}`,
    images: photos,
    thumbnail: photos,
    location: p.location ?? "—",
    size: p.area_sqft ? `${p.area_sqft} sqft` : "—",
    date: p.inspection_date?.slice(0, 10).split("-").reverse().join("-") || "—",
    time: formatTime(p.inspection_time),
    priceRange: priceLabel(p) || "Contact agent",
    propertyType: p.type ?? "",
    agentName: p.agent?.name ?? "Agent",
    agentCompany: LOGO,
    agentCompanyName: company,
    agentLocation: company,
    agentPhone: p.agent?.phone ? `${p.agent.country_code ?? ""} ${p.agent.phone}`.trim() : "",
    agentEmail: p.agent?.email ?? "",
    agentId: p.agent?.id ?? p.agent_id,
    agentImage,
    agentImageCard: agentImage,
    buyiconImages: isLand ? undefined : buyPropertyFeatureIcons,
    renticonImages: isLand ? undefined : rentPropertyFeatureIcons,
    iconLabels: [p.bedrooms, p.bathrooms, p.car_spaces].map((n) => String(n ?? 0)),
    socials: [],
    flags: [],
    description: p.description ?? "",
    amenities: (p.amenities ?? []).flatMap((a) => a.name ?? []),
  };
}

// Server-side lookup for /property/api-<id>; null when it doesn't exist or isn't live
export async function getApiProperty(listingId: string): Promise<Property | null> {
  const id = listingId.slice(PREFIX.length);
  if (!/^\d+$/.test(id)) return null;
  const res = await fetch(photoUrl(`/api/properties/${id}`), { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Property API returned ${res.status}`);
  const p: Property | undefined = (await res.json()).data;
  return p?.status === "active" ? p : null;
}
