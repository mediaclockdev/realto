"use client";

import React, { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { mergeSaved, useSaved } from "@/lib/mergeSaved";

import indianflag from "../../public/India.webp";
import koreanflag from "../../public/koreanflag.webp";
import franceflag from "../../public/Franceflag.webp";
import chinaflag from "../../public/chinaflag.webp";
import israelflag from "../../public/israelflag.webp";
import world from "../../public/languageworld.svg";
import greek from "../../public/greek.webp";
import pakistan from "../../public/pakistan.webp";
import serbia from "../../public/serbia.webp";
import Iran from "../../public/iranflag.webp";
import spanish from "../../public/spain.webp";
import fijian from "../../public/fijian.webp";
import indonesia from "../../public/indonesianflag.webp";
import italy from "../../public/italy.webp";
import japan from "../../public/japan.webp";
import russia from "../../public/russianflag.webp";
import vietnam from "../../public/vietnam.webp";
import lebanese from "../../public/lebanese.webp";
import netherlands from "../../public/netherlands.webp";
import turkish from "../../public/turkish.webp";
import australia from "../../public/austrilaflag.webp";
import thailand from "../../public/thailandflag.webp";
import germany from "../../public/germanyflag.webp";
import philippines from "../../public/Philippineflag.webp";
import backgroundimg from "@/public/homepageheadingbackground2.svg";
// import bangladesh from "../../public/bangladesh.svg";
// import malasyia from "../../public/malasyianflag.svg";
// import samoan from "../../public/samoan.svg";
// import armenia from "../../public/armenia.svg";
// import burmese from "../../public/burmese.svg";
// import cambodia from "../../public/cambodia.svg";
// import croatian from "../../public/croatian.svg";
// import denmark from "../../public/denmark.svg";
// import finnish from "../../public/finnish.svg";
// import georgian from "../../public/georgian.svg";
// import hongkong from "../../public/hongkong.svg";
// import kurdistan from "../../public/kurdistan.svg";
// import macedonian from "../../public/macedonian.svg";
// import nepal from "../../public/nepal.svg";
// import polish from "../../public/polish.svg";
// import portuguese from "../../public/portuguese.svg";
// import romanian from "../../public/romanian.svg";
// import somali from "../../public/somali.svg";
// import tagalog from "../../public/tagalog.svg";
// import tongon from "../../public/tongan.svg";
// import ukrainian from "../../public/ukrainian.svg";
import left from "@/public/homepagearrowleft.svg";
import right from "@/public/homepagearrowright.svg";
import heading from "@/public/homepageheadingicons/languagesection.svg";

export const flags = [
  {
    name: "Australian English",
    country: "Australia",
    nativeName: "English",
    icon: australia,
    code: "au",
  },
  {
    name: "Chinese",
    country: "China",
    nativeName: "中文",
    icon: chinaflag,
    code: "ch",
  },
  {
    name: "French",
    country: "Frances",
    nativeName: "Français",
    icon: franceflag,
    code: "fr",
  },
  {
    name: "Hindi",
    country: "India",
    nativeName: "हिन्दी",
    icon: indianflag,
    code: "hi",
  },
  {
    name: "Arabic",
    country: "Lebanon",
    nativeName: "العربية",
    icon: lebanese,
    code: "lb",
  },
  {
    name: "Vietnamese",
    country: "Vietnam",
    nativeName: "Tiếng Việt",
    icon: vietnam,
    code: "vi",
  },
  {
    name: "Spanish",
    country: "Spain",
    nativeName: "Español",
    icon: spanish,
    code: "es",
  },
  {
    name: "Urdu",
    country: "Pakistan",
    nativeName: "اردو",
    icon: pakistan,
    code: "ur",
  },
  {
    name: "Serbian",
    country: "Serbia",
    nativeName: "Српски",
    icon: serbia,
    code: "sr",
  },
  {
    name: "Indonesian",
    country: "Indonesia",
    nativeName: "Bahasa Indonesia",
    icon: indonesia,
    code: "id",
  },
  { name: "Turkish", nativeName: "Türkçe", icon: turkish, code: "tr" },
  {
    name: "Korean",
    country: "Korea",
    nativeName: "한국어",
    icon: koreanflag,
    code: "ko",
  },
  {
    name: "Persian(Farsi)",
    country: "Iran",
    nativeName: "فارسی",
    icon: Iran,
    code: "fa",
  },
  {
    name: "Greek",
    country: "Greek",
    nativeName: "Ελληνικά",
    icon: greek,
    code: "gr",
  },

  {
    name: "Thai",
    country: "Thailand",
    nativeName: "ไทย",
    icon: thailand,
    code: "th",
  },
  {
    name: "German",
    country: "Germany",
    nativeName: "Deutsch",
    icon: germany,
    code: "de",
  },
  {
    name: "Filipino",
    country: "Philippines",
    nativeName: "Filipino",
    icon: philippines,
    code: "ph",
  },
  {
    name: "Fijian",
    country: "Fiji",
    nativeName: "VakaViti",
    icon: fijian,
    code: "fj",
  },
  {
    name: "Italian",
    country: "Italy",
    nativeName: "Italiano",
    icon: italy,
    code: "it",
  },
  {
    name: "Japanese",
    country: "Japan",
    nativeName: "日本語",
    icon: japan,
    code: "ja",
  },
  {
    name: "Dutch",
    counter: "Nederlands",
    nativeName: "Nederlands",
    icon: netherlands,
    code: "nl",
  },
  {
    name: "Russia",
    counter: "Russia",
    nativeName: "Русский",
    icon: russia,
    code: "ru",
  },
  {
    name: "Hebrew",
    country: "Israel",
    nativeName: "עברית",
    icon: israelflag,
    code: "is",
  },
];

const LanguageSelection = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<number | null>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    name: string;
    nativeName: string;
    rect: DOMRect;
  } | null>(null);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isAtEnd, setIsAtEnd] = useState(false);


  const languages = mergeSaved<{ name: string; nativeName: string; icon: string | StaticImageData }>(
    flags,
    useSaved("languages"),
    (row, image, old) => {
      const icon = image ?? old?.icon;
      return icon ? { name: String(row.language_name), nativeName: old?.nativeName ?? "", icon } : null;
    },
    "language_name",
  ).map((l, i) => ({ ...l, id: i + 1 }));

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      setScrollLeft(scrollLeft);
      setIsAtEnd(scrollLeft + clientWidth >= scrollWidth - 10);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      const newScrollPosition =
        direction === "left"
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: newScrollPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="max-w-screen-2xl mx-auto px-5 py-5">
      <div className="">
        <Image src={heading} alt="heading" />
      </div>

      <div className="relative group flex items-center gap-3">
        {scrollLeft > 10 && (
          <button
            onClick={() => scroll("left")}
            className="absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 z-10 rounded-full shadow-lg transition-opacity duration-300 mt-[-12] -ml-4"
          >
            <Image src={left} alt="arrow left" className="w-10 h-10 " />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex items-start gap-4 overflow-x-auto scrollbar-hide scroll-smooth pt-1 pb-1 flex-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {languages.map((lang) => {
            const isSelected = selectedLanguage === lang.id;

            return (
              <div
                key={lang.id}
                className="relative shrink-0 flex flex-col items-center w-[76px]"
              >
                <div className="flex flex-col items-center justify-center">
                  <div
                    onClick={() => setSelectedLanguage(lang.id)}
                    onMouseEnter={(e) => {
                      if (isSelected) {
                        setTooltipInfo({
                          name: lang.name,
                          nativeName: lang.nativeName,
                          rect: e.currentTarget.getBoundingClientRect(),
                        });
                      }
                    }}
                    onMouseLeave={() => setTooltipInfo(null)}
                    className={`rounded-full cursor-pointer transition-all duration-200 border-[3px] ${
                      selectedLanguage === lang.id
                        ? "bg-[linear-gradient(135deg,#FFD700,#FFC107,#FFB300)] bg-origin-border bg-clip-border border-transparent"
                        : "border-transparent"
                    }`}
                    title={lang.name}
                  >
                    <Image
                      src={lang.icon}
                      alt={lang.name}
                      width={70}
                      height={70}
                      unoptimized={typeof lang.icon === "string"}
                      className="aspect-square rounded-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col items-center mt-1 w-[76px]">
                    <p className="text-black text-xs font-medium w-full text-center leading-tight">
                      {lang.name}
                    </p>
                    <p className="text-gray-500 text-xs font-light font-poppins w-full text-center leading-tight break-words">
                      {lang.nativeName && `(${lang.nativeName})`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {tooltipInfo && (
          <div
            className="fixed z-[9999] pointer-events-none"
            style={{
              left: tooltipInfo.rect.left + tooltipInfo.rect.width / 2,
              top: tooltipInfo.rect.top - 8,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="bg-gray-900 text-white text-xs font-medium px-2 py-1 rounded-lg whitespace-nowrap">
              {[tooltipInfo.name, tooltipInfo.nativeName].filter(Boolean).join(" / ")}
            </div>
            <div className="w-3 h-3 bg-gray-900 rotate-45 -mt-1.5 mx-auto" />
          </div>
        )}

        {!isAtEnd && (
          <button
            onClick={() => scroll("right")}
            className="absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 z-10 shadow-lg rounded-full transition-opacity duration-300 -mr-4 mt-[-12]"
          >
            <Image src={right} alt="arrow right" className="w-10 h-10 " />
          </button>
        )}
      </div>
    </div>
  );
};

export default LanguageSelection;
