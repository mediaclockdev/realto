"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import categoryicon from "@/public/agentpanelicons/sidebardocumentsicon.svg";
import { categoryGroups } from "./categoryGroups";
import { categoryItems, categoryOrder } from "@/components/Home/Category";
import { Endpoints } from "@/lib/api/Endpoints";
import {
  categoryImages, createItem, deleteItem, exportItems, listItems, updateItem, type ApiCategory, type Resource,
} from "@/lib/api/categories";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};
const field =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-[#E1AB18]";

type Category = {
  id: number;
  name: string;
  group: string;
  active: boolean;
  images: string[];
  extras: string[];
  apiId?: number | string; // set when the row is saved in the API
};

const readFile = (f: File) =>
  new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(f);
  });
const readFiles = (fs: File[]) => Promise.all(fs.filter((f) => f.size).map(readFile));

// Sections saved in the API: the endpoints, and the form fields for Name followed by each extra column
// `imageField` = form-data key for uploads (default "image")
const apis: Record<string, { endpoints: Resource; fields: string[]; csv: string; imageField?: string }> = {
  homepage: { endpoints: Endpoints.categories, fields: ["name", "description"], csv: "categories.csv" },
  language: { endpoints: Endpoints.languages, fields: ["language_name", "country_name"], csv: "languages.csv" },
  // ponytail: body fields assumed (name, image, status); adjust if the backend differs
  agency: { endpoints: Endpoints.agency, fields: ["name"], csv: "agencies.csv" },
  broker: { endpoints: Endpoints.brokerages, fields: ["name", "percentage"], csv: "brokerages.csv" },
  hotel: { endpoints: Endpoints.hotels, fields: ["name", "description"], csv: "hotels.csv" },
  studentResidency: { endpoints: Endpoints.studentPartners, fields: ["name", "description"], csv: "student-partners.csv" },
  commercial: { endpoints: Endpoints.commercialAgencies, fields: ["name", "description"], csv: "commercial-agencies.csv" },
  propertyType: { endpoints: Endpoints.propertyTypes, fields: ["name", "description"], csv: "property-types.csv" },
  propertyCategory: { endpoints: Endpoints.propertyCategories, fields: ["name"], csv: "property-categories.csv" },
  amenities: { endpoints: Endpoints.amenities, fields: ["name", "description"], csv: "amenities.csv", imageField: "images" },
};

const fromApi = (c: ApiCategory, id: number, group: string, fields: string[]): Category => ({
  id,
  name: String(c[fields[0]] ?? ""),
  group,
  active: c.status !== "inactive",
  images: categoryImages(c),
  extras: fields.slice(1).map((k) => String(c[k] ?? "")),
  apiId: c.id,
});

const blurOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && e.currentTarget.blur();

const bySlug = (slug?: string) => categoryGroups.find((g) => g.slug === slug);

