import Link from "next/link";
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
      <Link
        replace
        scroll={false}
        href="/login"
        className="mb-2 block text-sm font-bold text-[#2C63B5]"
      >
        ← Back
      </Link>
      <Signup isAgent={role === "agent"} />
    </Modal>
  );
}
