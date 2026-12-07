"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// /login is always a popup: over the page you came from, or over the homepage
// when opened directly. This remembers that page.
let pageUnderPopup = "/homepage";

// The path of the page actually on screen (used by Header/Footer).
export function usePagePath() {
  const pathname = usePathname();
  const isPopup = pathname.startsWith("/login");
  const [pagePath, setPagePath] = useState(isPopup ? "/homepage" : pathname);
  if (!isPopup && pagePath !== pathname) setPagePath(pathname);
  useEffect(() => {
    // full URL incl. ?query, saved on each click before a link can change it to /login
    const save = () => {
      if (!location.pathname.startsWith("/login"))
        pageUnderPopup = location.pathname + location.search;
    };
    save();
    document.addEventListener("click", save, true);
    return () => document.removeEventListener("click", save, true);
  }, [pagePath]);
  return isPopup ? pagePath : pathname;
}

// Where closing the popup goes.
export const getPageUnderPopup = () => pageUnderPopup;
