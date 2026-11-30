"use client";

import React from "react";
import Image, { StaticImageData } from "next/image";
import { mergeSaved, useSaved } from "@/lib/mergeSaved";
import anzbank from "../../public/anzbank.svg";
import aussiebank from "../../public/aussieBank.svg";
import nabbank from "../../public/nabbank.svg";
import macquirebank from "../../public/macquirebank.svg";
import mortgagechoicebank from "../../public/mortagagechoicebank.svg";
import stgeorgebank from "../../public/stgeorgebank.svg";
import ramsbank from "../../public/ramsbank.svg";
import athenabank from "../../public/athenabank.svg";
import commonwealthbank from "../../public/commonwealthbank.svg";
import westpacbank from "../../public/westpacbank.svg";
import amobank from "../../public/amobank.svg";
import austraibank from "../../public/austrailabank.svg";
import afghomeloans from "../../public/afghomeloans.svg";
import finspobank from "../../public/finspobank.svg";
import loanmarket from "../../public/loanmarket.svg";
import mortgagebroker from "../../public/mortgagebrokermelbourne.svg";
import adelaidehills from "../../public/adelaidehills.svg";
import brighten from "../../public/brightenbank.svg";
import darwinmortgage from "../../public/darwinmortgage.svg";
import tassie from "../../public/tassiehomeloans.svg";
import backgroundimg from "@/public/homepageheadingbackground1.svg";
import brokageheading from "@/public/brokageheading.svg";
import banksheading from "@/public/bankheading.svg";

interface BanksProps {
  heading?: string;
  headingImage?: StaticImageData;
  pillHeading?: boolean;
}

type Bank = { name: string; icon: string | StaticImageData; interest: string };
// "6.94" → "6.94% p.a."; text that already has a unit is kept
const rate = (v: unknown) => (/^[\d.]+$/.test(String(v)) ? `${v}% p.a.` : String(v));

const Banks = ({
  heading = "Brokerage & Banks",
  headingImage,
  pillHeading = false,
}: BanksProps) => {
  const builtIn: Bank[] = [
    { name: "Aussie", icon: aussiebank, interest: "6.94% p.a.%" },
    { name: "Nab bank", icon: nabbank, interest: "6.94% p.a.%" },
    {
      name: "Mortgage Choice",
      icon: mortgagechoicebank,
      interest: "6.94% p.a.%",
    },
    {
      name: "Australian Mortgage Options",
      icon: amobank,
      interest: "6.94% p.a.%",
    },
    { name: "ANZ bank", icon: anzbank, interest: "6.94% p.a.%" },
    { name: "St George bank", icon: stgeorgebank, interest: "6.94% p.a.%" },
    { name: "RAMS", icon: ramsbank, interest: "6.94% p.a.%" },
    { name: "ATHENA", icon: athenabank, interest: "6.94% p.a.%" },
    {
      name: "Commonwealth bank",
      icon: commonwealthbank,
      interest: "6.94% p.a.%",
    },
    { name: "Westpac bank", icon: westpacbank, interest: "6.94% p.a.%" },
    { name: "Macquire bank", icon: macquirebank, interest: "6.94% p.a.%" },
    { name: "Australia Bank", icon: austraibank, interest: "6.94% p.a.%" },
    { name: "Afghome Loans", icon: afghomeloans, interest: "6.94% p.a.%" },
    { name: "Finspon", icon: finspobank, interest: "6.94% p.a.%" },
    { name: "Loan Market", icon: loanmarket, interest: "6.94% p.a.%" },
    {
      name: "Mortgage Broker Melbourne",
      icon: mortgagebroker,
      interest: "6.94% p.a.%",
    },
    { name: "Adelaide Hills", icon: adelaidehills, interest: "6.94% p.a.%" },
    { name: "Brighten Bank", icon: brighten, interest: "6.94% p.a.%" },
    {
      name: "Darwin Mortgage Broker",
      icon: darwinmortgage,
      interest: "6.94% p.a.%",
    },
    { name: "Tassie Home Loans", icon: tassie, interest: "6.94% p.a.%" },
  ];
  const bank = mergeSaved(builtIn, useSaved("brokerages"), (row, image, old) => {
    const icon = image ?? old?.icon;
    return icon
      ? { name: row.name, icon, interest: row.percentage ? rate(row.percentage) : (old?.interest ?? "") }
      : null;
  });

  return (
    <div className="max-w-screen-2xl mx-auto px-5 py-5 overflow-hidden">
      {headingImage ? (
        <div className="flex justify-center mb-4">
          <Image src={headingImage} alt="heading" />
        </div>
      ) : pillHeading ? (
        <div className="flex justify-center mb-4">
          <div className="relative inline-flex items-center justify-center">
            <Image
              src={backgroundimg}
              alt="heading background"
              className="absolute inset-0 w-full h-full"
            />

            <h2 className="relative z-10 text-center font-extrabold font-amasis text-base lg:text-[32px] reel-text-heading px-8 py-4">
              {heading}
            </h2>
          </div>
        </div>
      ) : (
        <div className="flex justify-center mb-3">
          <div className="inline-flex gap-3 items-center border-2 border-[#6B7280] rounded-xl px-3 py-1">
            <Image src={brokageheading} alt="" />
            <h2 className="font-poppins font-bold text-2xl text-black text-center">
              {heading}
            </h2>
            <Image src={banksheading} alt="" />
          </div>
        </div>
      )}
      <div className="marquee-wrapper">
        <div
          className="marquee-track"
          style={{ animationDuration: `${bank.length * 3}s` }}
        >
          {[...bank, ...bank, ...bank].map((logo, i) => (
            <div
              key={i}
              className="logo-item flex flex-col items-center justify-between gap-3 px-6"
            >
              <div className="flex items-center justify-center w-[160px] h-[80px] relative">
                <Image
                  src={logo.icon}
                  alt={logo.name}
                  fill
                  unoptimized={typeof logo.icon === "string"}
                  className="object-contain"
                />
              </div>

              <p className="text-sm text-black font-poppins font-normal whitespace-nowrap text-center">
                {logo.name}&nbsp;
                <span className="font-bold text-black">{logo.interest}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Banks;
