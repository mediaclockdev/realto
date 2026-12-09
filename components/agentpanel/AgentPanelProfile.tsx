"use client";

import { PanelSkeleton } from "@/components/Skeleton";
import Image, { type StaticImageData } from "next/image";
import { CheckCircle2, XCircle, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getAgentProfile, updateAgentProfile, Agent } from "@/lib/api/profile";
import toast from "react-hot-toast";

import {
  getAgentDashboard,
  photoUrl,
  type DashboardStats,
} from "@/lib/api/properties";
import linkedinIcon from "@/public/logos_linkedin.svg";
import instagramIcon from "@/public/logos_instagram.svg";
import facebookIcon from "@/public/logos_facebook.svg";
import whatsappIcon from "@/public/whatsapp.svg";
import twitterIcon from "@/public/logos_twitter.svg";
import youtubeIcon from "@/public/logos_youtube-icon.svg";
import tiktokIcon from "@/public/tiktok.svg";
import snapchatIcon from "@/public/snapchat.svg";
import tumblrIcon from "@/public/tumbluriconhotel.svg";

import austrilaFlag from "@/public/austrilaflag.svg";
import chinaFlag from "@/public/agentpanelicons/chinaflag2.svg";
import franceFlag from "@/public/Franceflag.svg";
import indiaFlag from "@/public/India.svg";
import earthIcon from "@/public/earth.svg";
import spainFlag from "@/public/spain.svg";
import vietnamFlag from "@/public/vietnam.svg";
import serbiaFlag from "@/public/serbia.svg";
import greekFlag from "@/public/greek.svg";
import malaysianFlag from "@/public/malasyianflag.svg";
import germanFlag from "@/public/germanyflag.svg";
import thaiFlag from "@/public/thailandflag.svg";
import israelFlag from "@/public/israelflag.svg";
import italyFlag from "@/public/italy.svg";
import indonesianFlag from "@/public/indonesianflag.svg";
import turkishFlag from "@/public/turkishflag.svg";
import portugueseFlag from "@/public/portuguese.svg";
import koreanFlag from "@/public/koreanflag.svg";
import cambodiaFlag from "@/public/cambodia.svg";
import iranFlag from "@/public/iranflag.svg";
import profileicon from "@/public/agentpanelicons/sidebarprofileicon.svg";
import totaldealsicon from "@/public/agentpanelicons/profiletotaldealsicon.svg";
import activelistingicon from "@/public/agentpanelicons/profileactivelistingicon.svg";
import camericon from "@/public/agentpanelicons/profilecameraicon.svg";
import languageWorld from "@/public/languageworld.svg";
import licenseIcon from "@/public/agentpanelicons/profiledl.svg";
import mailIcon from "@/public/agentpanelicons/profilemailicon.svg";
import telephoneIcon from "@/public/agentpanelicons/profiletelephoneicon.svg";
import mobileIcon from "@/public/agentpanelicons/profilephoneicon.svg";
import locationIcon from "@/public/agentpanelicons/profilelocationicon.svg";
import globeIcon from "@/public/agentpanelicons/profileglobalicon.svg";
import vimeoicon from "@/public/agentpanelicons/profilesocialiconvimeo.svg";
import editIcon from "@/public/agentpanelicons/profileEditicon.svg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";

const SECTION =
  "rounded-xl bg-white p-4 shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";

const HEADING_PILL =
  "flex w-full items-center gap-8 rounded-full bg-[#F1F3F2] py-2.5 pl-4 pr-8 text-3xl font-bold text-[#4A90F0] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";

const TILE =
  "bg-[linear-gradient(135deg,#D8EFFD_0%,#E9EDFE_100%)] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF,inset_0_4px_4px_0_rgba(43,108,176,0.2)]";

const statTiles = [
  { label: "Closed Deals", key: "closed_deals", icon: totaldealsicon },
  { label: "Active Listings", key: "active_listings", icon: activelistingicon },
] as const;

