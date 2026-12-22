"use client";

import { useEffect, useState } from "react";
import { getUnreadTotal } from "@/lib/api/leads";

// red count next to "Messages" in the panel sidebars
export default function ChatUnreadBadge() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const load = () => getUnreadTotal().then((r) => setCount(r.data?.total_unread ?? 0));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  if (!count) return null;
  return (
    <span className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FF0000] px-1.5 text-xs font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}
