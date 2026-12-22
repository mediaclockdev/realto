import type { ImageSource } from "@/lib/shared/types";

export interface ListingProperty {
  id: string;
  images: ImageSource[];
  location: string;
  locationIcon?: ImageSource;
  size: string;
  date: string;
  dateicon?: ImageSource[];
  time: string;
  priceRange: string;
  propertyType: string;
  agentName: string;
  agentId?: number;
  agentCompany: ImageSource;
  agentLocation: string;
  agentPhone: string;
  agentEmail: string;
  agentCompanyName: string;
  agentImage: ImageSource;
  agentImageCard: ImageSource;
  buyiconImages?: ImageSource[];
  renticonImages?: ImageSource[];
  iconBoxSize?: { width: number; height: number };
  clockIcon?: ImageSource;
  sizeIcon?: ImageSource;
  iconLabels?: string[];
  likeIcon?: ImageSource;
  likedIcon?: ImageSource;
  hoverBorderGradient?: string;
  detailHref?: string;
  // set on real (API) listings only
  description?: string;
  amenities?: string[];

  thumbnail: ImageSource[];
  socials: ImageSource[];
  flags: ImageSource[];
}
