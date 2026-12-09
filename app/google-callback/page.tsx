"use client";
import { useEffect } from "react";

// Google OAuth popup lands here; hand the id_token back to the opener and close
export default function GoogleCallback() {
  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const msg = {
      source: "google-auth",
      id_token: p.get("id_token"),
      state: p.get("state"),
      error: p.get("error"),
    };
    window.opener?.postMessage(msg, window.location.origin);
    // Google's pages can cut window.opener (COOP); a storage event still reaches the login tab
    localStorage.setItem("google-auth", JSON.stringify(msg));
    localStorage.removeItem("google-auth");
    window.close();
  }, []);
  return null;
}
