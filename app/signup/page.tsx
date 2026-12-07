import Signup from "@/components/Auth/Signup";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#1E1E1E] p-2">
      <section className="w-full max-w-lg rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-2">
        {/* plain <a>: full page load, so /login opens as a page, not the popup */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/login" className="mb-2 block text-sm font-bold text-[#2C63B5]">
          ← Back
        </a>
        <Signup isAgent={role === "agent"} />
      </section>
    </main>
  );
}