const socialLinks: { label: string; image?: StaticImageData }[] = [
  { label: "LinkedIn", image: linkedinIcon },
  { label: "Instagram", image: instagramIcon },
  { label: "Facebook", image: facebookIcon },
  { label: "Whatsapp", image: whatsappIcon },
  { label: "X", image: twitterIcon },
  { label: "Youtube", image: youtubeIcon },
  { label: "Tik Tok", image: tiktokIcon },
  { label: "Snapchat", image: snapchatIcon },
  { label: "Vimeo", image: vimeoicon },
  { label: "Tumbler", image: tumblrIcon },
];

const languages = [
  {
    name: "English",
    native: "English",
    flag: austrilaFlag,
  },
  { name: "Chinese", native: "普通话", flag: chinaFlag },
  {
    name: "French",
    native: "Français",
    flag: franceFlag,
  },
  { name: "Indian", native: "हिन्दी", flag: indiaFlag },
  { name: "Arabic", native: "عربي", flag: earthIcon },
  { name: "Spanish", native: "Español", flag: spainFlag },
  {
    name: "Vietnamese",
    native: "Tiếng Việt",
    flag: vietnamFlag,
  },
  { name: "Serbian", native: "Српски", flag: serbiaFlag },
  { name: "Greek", native: "Ελληνικά", flag: greekFlag },
  {
    name: "Malaysian",
    native: "Bahasa Melayu",
    flag: malaysianFlag,
  },
  { name: "German", native: "Deutsch", flag: germanFlag },
  { name: "Thai", native: "ไทย", flag: thaiFlag },
  { name: "Hebrew", native: "עברית", flag: israelFlag },
  { name: "Italian", native: "Italiano", flag: italyFlag },
  {
    name: "Indonesian",
    native: "Bahasa Indonesia",
    flag: indonesianFlag,
  },
  { name: "Turkish", native: "Türkçe", flag: turkishFlag },
  {
    name: "Portuguese",
    native: "Português",
    flag: portugueseFlag,
  },
  { name: "Korean", native: "한국어", flag: koreanFlag },
  { name: "Cambodian", native: "ខ្មែរ", flag: cambodiaFlag },
  { name: "Persian", native: "فارسی", flag: iranFlag },
];

function StatusDot({ valid }: { valid: boolean }) {
  return valid ? (
    <CheckCircle2 className="size-4 shrink-0 fill-green-500 text-white" />
  ) : (
    <XCircle className="size-4 shrink-0 fill-red-500 text-white" />
  );
}

