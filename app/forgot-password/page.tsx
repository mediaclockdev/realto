import ForgotPassword from "@/components/Auth/ForgotPassword";

export default async function Page({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return <ForgotPassword role={role === "agent" ? "agent" : "user"} />;
}
