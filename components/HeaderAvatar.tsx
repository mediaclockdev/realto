"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import axiosClient from "@/lib/api/axiosClient";
import { photoUrl } from "@/lib/api/properties";

const PLACEHOLDER = "/agentpanelicons/sidebarprofileicon.svg";

// Header photo for the logged-in user, agent or admin; falls back to a plain icon.
export default function HeaderAvatar({ endpoint }: { endpoint: string }) {
  const [src, setSrc] = useState(PLACEHOLDER);
  const [name, setName] = useState("");
  useEffect(() => {
    axiosClient
      .get(endpoint)
      .then(({ data }) => {
        const d = data?.data;
        const p = d?.admin ?? d?.user ?? d?.profile ?? d ?? {};
        const img = p.image ?? p.profile_picture;
        if (typeof img === "string" && img) setSrc(photoUrl(img));
        setName(p.name ?? [p.first_name, p.last_name].filter(Boolean).join(" "));
      })
      .catch(() => {});
  }, [endpoint]);
  return (
    <Image
      src={src}
      alt={name || "Profile"}
      width={40}
      height={40}
      unoptimized
      className="size-10 rounded-full object-cover"
    />
  );
}
