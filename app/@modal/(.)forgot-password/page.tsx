import ForgotPassword from "@/components/Auth/ForgotPassword";
import Modal from "@/components/Modal";

// "Forgot password?" from the login popup: same popup, reset form inside.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return (
    <Modal>
      <ForgotPassword popup role={role === "agent" ? "agent" : "user"} />
    </Modal>
  );
}
