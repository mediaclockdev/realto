"use client";

import { LogOut } from "lucide-react";
import styles from "./agentpanel/sidebar.module.css";

// Shared by the agent, user and admin sidebars
// ponytail: only clears the login on this device; call a server logout API here once there is one
function logout() {
  localStorage.removeItem("token");
  // full page load (not router.push) so no signed-in data stays in memory; replace() drops this page from history
  window.location.replace(
    window.location.pathname.startsWith("/adminpanel") ? "/adminpanel/login" : "/login",
  );
}

export default function LogoutButton() {
  return (
    <button type="button" onClick={logout} className={`${styles.item} cursor-pointer`}>
      <span className={styles.label}>Logout</span>
      <LogOut aria-hidden className="absolute right-3 size-6 text-red-500" />
    </button>
  );
}