export default function AdminPanelCategories({ group }: { group: string }) {
  const [items, setItems] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const current = bySlug(group)!;
  const imageLabel = "image" in current ? current.image : "Image";
  const multi = "multiImage" in current;
  const noImage = "noImage" in current;
  // JSON body for sections without images: plain fields + status
  const jsonBody = (values: string[], active: boolean) => ({
    ...Object.fromEntries(values.map((v, i) => [api.fields[i], v ?? ""]).filter(([k]) => k)),
    status: active ? "active" : "inactive",
  });
  const extraLabels = current.extras;
  const api = apis[group];

  // true while the API has no homepage categories yet → offer a one-time import of the built-in tiles
  const [canImport, setCanImport] = useState(false);
  const [importing, setImporting] = useState(false);

  const load = useCallback(
    (search = "") => {
      if (!api) return;
      listItems(api.endpoints, search).then((res) => {
        if (!res.success) return;
        const list = res.data ?? [];
        if (!search && group === "homepage") setCanImport(!list.length);
        setItems((l) => {
          const next = Math.max(0, ...l.map((x) => x.id)) + 1;
          const rows = list.map((c, i) => fromApi(c, next + i, group, api.fields));
          return [...l.filter((c) => c.group !== group), ...rows];
        });
      });
    },
    [group, api],
  );
  // search runs on the server (debounced)
  useEffect(() => {
    const t = setTimeout(() => load(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q, load]);

  async function importTiles() {
    if (!confirm(`Save all ${categoryItems.length} homepage tiles to the database?`)) return;
    setImporting(true);
    setCanImport(false);
    const failed: string[] = [];
    for (const t of categoryItems) {
      const body = new FormData();
      body.append("name", t.title);
      body.append("description", "");
      for (const img of t.imgs) {
        const blob = await (await fetch(img.src)).blob();
        body.append("image", new File([blob], img.src.split("/").pop()!, { type: blob.type }));
      }
      body.append("status", "active");
      if (!(await createItem(Endpoints.categories, body)).success) failed.push(t.title);
    }
    setImporting(false);
    if (failed.length) alert(`Could not import: ${failed.join(", ")}`);
    load();
  }

  const patch = (id: number, p: Partial<Category>) =>
    setItems((l) => l.map((c) => (c.id === id ? { ...c, ...p } : c)));

  // Saves to the API first when the row exists there, then updates the table
  async function save(c: Category, p: Partial<Category>, fields: Record<string, string> = {}, files: File[] = []) {
    if (!api) return patch(c.id, p);
    const next = { ...c, ...p };
    let res;
    if (c.apiId == null && noImage) {
      res = await createItem(api.endpoints, jsonBody([next.name, ...next.extras], next.active));
    } else if (c.apiId == null) {
      // row not in the API yet (just added) → create it
      const body = new FormData();
      [next.name, ...next.extras].forEach((v, i) => api.fields[i] && body.append(api.fields[i], v ?? ""));
      for (const src of next.images.filter((x) => !x.startsWith("data:"))) {
        const blob = await (await fetch(src)).blob();
        body.append(api.imageField ?? "image", new File([blob], src.split("/").pop()!.split("?")[0], { type: blob.type }));
      }
      files.forEach((f) => body.append(api.imageField ?? "image", f));
      body.append("status", next.active ? "active" : "inactive");
      res = await createItem(api.endpoints, body);
    } else if (files.length) {
      const body = new FormData();
      Object.entries(fields).forEach(([k, v]) => body.append(k, v));
      files.forEach((f) => body.append(api.imageField ?? "image", f));
      res = await updateItem(api.endpoints, c.apiId, body);
    } else {
      res = await updateItem(api.endpoints, c.apiId, fields);
    }
    if (!res.success) return alert(res.message || "Could not save changes");
    patch(c.id, p);
    load(q.trim()); // show what the API actually stored
  }

  // values = [name, ...extras] from the edit inputs; only changed fields are sent
  function commit(c: Category, values: string[]) {
    setEditing(null);
    const [name, ...extras] = values;
    if (!name) return;
    const old = [c.name, ...c.extras];
    const fields: Record<string, string> = {};
    values.forEach((v, i) => {
      if (v !== (old[i] ?? "") && api?.fields[i]) fields[api.fields[i]] = v;
    });
    if (values.every((v, i) => v === (old[i] ?? ""))) return;
    save(c, { name, extras }, fields);
  }

  async function remove(c: Category) {
    if (!confirm(`Delete "${c.name}"?`)) return;
    if (api && c.apiId != null) {
      const res = await deleteItem(api.endpoints, c.apiId);
      if (!res.success) return alert(res.message || "Could not delete category");
    }
    setItems((l) => l.filter((x) => x.id !== c.id));
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name")).trim();
    if (!name) return;
    const files = (f.getAll("image") as File[]).filter((x) => x.size);
    const extras = extraLabels.map((_, i) => String(f.get(`extra${i}`)).trim());
    if (api && noImage) {
      const res = await createItem(api.endpoints, jsonBody([name, ...extras], true));
      if (!res.success) return alert(res.message || "Could not add");
      form.reset();
      return load(q.trim());
    }
    if (api) {
      const body = new FormData();
      [name, ...extras].forEach((v, i) => body.append(api.fields[i], v));
      files.forEach((x) => body.append("image", x));
      body.append("status", "active");
      const res = await createItem(api.endpoints, body);
      if (!res.success) return alert(res.message || "Could not add");
      form.reset();
      return load(q.trim());
    }
    const images = await readFiles(files);
    setItems((l) => [
      ...l,
      {
        id: Math.max(0, ...l.map((c) => c.id)) + 1,
        name,
        group: current.slug,
        active: true,
        images,
        extras,
      },
    ]);
    form.reset();
  }

  const rows = items.filter(
    (c) => c.group === group && c.name.toLowerCase().includes(q.toLowerCase()),
  );
  if (group === "homepage") rows.sort((a, b) => categoryOrder(a.name) - categoryOrder(b.name));

  return (
    <div className="space-y-5 text-gray-900">
      <h1
        className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
        style={GOLD_BORDER}
      >
        Manage Category · {current.label}
        <Image src={categoryicon} alt="" className="size-10" />
      </h1>

      <section className="rounded-2xl bg-white p-4 shadow-[0_0_12px_#DDE3EE]">
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={add} className="flex flex-wrap items-center gap-3">
            <input name="name" required placeholder="Name" className={field} />
            {extraLabels.map((l, i) => (
              <input key={`${current.slug}-${i}`} name={`extra${i}`} placeholder={l} className={field} />
            ))}
            {!noImage && (
              <label className={`${field} flex cursor-pointer items-center gap-2 text-sm text-gray-600`}>
                {imageLabel}
                <input name="image" type="file" accept="image/*" multiple={multi} className="w-44 text-xs" />
              </label>
            )}
            <button
              className={`flex items-center gap-2 rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`}
              style={GOLD_BORDER}
            >
              <Plus className="size-6 rounded-full bg-[#D9A91B] p-1 text-white" strokeWidth={4} /> Add
            </button>
          </form>
          {(canImport || importing) && (
            <button
              type="button"
              onClick={importTiles}
              disabled={importing}
              className={`rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] disabled:opacity-60 ${SOFT_SHADOW}`}
              style={GOLD_BORDER}
            >
              {importing ? "Importing…" : "Import homepage tiles"}
            </button>
          )}
          <label className={`ml-auto flex w-64 items-center rounded-full bg-white px-4 py-2 ${SOFT_SHADOW}`}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Type to search"
              className="w-full bg-transparent italic outline-none placeholder:text-gray-400"
            />
            <Search className="size-6 text-[#E1AB18]" />
          </label>
          {api && group !== "homepage" && "export" in api.endpoints && (
            <button
              type="button"
              onClick={async () => {
                const res = await exportItems(api.endpoints as { export: string }, api.csv);
                if (!res.success) alert(res.message || "Could not export");
              }}
              className={`rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`}
              style={GOLD_BORDER}
            >
              Export CSV
            </button>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-[#EAF2FC] text-sm font-semibold text-[#0A7BD6]">
              <tr>
                {[...(noImage ? [] : [imageLabel]), "Name", ...extraLabels, "Status", "Action"].map((c, i) => (
                  <th key={i} className="px-4 py-3">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-gray-100"
                  // editing covers Name and every extra column; save once focus leaves the row
                  onBlur={(e) => {
                    if (editing !== c.id || e.currentTarget.contains(e.relatedTarget)) return;
                    commit(c, [...e.currentTarget.querySelectorAll<HTMLInputElement>("input[data-edit]")].map((i) => i.value.trim()));
                  }}
                >
                  {!noImage && <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {!multi && (
                        // single-image sections (flag, logo): click or hover the image to replace it
                        <label aria-label={`Change ${imageLabel.toLowerCase()}`} className="group relative cursor-pointer">
                          {c.images[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.images[0]} alt={c.name} className="h-10 w-16 object-contain" />
                          ) : (
                            <span className="flex h-10 w-16 items-center justify-center text-gray-400">—</span>
                          )}
                          <span className="absolute inset-0 flex items-center justify-center rounded bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                            <Pencil className="size-5 text-white" />
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (!file) return;
                              save(c, { images: [await readFile(file)] }, {}, [file]);
                            }}
                          />
                        </label>
                      )}
                      {multi && c.images.map((src, i) => (
                        <span key={i} className="group relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={c.name} className="h-10 w-16 object-contain" />
                          {multi && (
                            <button
                              aria-label="Remove image"
                              // ponytail: no API for removing one image yet, so this only changes the table
                              onClick={() => patch(c.id, { images: c.images.filter((_, j) => j !== i) })}
                              className="absolute inset-0 flex items-center justify-center rounded bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                            >
                              <Trash2 className="size-5 text-white" />
                            </button>
                          )}
                        </span>
                      ))}
                      {multi && !c.images.length && <span className="text-gray-400">—</span>}
                      {multi && (
                        <label aria-label="Add images" className="cursor-pointer">
                          <Plus className="size-6 rounded-full bg-[#D9A91B] p-1 text-white" strokeWidth={4} />
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (e) => {
                              const files = [...(e.target.files ?? [])];
                              e.target.value = "";
                              const added = await readFiles(files);
                              save(c, { images: [...c.images, ...added] }, {}, files);
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </td>}
                  <td className="px-4 py-3 font-semibold">
                    {editing === c.id ? (
                      <input data-edit autoFocus defaultValue={c.name} className={field} onKeyDown={blurOnEnter} />
                    ) : (
                      c.name
                    )}
                  </td>
                  {extraLabels.map((l, i) => (
                    <td key={i} className="px-4 py-3">
                      {editing === c.id ? (
                        <input data-edit defaultValue={c.extras[i]} placeholder={l} className={field} onKeyDown={blurOnEnter} />
                      ) : (
                        c.extras[i]
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => save(c, { active: !c.active }, { status: c.active ? "inactive" : "active" })}
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        c.active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {c.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="flex gap-3 px-4 py-3">
                    <button aria-label="Edit" onClick={() => setEditing(c.id)}>
                      <Pencil className="size-5 text-[#2F7BE8]" />
                    </button>
                    <button
                      aria-label="Delete"
                      onClick={() => remove(c)}
                    >
                      <Trash2 className="size-5 text-red-500" />
                    </button>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Nothing added yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
