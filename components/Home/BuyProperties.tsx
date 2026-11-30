"use client";

import React from "react";
import Image from "next/image";
import { PropertySlider } from "./PropertySlider";

import { newlyListedBuyProperties } from "@/lib/properties/buy/sections";
import { useApiListings } from "@/lib/properties/useApiListings";
import calender from "@/public/buycalender.svg";
import backgroundimg from "@/public/homepageheadingbackground.svg";
import sale from "@/public/homepagesaleicon.svg";
import heading from "@/public/homepageheadingicons/sale.svg";

const SectionHeading = ({ title }: { title: string }) => (
  <div className="flex justify-center mb-4">
    <Image src={heading} alt="heading " />
  </div>
);

export default function BuyProperties() {
  const live = useApiListings("buy").map((p) => ({
    ...p,
    dateicon: calender,
    iconImages: p.buyiconImages,
  }));
  return (
    <div className="max-w-screen-2xl mx-auto py-5">
      <div className="px-5 ">
        <SectionHeading title="Property for sale" />
        <PropertySlider
          properties={live.length ? live : newlyListedBuyProperties}
          listingVariant="buy"
        />
      </div>
    </div>
  );
}
