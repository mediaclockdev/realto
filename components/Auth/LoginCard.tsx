import Image from "next/image";
import Link from "next/link";
import logo from "@/public/Realto Logo - 1.webp";
import Login from "@/components/Auth/Login";

const btn =
  "block w-full cursor-pointer rounded-xl py-3 sm:py-4 text-center text-base sm:text-xl font-bold text-white";

// User/Agent chooser, or the sign-in form once a role is picked.
// Used by the /login page and the /login popup (app/@modal/(.)login).
export default function LoginCard({ role }: { role?: string }) {
  return (
    <>
        {role === "agent" || role === "user" ? (
          <>
          <Link replace scroll={false} href="/login" className="mb-2 block text-sm font-bold text-[#2C63B5]">
            ← Back
          </Link>
          <Login isAgent={role === "agent"} />
          </>
        ) : (
          <div className="px-3 pt-1 pb-3 sm:px-5">
            <Image
              src={logo}
              alt="Realto logo"
              unoptimized
              className="mb-3 h-auto max-h-[16dvh] w-full object-contain"
            />
            <Link replace scroll={false} href="/login?role=user" className={`${btn} bg-[#5B93E0]`}>
              Continue as a User
            </Link>
            <div className="my-4 flex items-center gap-3 sm:my-5 sm:gap-4">
              <hr className="flex-1 border-gray-300" />
              <span className="font-bold">Or</span>
              <hr className="flex-1 border-gray-300" />
            </div>
            <Link replace scroll={false} href="/login?role=agent" className={`${btn} bg-[#2C63B5]`}>
              Continue as an Agent
            </Link>
          </div>
        )}
    </>
  );
}
