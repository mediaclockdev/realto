import LoginCard from "@/components/Auth/LoginCard";
import Modal from "@/components/Modal";

// Intercepts in-app navigation to /login and shows it as a popup.
// Opening /login directly (refresh, shared link) still renders app/login/page.tsx.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return (
    <Modal>
      <LoginCard role={role} />
    </Modal>
  );
}
