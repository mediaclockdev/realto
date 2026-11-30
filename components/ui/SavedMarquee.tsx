"use client";

import type { StaticImageData } from "next/image";
import { mergeSaved, useSaved, type SavedKey } from "@/lib/mergeSaved";
import MarqueeCards from "./MarqueeCards";

type Logo = { name: string; src: string | StaticImageData };

// Built-in logos ([name, image]) combined with the ones managed in the admin panel
export default function SavedMarquee({ source, logos }: { source: SavedKey; logos: [string, StaticImageData][] }) {
  const items = mergeSaved<Logo>(
    logos.map(([name, src]) => ({ name, src })),
    useSaved(source),
    (row, image, old) => {
      const src = image ?? old?.src;
      return src ? { name: row.name, src } : null;
    },
  );
  // src only: MarqueeCards prints a name under the logo when it gets one
  return <MarqueeCards items={items.map(({ src }) => ({ src }))} speed="fast" />;
}
