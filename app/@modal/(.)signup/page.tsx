import Signup from "@/components/Auth/Signup";
import Modal from "@/components/Modal";

// "Sign Up" from the login popup: same popup, signup form inside.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return (
    <Modal>
      <Signup isAgent={role === "agent"} />
    </Modal>
  );
}
