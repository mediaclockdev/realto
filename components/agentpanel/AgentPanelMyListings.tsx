"use client";

import { Skeleton } from "@/components/Skeleton";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  PlusCircle,
  UploadCloud,
  Gavel,
  XCircle,
  Search,
  X,
  Check,
} from "lucide-react";

import AgentPanelRightRail from "./AgentPanelRightRail";
import PropertyListingCard from "@/components/PropertyListing/PropertyListingCard";
import {
  createProperty,
  updateProperty,
  deleteProperty,
  listProperties,
  getPropertyStats,
  statNum,
  photoUrl,
  type Property,
  type PropertyStats,
} from "@/lib/api/properties";
import type { ListingProperty } from "@/lib/properties/types";
import { listItems } from "@/lib/api/categories";
import { Endpoints } from "@/lib/api/Endpoints";
import type { ListingVariant } from "@/lib/listings/types";
import { newlyListedBuyProperties } from "@/lib/properties/buy/sections";
import mylistingsicon from "@/public/agentpanelicons/sidebarmylistingicon.svg";
import soldicon from "@/public/agentpanelicons/mylistingsoldicon.svg";
import totalleadsicon from "@/public/agentpanelicons/dashboardtotalleadicon.svg";
import activelistingicon from "@/public/agentpanelicons/profileactivelistingicon.svg";
import { priceLabel } from "@/lib/properties/api";

const TILE =
  "bg-[linear-gradient(135deg,#D8EFFD_0%,#E9EDFE_100%)] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF,inset_0_4px_4px_0_rgba(43,108,176,0.2)]";

const buildStats = (s: PropertyStats | null) => [
  {
    label: "Total Listings",
    value: statNum(s?.total_properties),
    icon: mylistingsicon,
  },
  {
    label: "For Sale",
    value: statNum(s?.buy_properties),
    icon: activelistingicon,
  },
  {
    label: "For Rent",
    value: statNum(s?.rent_properties),
    icon: soldicon,
  },
  {
    label: "Active Listings",
    value: statNum(s?.active_properties),
    icon: totalleadsicon,
  },
];

/** Card template: real data comes from the API, decorative assets from a sample card. */
const cardTemplate = newlyListedBuyProperties[0];

const toListing = (p: Property): ListingProperty =>
  ({
    ...cardTemplate,
    buyiconImages: cardTemplate.iconImages,
    id: String(p.id),
    images: p.photos?.length ? p.photos.map(photoUrl) : cardTemplate.images,
    location: p.location ?? "",
    size: p.area_sqft ?? "",
    date: p.inspection_date ?? "",
    time: p.inspection_time ?? "",
    priceRange: priceLabel(p),
    propertyType: p.type ?? "",
    iconLabels: [p.bedrooms, p.bathrooms, p.car_spaces].map((n) =>
      String(n ?? 0),
    ),
    agentName: p.agent?.name ?? "",
    agentLocation: p.location ?? "",
    agentPhone: `${p.agent?.country_code ?? ""}${p.agent?.phone ?? ""}`,
    agentEmail: p.agent?.email ?? "",
    agentCompanyName: p.agent?.company_name ?? "",
  }) as unknown as ListingProperty;

/** Bordered box with a small floating label, matching the design. */
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block rounded-lg border border-yellow-400 bg-white px-3 py-2">
      <span className="text-xs text-gray-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full bg-transparent text-base font-medium text-gray-900 outline-none placeholder:text-gray-400";

// a saved listing may hold the type/category as an id, a name, or {id, name}; find its id in the list
function savedId(
  list: { id: number | string; name: string }[],
  saved: unknown,
): string {
  const v = (saved as { id?: unknown; name?: unknown } | null) ?? null;
  const key = String(
    typeof v === "object" && v ? (v.id ?? v.name) : (saved ?? ""),
  );
  const hit = list.find((o) => String(o.id) === key || o.name === key);
  return hit ? String(hit.id) : "";
}

