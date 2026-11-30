import { useEffect, useState } from "react";
import { listProperties } from "@/lib/api/properties";
import type { ListingVariant } from "@/lib/listings/types";
import { toListing, variantOf } from "./api";
import type { ListingProperty } from "./types";

// Newest live listings. Empty until the API has some, so callers can show the samples instead;
// real and sample listings are never mixed.
export function useApiListings(variant: ListingVariant) {
  const [items, setItems] = useState<ListingProperty[]>([]);
  useEffect(() => {
    listProperties({ purpose: variant, status: "active", sort: "newest", limit: 10 }).then((res) =>
      setItems((res.data ?? []).filter((p) => p.status === "active" && variantOf(p) === variant).map(toListing)),
    );
  }, [variant]);
  return items;
}
