"use client";
import raywhite from "../../public/raywhite.svg";
import Image, { type StaticImageData } from "next/image";
import bengiang from "../../public/bengiang.svg";
import century from "../../public/century21.svg";
import rw from "../../public/r&w.svg";
import sp from "../../public/sppartners.svg";
import mcgrath from "../../public/mcgrath.svg";
import savills from "../../public/savills.svg";
import wiseberry from "../../public/wiseberry.svg";
import prd from "../../public/prd.svg";
import richard from "../../public/richardmethews.svg";
import ljhooker from "../../public/ljhooker.svg";
import firstnational from "../../public/firstnational.svg";
import belle from "../../public/belle.svg";
import ronis from "../../public/ronisrealestate.svg";
import harcourts from "../../public/harcourts.svg";
import quest from "../../public/questrealestate.svg";
import combined from "../../public/combinedCommercial.svg";
import professional from "../../public/professionalsrealestate.svg";
import infinity from "../../public/infinityrealestate.svg";
import aria from "../../public/aria.svg";
import bobb from "../../public/bobbestate.svg";
import pace from "../../public/pace.svg";
import rainehorne from "../../public/rainehorne.svg";
import elder from "../../public/elderrealestate.svg";
import SavedMarquee from "../ui/SavedMarquee";
import heading from "@/public/homepageheadingicons/realestateagency.svg";

const partners: [string, StaticImageData][] = [
  ["Ray White", raywhite],
  ["Ben Giang", bengiang],
  ["Century 21", century],
  ["Richardson & Wrench", rw],
  ["SP Partners", sp],
  ["McGrath", mcgrath],
  ["Savills", savills],
  ["Wiseberry", wiseberry],
  ["PRD", prd],
  ["Richard Matthews", richard],
  ["LJ Hooker", ljhooker],
  ["First National", firstnational],
  ["Belle", belle],
  ["Ronis Real Estate", ronis],
  ["Harcourts", harcourts],
  ["Quest Real Estate", quest],
  ["Combined Commercial", combined],
  ["Professionals", professional],
  ["Infinity Real Estate", infinity],
  ["Aria", aria],
  ["Bobb Estate", bobb],
  ["Pace", pace],
  ["Raine & Horne", rainehorne],
  ["Elders Real Estate", elder],
];

export default function RealEstateAgents({
  enhancedHeading = false,
}: {
  enhancedHeading?: boolean;
}) {
  return (
    <div className="relative overflow-hidden max-w-screen-2xl mx-auto  py-5 px-5">
      <div className="flex justify-center mb-4">
        <Image src={heading} alt="heading " />
      </div>
      <SavedMarquee source="agency" logos={partners} />
    </div>
  );
}