/** One form for both create and edit — `property` present means edit. */
function AddListingForm({
  property,
  onClose,
}: {
  property?: Property;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(
    property?.purpose?.toLowerCase() === "rent" ? "Rent" : "Buy",
  );
  const [saving, setSaving] = useState(false);
  type Option = { id: number | string; name: string };
  const [propertyTypes, setPropertyTypes] = useState<Option[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  // amenities managed in Admin → Manage Category → Amenities and facilities
  const [amenities, setAmenities] = useState<
    { id: number | string; label: string }[]
  >([]);
  useEffect(() => {
    listItems(Endpoints.amenities).then((r) =>
      setAmenities(
        (r.data ?? [])
          .filter((a) => a.status !== "inactive")
          .map((a) => ({ id: a.id, label: a.name })),
      ),
    );
    // the API takes type/category as ids, so keep id + name
    const active = (r: Awaited<ReturnType<typeof listItems>>) =>
      (r.data ?? [])
        .filter((t) => t.status !== "inactive")
        .map((t) => ({ id: t.id, name: t.name }));
    listItems(Endpoints.propertyTypes).then((r) => setPropertyTypes(active(r)));
    listItems(Endpoints.propertyCategories).then((r) =>
      setCategories(active(r)),
    );
  }, []);
  const [error, setError] = useState("");
  // picked photos, kept in state so they can be previewed and removed before upload
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const MAX_PHOTOS = 10;
  function addPhotos(files: FileList | null) {
    const picked = Array.from(files ?? []).filter((f) =>
      f.type.startsWith("image/"),
    );
    setPhotos((prev) => {
      const next = [
        ...prev,
        ...picked.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ];
      if (next.length > MAX_PHOTOS) toast.error(`Up to ${MAX_PHOTOS} images`);
      next.slice(MAX_PHOTOS).forEach((p) => URL.revokeObjectURL(p.url));
      return next.slice(0, MAX_PHOTOS);
    });
  }
  function removePhoto(url: string) {
    URL.revokeObjectURL(url);
    setPhotos((prev) => prev.filter((p) => p.url !== url));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const body = new FormData(el);

    body.set("purpose", tab);
    body.set("is_auction", String(el.is_auction.checked));
    // checkboxes post repeated keys; API wants a JSON id array
    body.set(
      "amenity_ids",
      JSON.stringify(body.getAll("amenity_ids").map(Number)),
    );

    // photos come from state (the input is cleared after each pick); an edit
    // with no new files must not blank out existing photos, so send none then
    body.delete("photos");
    photos.forEach((p) => body.append("photos", p.file));

    setSaving(true);
    setError("");
    const res = property
      ? await updateProperty(property.id, body)
      : await createProperty(body);
    setSaving(false);
    if (res.success) onClose();
    else setError(res.message || "Could not save listing.");
  }

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2 rounded-lg border border-yellow-400 bg-white px-4 py-2 font-bold text-yellow-600">
          {property ? "Edit Listing" : "Add New Listing"}
          <Image src={mylistingsicon} alt="my listing" className="size-4" />
        </span>
      </div>
      <p className="italic text-gray-600">
        Fill in the details below to list your property.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
      >
        {/* Tabs + auction toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            {["Buy", "Rent"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg border border-yellow-400 px-8 py-2 font-bold ${
                  tab === t
                    ? "bg-yellow-400 text-white"
                    : "bg-white text-gray-700"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-bold text-gray-900">
            <Gavel className="size-6 text-gray-700" />
            Auction Property
            <input
              type="checkbox"
              name="is_auction"
              defaultChecked={property?.is_auction}
              className="size-4 accent-yellow-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Property Type">
            <select
              // remount once types load so defaultValue can select the saved type
              key={propertyTypes.length}
              name="type"
              className={inputClass}
              defaultValue={savedId(propertyTypes, property?.type)}
            >
              <option value="">Select Property Type</option>
              {propertyTypes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Category of Property">
            <select
              key={categories.length}
              name="category"
              className={inputClass}
              defaultValue={savedId(categories, property?.category)}
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Property Title">
            <input
              name="title"
              defaultValue={property?.title}
              className={inputClass}
              placeholder="Enter Property Title"
            />
          </Field>
          {tab === "Rent" ? (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price">
                <input
                  name="price_range"
                  type="number"
                  min={0}
                  defaultValue={property?.price_range}
                  className={inputClass}
                  placeholder="Enter Price"
                />
              </Field>
              <Field label="Price Per">
                <select
                  name="duration"
                  defaultValue={property?.duration ?? "weekly"}
                  className={inputClass}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </Field>
            </div>
          ) : (
            <Field label="Price Range">
              <input
                name="price_range"
                defaultValue={property?.price_range}
                className={inputClass}
                placeholder="Enter Price Range"
              />
            </Field>
          )}
        </div>

        <Field label="Property Description">
          <textarea
            name="description"
            defaultValue={property?.description}
            rows={3}
            className={`${inputClass} resize-none`}
            placeholder="Add Property Description Here..."
          />
        </Field>

        <p className="font-bold text-gray-500">Property Photos</p>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addPhotos(e.dataTransfer.files);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-blue-300 py-10 transition hover:bg-blue-50/50"
        >
          <UploadCloud className="size-10 text-blue-400" />
          <span className="font-bold text-blue-500">
            Drag &amp; drop images here or click to upload
          </span>
          <span className="text-xs text-gray-400">
            Upload up to 10 images (JPG, PNG - Max 5MB each)
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = ""; // let the same file be picked again after removing it
            }}
          />
        </label>
        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {photos.map((p, i) => (
              <div
                key={p.url}
                className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img
                  src={p.url}
                  alt={`Photo ${i + 1}`}
                  className="size-full object-cover"
                />
                {i === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(p.url)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-white/90 text-red-500 shadow hover:bg-white"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="No. of Bedroom">
            <input
              type="number"
              min={0}
              className={inputClass}
              name="bedrooms"
              defaultValue={property?.bedrooms}
              placeholder="Enter No. of Bedrooms"
            />
          </Field>
          <Field label="No. of Bathroom">
            <input
              type="number"
              min={0}
              className={inputClass}
              name="bathrooms"
              defaultValue={property?.bathrooms}
              placeholder="Enter No. of Bathrooms"
            />
          </Field>
          <Field label="No. of Cars">
            <input
              type="number"
              min={0}
              className={inputClass}
              name="car_spaces"
              defaultValue={property?.car_spaces}
              placeholder="Enter No. of Parking Spaces"
            />
          </Field>
          <Field label="Location">
            <input
              name="location"
              defaultValue={property?.location}
              className={inputClass}
              placeholder="Enter Property Location"
            />
          </Field>
          <Field label="Area in Square Feet">
            <input
              type="number"
              min={0}
              className={inputClass}
              name="area_sqft"
              defaultValue={property?.area_sqft}
              placeholder="Enter Area in Square Feet"
            />
          </Field>
          <Field label="Date of Inspection">
            <input
              type="date"
              name="inspection_date"
              defaultValue={property?.inspection_date}
              className={inputClass}
            />
          </Field>
          <Field label="Time of Inspection">
            <input
              type="time"
              name="inspection_time"
              defaultValue={property?.inspection_time}
              className={inputClass}
            />
          </Field>
          <fieldset className={amenities.length ? "md:col-span-2" : "hidden"}>
            <legend className="mb-2 text-sm font-bold text-gray-500">
              Amenities &amp; Facilities
            </legend>
            <div className="flex flex-wrap gap-2">
              {amenities.map((a) => (
                <label key={a.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="amenity_ids"
                    value={a.id}
                    defaultChecked={property?.amenities?.some(
                      (x) => String(x.id) === String(a.id),
                    )}
                    className="peer sr-only"
                  />
                  <span className="flex items-center gap-1.5 rounded-full border-2 border-[#E1AB18]/40 bg-white px-4 py-1.5 text-sm font-semibold text-gray-600 transition peer-checked:border-[#E1AB18] peer-checked:bg-[#FFF4D6] peer-checked:text-[#9A7300] peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 [&>svg]:hidden peer-checked:[&>svg]:block">
                    <Check className="size-4" />
                    {a.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {error && <p className="text-sm font-bold text-red-500">{error}</p>}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 rounded-full border border-gray-200 px-6 py-2 font-bold text-red-500 shadow-sm"
          >
            Cancel
            <XCircle className="size-4" />
          </button>
          <button
            type="button"
            className="rounded-full border border-gray-200 px-6 py-2 font-bold text-yellow-600 shadow-sm"
          >
            Preview
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-blue-500 px-6 py-2 font-bold text-white shadow-sm disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : property
                ? "Update Listing"
                : "Save Listings"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default function AgentPanelMyListings() {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [items, setItems] = useState<Property[]>([]);
  const [statsData, setStatsData] = useState<PropertyStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [list, stats] = await Promise.all([
      listProperties(),
      getPropertyStats(),
    ]);
    if (list.success && Array.isArray(list.data)) setItems(list.data);
    if (stats.success && stats.data) setStatsData(stats.data);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    // Dashboard "Add New Listing" links here with ?add=1
    if (new URLSearchParams(window.location.search).has("add")) setAdding(true);
  }, []);

  if (adding || editing)
    return (
      <AddListingForm
        property={editing ?? undefined}
        onClose={() => {
          setAdding(false);
          setEditing(null);
          load();
        }}
      />
    );

  async function handleDelete(id: number | string) {
    if (!window.confirm("Delete this listing?")) return;
    const res = await deleteProperty(id);
    if (!res.success)
      return toast.error(res.message || "Failed to delete listing.");
    toast.success("Listing deleted.");
    setItems((prev) => prev.filter((p) => p.id !== id));
    load();
  }

  const stats = buildStats(statsData);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_300px]">
      <main className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            style={{
              background:
                "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
            }}
            className="flex items-center gap-8 rounded-2xl border border-transparent px-4 py-2 text-2xl font-bold text-[#E1AB18] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]"
          >
            My Listings
            <Image
              src={mylistingsicon}
              alt="my listing icon"
              className="size-11"
            />
          </span>
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-2 rounded-lg border border-yellow-400 bg-white px-4 py-2 font-bold text-yellow-600"
          >
            <PlusCircle className="size-4" />
            Add New Listing
          </button>
        </div>
        <p className="font-serif text-2xl italic text-[#64748B]">
          Manage and view all your listed properties.
        </p>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className={`flex items-center gap-3 rounded-xl p-4 ${TILE}`}
            >
              <Image src={Icon} alt="icons" className="size-14" />
              <div>
                <p className="text-lg font-bold text-[#2495FF]">{label}</p>
                <p className="text-2xl font-bold text-[#0F172A]">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <select className="rounded-lg border border-gray-200 px-3 py-2 text-gray-700">
              <option>All Status</option>
              <option>Active</option>
              <option>Sold</option>
            </select>
            <select className="rounded-lg border border-gray-200 px-3 py-2 text-gray-700">
              <option>Property Type</option>
              <option>Apartment</option>
              <option>Villa</option>
              <option>Commercial</option>
            </select>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-gray-300 px-3 py-2">
            <input
              type="text"
              placeholder="Search Documents"
              className="w-40 text-sm text-gray-600 outline-none placeholder:italic"
            />
            <Search className="size-4 shrink-0 text-gray-400" />
          </span>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        )}
        {!loading && items.length === 0 && (
          <p className="text-gray-500">No listings yet.</p>
        )}

        {/* Listings grid */}
        <div className="grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 [&>div]:w-full [&>div]:max-w-[380px]">
          {items.map((p) => (
            <div key={p.id} className="space-y-2">
              <PropertyListingCard
                property={toListing(p)}
                listingVariant={
                  (p.purpose?.toLowerCase() as ListingVariant) ?? "buy"
                }
                disableHoverScale
              />
              <div className="grid grid-cols-4 gap-1.5">
                <button className="rounded-md bg-blue-500 py-1.5 text-xs font-semibold text-white">
                  View
                </button>
                <button
                  onClick={() => setEditing(p)}
                  className="rounded-md bg-orange-400 py-1.5 text-xs font-semibold text-white"
                >
                  Edit
                </button>
                <button className="rounded-md bg-green-500 py-1.5 text-xs font-semibold text-white">
                  Promote
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="rounded-md bg-red-500 py-1.5 text-xs font-semibold text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AgentPanelRightRail />
    </div>
  );
}
