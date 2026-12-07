"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePagePath } from "@/lib/usePagePath";
import blueglassbackground from "@/public/loginbg.webp";
import usericon from "@/public/loginusericon.webp";
import Link from "next/link";
import realtologogif1 from "@/public/Realto Logo - 1.webp";
import realtologogif2 from "@/public/Realto Logo - 2.webp";
import realtologogif3 from "@/public/Realto Logo - 3.webp";
import realtologogif4 from "@/public/Realto Logo - 4.webp";
// import avatar from "@/public/avatar.png";x

const realtoLogos = [
  realtologogif1,
  realtologogif2,
  realtologogif3,
  realtologogif4,
];

const Header = () => {
  const pathname = usePagePath();
  const [logoIndex, setLogoIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(
      () => setLogoIndex((i) => (i + 1) % realtoLogos.length),
      30000,
    );
    return () => clearInterval(interval);
  }, []);

  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/agentpanel") ||
    pathname.startsWith("/userpanel") ||
    pathname.startsWith("/adminpanel");

  if (isAuthRoute) {
    return null;
  }

  const isTransparentHeader =
    pathname === "/homepage" ||
    pathname === "/studentResidency" ||
    pathname === "/flatmate" ||
    pathname === "/agentspage" ||
    pathname === "/broker" ||
    pathname === "/agents" ||
    pathname === "/commercial" ||
    pathname === "/hotel" ||
    pathname === "/rent" ||
    pathname === "/propertyListingpage" ||
    pathname.startsWith("/agents/") ||
    pathname.startsWith("/broker/");

  const isHome =
    pathname === "/homepage" ||
    pathname === "/rent" ||
    pathname === "/propertyListingpage";

  return (
    <header
      className={`w-full z-50 transition-all duration-300  ${
        isTransparentHeader
          ? "absolute top-0 left-0 text-white"
          : "relative bg-white border-b border-gray-200 shadow-sm"
      }`}
    >
      <div
        className={`max-w-screen-2xl mx-auto flex items-center justify-between ${
          isTransparentHeader
            ? "px-3 lg:px-5 py-2 lg:py-4"
            : "px-4 sm:px-6 lg:px-10 py-2 lg:py-2"
        }`}
      >
        {/* Logo */}
        <div className={isHome ? "w-32  lg:w-80" : "w-32 md:w-36  lg:w-48"}>
          <Link href="/homepage">
            <Image
              key={logoIndex}
              src={realtoLogos[logoIndex]}
              alt="Realto logo"
              priority
              unoptimized
              className="w-full h-auto"
            />
          </Link>
        </div>
        <Link
          href="/login"
          scroll={false}
          className={`relative flex shrink-0 cursor-pointer items-center gap-2 overflow-hidden transition-transform duration-200 active:scale-95 sm:h-12 sm:gap-2.5 sm:pr-6 ${
            isHome ? "lg:-top-10" : ""
          }`}
        >
          {/* loginbg.png is a 1536x1024 canvas holding a 1180x200 pill;
              this scale crops the padding so the pill fills the button */}
          {/* <Image
            src={blueglassbackground}
            alt=""
            fill
            loading="eager"
            className="scale-x-[1] scale-y-[1] "
          />
          <Image
            src={usericon}
            alt=""
            loading="eager"
            className="relative size-8 shrink-0 sm:size-9"
          />
          <span className="relative text-base font-bold text-white [text-shadow:_0_1px_2px_rgba(0,0,0,0.3)] sm:text-lg">
            Sign In
          </span> */}
          <Image
            src={blueglassbackground}
            alt="bg"
            width={160}
            height={41}
            className="lg:w-full lg:h-full"
          />
          <div className="absolute top-1/2 left-10 transform -translate-y-1/2 flex items-center justify-center gap-2">
            <Image
              src={usericon}
              alt=""
              width={35}
              height={34}
              loading="eager"
              className="size-8 lg:h-[34px] lg:w-[35px]"
            />
            <span className="relative font-bold text-white [text-shadow:_0_1px_2px_rgba(0,0,0,0.3)] text-sm lg:text-lg">
              Sign In
            </span>
          </div>
          {/* <Image
            src={signinbtn}
            alt="Sign In"
            loading="eager"
            className="relative w-24 h-auto sm:w-32"
          /> */}
        </Link>

      </div>
    </header>
  );
};

export default Header;
