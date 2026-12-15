import ForgotPassword from "@/components/Auth/ForgotPassword";
import Modal from "@/components/Modal";

// Target of the reset link in the email, shown as a popup over the homepage (app/reset-password/page.tsx) (backend FRONTEND_RESET_PATH=/reset-password).
// ponytail: link carries email (and maybe token/role); no role = user; rename here if the email link uses others
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; reset_token?: string; email?: string; role?: string }>;
}) {
  const q = await searchParams;
  const token = q.token ?? q.reset_token;
  const role = q.role === "agent" || q.role === "admin" ? q.role : "user";
  // e.g. /reset-password?email=a%40b.com -> code step for that email; no params -> full email -> code -> password flow
  return (
    <Modal>
      <ForgotPassword popup role={role} link={token || q.email ? { token, email: q.email } : undefined} />
    </Modal>
  );
}
