import { notFound } from "next/navigation";
import PropertyDetailPage from "@/components/PropertyListing/PropertyDetailPage";
import { getPropertyListingMeta } from "@/lib/listings/repository";
import {
  getPropertyById,
  getRelatedProperties,
} from "@/lib/properties/repository";
import { getApiProperty, isApiListing, toListing, variantOf } from "@/lib/properties/api";
import type { ListingVariant } from "@/lib/listings/types";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const page = async ({ params, searchParams }: PageProps) => {
  const { id } = await params;
  if (isApiListing(id)) {
    const live = await getApiProperty(id);
    if (!live) notFound();
    return (
      <PropertyDetailPage
        property={toListing(live)}
        relatedProperties={[]}
        listingMeta={getPropertyListingMeta(variantOf(live))}
      />
    );
  }
  const resolvedSearchParams = (await searchParams) ?? {};
  const listingVariant =
    resolvedSearchParams.listingVariant === "rent"
      ? "rent"
      : resolvedSearchParams.listingVariant === "land"
        ? "land"
        : "buy";
  const property = getPropertyById(id, listingVariant as ListingVariant);

  if (!property) {
    notFound();
  }

  const relatedProperties = getRelatedProperties(
    id,
    4,
    listingVariant as ListingVariant,
  );
  const listingMeta = getPropertyListingMeta(listingVariant as ListingVariant);

  return (
    <PropertyDetailPage
      property={property}
      relatedProperties={relatedProperties}
      listingMeta={listingMeta}
    />
  );
};

export default page;