function FieldBox({
  label,
  value,
  name,
  image,
  valid,
  full,
  rules,
}: {
  label: string;
  value: string;
  name: string;
  image?: StaticImageData;
  valid: boolean;
  full?: boolean;
  // native validation attrs (required, type, pattern...): the browser blocks submit and shows the message
  rules?: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <label
      className={`flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E1AB18] px-4 py-2.5 ${
        full ? "sm:col-span-2" : ""
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm text-gray-500">
          <StatusDot valid={valid} />
          {label}
        </span>
        <input
          type="text"
          name={name}
          defaultValue={value}
          {...rules}
          className="mt-0.5 w-full text-xl text-gray-900 outline-none placeholder:text-gray-400"
        />
      </span>

      {image && (
        <Image
          src={image}
          alt="icons"
          className="size-12 shrink-0 object-contain"
        />
      )}
    </label>
  );
}

const PHONE = {
  type: "tel",
  pattern: "\\+?[0-9 ]{8,15}",
  title: "8-15 digits, may start with + (spaces allowed)",
};

export default function AgentPanelProfile() {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [dash, setDash] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAgentDashboard().then((r) => r.success && r.data && setDash(r.data));
    async function fetchProfile() {
      const res = await getAgentProfile();
      if (res.success && res.data) {
        setAgent(res.data);
      } else {
        setError(res.message || "Failed to load profile details.");
      }
      setLoading(false);
    }
    fetchProfile();
  }, []);

  const personalFields = [
    {
      label: "Full Name",
      name: "name",
      rules: { required: true, minLength: 2 },
      value: agent?.name || "",
      image: licenseIcon,
      valid: !!agent?.name,
    },
    {
      label: "Email Address",
      name: "email",
      rules: { required: true, type: "email" },
      value: agent?.email || "",
      image: mailIcon,
      valid: !!agent?.email,
    },
    {
      label: "Phone Number",
      name: "phone",
      rules: { required: true, ...PHONE },
      value: agent?.phone || "",
      image: mobileIcon,
      valid: !!agent?.phone,
    },
    {
      label: "Landline",
      name: "landline_no",
      rules: PHONE,
      value: agent?.landline_no || "",
      image: telephoneIcon,
      valid: !!agent?.landline_no,
    },
    {
      label: "Address",
      name: "address",
      rules: { required: true },
      value: agent?.address || "",
      image: locationIcon,
      valid: !!agent?.address,
      full: true,
    },
    {
      label: "Company Name",
      name: "company_name",
      rules: { required: true },
      value: agent?.company_name || "",
      valid: !!agent?.company_name,
    },
    {
      label: "Your Title",
      name: "title",
      value: agent?.title || "",
      valid: !!agent?.title,
    },
    {
      label: "Website",
      name: "website",
      rules: { type: "url", placeholder: "https://" },
      value: agent?.website || "",
      image: globeIcon,
      valid: !!agent?.website,
      full: true,
    },
    {
      label: "Company Address",
      name: "company_address",
      value: agent?.company_address || "",
      valid: !!agent?.company_address,
      full: true,
    },
    {
      label: "Member Since (Year)",
      name: "member_since",
      value: agent?.member_since || "",
      rules: { type: "number", min: 1950, max: new Date().getFullYear() },
      valid: !!agent?.member_since,
    },
    {
      label: "License No.",
      name: "license_no",
      value: agent?.license_no || "",
      rules: { required: true },
      valid: !!agent?.license_no,
    },
    {
      label: "Total Experience (Years)",
      name: "total_experience",
      value: agent?.total_experience?.toString() || "",
      rules: { type: "number", min: 0, max: 70 },
      valid: !!agent?.total_experience,
    },
  ];
  const bio = {
    label: "About / Bio",
    value: agent?.bio || "",
    valid: !!agent?.bio,
  };

  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState("");
  // languages comes back as an array, or as a JSON string like '["English","Spanish"]'
  const spoken = (() => {
    const v: unknown = agent?.languages;
    let list: unknown = v;
    if (typeof v === "string") {
      try {
        list = JSON.parse(v);
      } catch {
        list = v.split(",");
      }
    }
    return Array.isArray(list)
      ? list.map((l) => String(l).trim().toLowerCase())
      : [];
  })();

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    formData.set("languages", JSON.stringify(formData.getAll("lang")));
    formData.delete("lang");
    if (!(formData.get("image") as File | null)?.size) formData.delete("image");

    const res = await updateAgentProfile(formData);
    setSaving(false);
    if (res.success) {
      toast.success("Profile updated successfully!");
      if (res.data) setAgent(res.data);
      setPreview("");
    } else {
      toast.error(res.message || "Failed to update profile.");
    }
  }

  if (loading) return <PanelSkeleton />;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  return (
    <form onSubmit={onSave} className="space-y-5">
      <div>
        <p className="flex w-40 items-center justify-between gap-2 rounded-lg border border-yellow-400 bg-white px-2 py-2 font-bold text-[#E1AB18]">
          Profile
          <Image src={profileicon} alt="profile icon" width={32} height={32} />
        </p>
        <p className="mt-2 italic text-[#64748B] font-normal">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* Profile header + stats */}
      <div className={SECTION}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Image
                src={
                  preview ||
                  (agent?.image
                    ? photoUrl(agent.image)
                    : "/agentpanelicons/sidebarprofileicon.svg")
                }
                unoptimized={!!preview}
                alt={agent?.name || "Profile Picture"}
                width={240}
                height={240}
                className="size-60 rounded-full object-cover"
              />
              <label
                className="absolute bottom-0 right-0 cursor-pointer"
                aria-label="Change photo"
              >
                <Image
                  src={camericon}
                  alt="camera icon"
                  className="size-auto "
                />
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setPreview(URL.createObjectURL(f));
                  }}
                />
              </label>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#2495FF]">{agent?.name}</p>
              <p className="text-lg text-[#424656] font-medium">
                {[agent?.title, agent?.address].filter(Boolean).join(" • ")}
              </p>
              <p className="text-base text-[#737687] font-medium">
                {agent?.created_at && "Member since "}
                {agent?.created_at
                  ? new Date(agent.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })
                  : ""}
              </p>
            </div>
          </div>
          <button
            className={`relative ml-10 mt-8 rounded-lg border border-gray-300 bg-white px-12 py-3 text-base font-bold text-[#004BCA] ${SOFT_SHADOW}`}
          >
            <Image
              src={editIcon}
              alt=""
              className="absolute -left-1 -top-4 size-16 -rotate-6 object-contain"
            />
            Edit Profile
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-200 pt-4">
          {statTiles.map(({ label, key, icon: Icon }) => (
            <div
              key={label}
              className={`flex items-center gap-3 rounded-xl ${TILE} p-4`}
            >
              <Image src={Icon} alt="icons" className="size-12" />

              <div>
                <p className="text-lg font-bold text-[#0496FF]">{label}</p>
                <p className="text-2xl font-bold text-[#191C1E]">
                  {dash?.[key] ?? "–"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        {/* Left column */}
        <div className="space-y-5">
          <div className={SECTION}>
            <p className={HEADING_PILL}>Personal Information</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {personalFields.map((field) => (
                <FieldBox key={field.label} {...field} />
              ))}
              <label className="rounded-2xl border-2 border-[#E1AB18] px-4 py-2.5 sm:col-span-2">
                <span className="flex items-center gap-1.5 text-sm text-gray-500">
                  <StatusDot valid={bio.valid} />
                  {bio.label}
                </span>
                <textarea
                  rows={3}
                  name="bio"
                  maxLength={1000}
                  defaultValue={bio.value}
                  className="mt-0.5 w-full resize-none text-xl text-gray-900 outline-none"
                />
              </label>
            </div>
          </div>

          <div className={SECTION}>
            <p className={HEADING_PILL}>
              <Link2 className="size-8 text-[#E1AB18]" />
              Social Media Links
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {socialLinks.map(({ label, image }) => (
                <label
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E1AB18] px-4 py-2.5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-gray-500">{label}</span>
                    <input
                      type="text"
                      placeholder="Enter Link"
                      className="mt-0.5 w-full text-xl text-gray-900 outline-none placeholder:text-gray-400"
                    />
                  </span>
                  {image && (
                    <Image
                      src={image}
                      alt=""
                      className="size-12 shrink-0 object-contain"
                    />
                  )}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Languages */}
        <div className={SECTION}>
          <p className={HEADING_PILL}>
            <Image src={languageWorld} alt="" className="size-14 shrink-0" />
            Languages
          </p>
          <p className="mt-2 italic text-gray-500">
            Select the languages you speak
          </p>
          <div className="mt-3 space-y-5">
            {languages.map(({ name, native, flag }) => {
              const checked = spoken.includes(name.toLowerCase());
              return (
                <label
                  key={name}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-[#E1AB18] px-3 py-1.5"
                >
                  <input
                    type="checkbox"
                    name="lang"
                    value={name}
                    defaultChecked={checked}
                    className="peer sr-only"
                  />
                  <span className="flex size-3 shrink-0 items-center justify-center rounded-full border-2 border-[#2495FF] peer-checked:border-green-500 peer-checked:bg-green-500 [&>svg]:hidden peer-checked:[&>svg]:block">
                    <CheckCircle2 className="size-4 text-white" />
                  </span>
                  <div className="relative h-9 w-10">
                    <Image
                      src={flag}
                      alt=""
                      width={60}
                      height={60}
                      className="absolute -top-4 rounded-full object-cover"
                    />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="text-base font-semibold text-gray-900">
                      {name}
                    </span>{" "}
                    <span className="text-sm text-gray-400">{native}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-8 py-3 font-bold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
