// Homepage content an admin curates. `extras` = extra text fields on each item; `image` = label of its image (default "Image");
// `multiImage` = items can hold several images; `noImage` = no image, saved as plain JSON.
// Listings, agents and bookings are managed in their own admin screens, not here.
export const categoryGroups = [
  { label: "Homepage Categories", slug: "homepage", multiImage: true, extras: ["Description"] },
  { label: "Language Selection", slug: "language", image: "Flag", extras: ["Country"] },
  { label: "Real Estate Agency", slug: "agency", image: "Logo", extras: [] },
  { label: "Home Loan Broker", slug: "broker", image: "Logo", extras: ["Interest rate"] },
  { label: "Hotel", slug: "hotel", image: "Logo", extras: ["Description"] },
  { label: "Student Residency", slug: "studentResidency", image: "Logo", extras: ["Description"] },
  { label: "Commercial Properties", slug: "commercial", image: "Logo", extras: ["Description"] },
  { label: "Property Type", slug: "propertyType", image: "Icon", extras: ["Description"] },
  { label: "Category of Property", slug: "propertyCategory", noImage: true, extras: [] },
  { label: "Amenities and facilities", slug: "amenities", multiImage: true, extras: ["Description"] },
] as const;
