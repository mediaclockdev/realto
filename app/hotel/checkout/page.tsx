import Image from "next/image";
import Link from "next/link";
import { ChevronRight, CheckCircle2 } from "lucide-react";
import {
  getHotelListingById,
  getHotelListings,
  getHotelRooms,
} from "@/lib/hotel/repository";
import starIcon from "@/public/starsingle.svg";
import locationIcon from "@/public/location.svg";
import checkInIcon from "@/public/calendericonhotel.svg";
import checkOutIcon from "@/public/calendericonhotel1.svg";
import guestIcon from "@/public/loginusericon.webp";
import roomIcon from "@/public/bedhotelicon.svg";
import supersaverIcon from "@/public/supersaver.svg";
import bgblue from "@/public/bluebgglasshotel.webp";
import dlIcon from "@/public/agentpanelicons/profiledl.svg";
import emailIcon from "@/public/contactemailicon.svg";
import phoneIcon from "@/public/contactphoneicon.svg";
import addnewguest from "@/public/checkout/addNewGuest.webp";
import orangebg from "@/public/checkout/orangebghotel.webp";
import redbg from "@/public/checkout/redbghotel.webp";

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const REQUESTS: [string, string[], boolean][] = [
  ["Check-in / Check-out", ["Early Check-in", "Late Check-out"], true],
  ["Room Preference", ["Room near lift lobby", "Room on a higher floor"], true],
  ["Celebrations", ["Celebration note", "Room decoration"], true],
  ["Bed Type", ["King Bed", "Twin Bed"], false],
  ["Smoking Preference", ["Smoking Room", "Non-Smoking Room"], false],
  ["Transfers", ["Airport Transfers", "Railway Transfers"], true],
];

const card = "rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.08)]";
const glass =
  "bg-[length:100%_100%] bg-no-repeat font-TimesNewRoman text-white";
const glassBg = { backgroundImage: `url(${bgblue.src})` };
const pill = `inline-block px-6 py-2 text-xl ${glass}`;
const field =
  "flex items-center justify-between rounded-xl border-2 border-[#D9A441] px-3 py-2";

import bg from "@/public/hotelherobg.webp";

export default async function CheckoutPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const hotelId = typeof params.hotel === "string" ? params.hotel : "";
  const hotel = getHotelListingById(hotelId) ?? getHotelListings()[0];
  const rooms = getHotelRooms(hotel);
  const room = rooms.find((r) => r.id === params.room) ?? rooms[0];

  return (
    <div className="min-h-screen bg-[#f5f7fa] pb-16 text-[#1E293B]">
      <div className="relative">
        {/* Hero Background */}
        <div className="absolute inset-x-0 top-0 h-[400px]  overflow-hidden">
          <Image
            src={bg}
            alt="Hero Background"
            fill
            className="object-cover object-top"
            priority
          />
        </div>

        <div className="relative mx-auto max-w-[1000px] px-10 pt-32">
          {/* Hotel summary */}
          <section className="grid overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] md:grid-cols-[520px_1fr]">
            <div className="space-y-3 p-6">
              <h1 className="font-serif text-3xl font-bold text-[#0F172A]">
                {hotel.title} {hotel.subtitle}
              </h1>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 rounded bg-blue-50 px-1.5 font-semibold text-[#0496FF]">
                  4.3 <Image src={starIcon} alt="star" className="h-4 w-4" />
                </span>
                <span className="text-[#64748B]">
                  Excellent (55,571 Reviews)
                </span>
              </div>
              <p className="flex items-center gap-2 text-sm font-bold font-TimesNewRoman text-black">
                <Image src={locationIcon} alt="location" className="h-8 w-8" />
                {hotel.location}
              </p>
              <Link
                href="/login" scroll={false}
                className="flex items-center gap-3 rounded-xl border border-[#0496FF] bg-[#C0E8FF] px-3 py-2 text-sm font-semibold text-[#343434]"
              >
                <Image src={supersaverIcon} alt="gift" className="h-8 w-8" />{" "}
                <span className="whitespace-nowrap text-[13px] text-[#92400E]">
                  Sign in or register to earn up to 50 points after check-out
                </span>
                <ChevronRight className="ml-auto h-4 w-4" />
              </Link>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className={field}>
                  <Image
                    src={checkInIcon}
                    alt="check-in"
                    className="h-10 w-10"
                  />
                  <div className="text-sm font-TimesNewRoman">
                    <p className=" text-[#04A004]">Check-in</p>
                    <p className=" text-[#1E293B]">25 Aug Thu</p>
                    <p className=" text-[#64748B]">1:00 pm</p>
                  </div>
                </div>
                <span className="relative flex h-[41px] w-[134px] shrink-0 items-center justify-center overflow-hidden font-TimesNewRoman text-xl font-bold text-black">
                  <Image
                    src="/confirmbooking/imgNightsPill.png"
                    alt=""
                    width={400}
                    height={400}
                    sizes="300px"
                    className="absolute max-w-none"
                    style={{ height: "168.56%", left: "-7.37%", top: "-34.28%", width: "111.47%" }}
                  />
                  <span className="relative">7 Nights</span>
                </span>
                <div className={field}>
                  <div className="text-sm font-TimesNewRoman">
                    <p className="text-red-500">Check-out</p>
                    <p className="text-[#1E293B]">01 Sep Sat</p>
                    <p className="text-[#64748B]">10:00 am</p>
                  </div>
                  <Image
                    src={checkOutIcon}
                    alt="check-out"
                    className="h-10 w-10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className={`${field} justify-start gap-3`}>
                  <Image src={guestIcon} alt="guests" className="h-10 w-10" />
                  <div className="text-sm">
                    <p className="text-xs text-[#64748B]">Guests</p>
                    <p className="font-semibold text-[#1E293B]">2 Guests</p>
                  </div>
                </div>
                <div className={`${field} justify-start gap-3`}>
                  <Image src={roomIcon} alt="rooms" className="h-10 w-10" />
                  <div className="text-sm">
                    <p className="text-xs text-[#64748B]">Rooms</p>
                    <p className="font-semibold text-[#1E293B]">1 Room</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative min-h-60">
              <Image
                src={hotel.heroImage}
                alt={hotel.title}
                fill
                className="object-cover"
              />
            </div>
          </section>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-[1000px] space-y-6 px-10">
        <div className="grid gap-6 md:grid-cols-[540px_1fr]">
          {/* Room details */}
          <section className={card}>
            <div className="relative inline-grid w-40 place-items-center">
              <Image
                src={bgblue}
                alt=""
                className="col-start-1 row-start-1 h-auto w-full"
              />
              <span className="col-start-1 row-start-1 font-serif text-xl text-white">
                Room Details
              </span>
            </div>
            <h2 className="mt-3 font-bold font-TimesNewRoman text-black text-base">
              {room.name}
            </h2>
            <p className="text-[#A5A0A0] font-TimesNewRoman text-base">
              2 Adults • 7 Nights
            </p>
            <ul className="mt-3 list-inside list-disc space-y-2 text-gray-500">
              <li>Room With Free Cancellation</li>
              <li>No meals included</li>
            </ul>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span className="text-green-600">
                Free Cancellation till 24 hrs before check in
              </span>
              <button className="text-red-500">
                Cancellation policy details
              </button>
            </p>
            <div className="mt-4 flex h-7 max-w-sm overflow-hidden rounded-full text-sm">
              <span className="flex-1 bg-[#018A5E] pl-4 leading-7 text-white">
                100% Refund
              </span>
              <span className="flex-1 bg-[#FFEFC6] text-center leading-7 text-red-500">
                Non Refundable
              </span>
            </div>
            <div className="mt-1 flex max-w-sm justify-between text-center text-xs text-gray-600">
              <span>NOW</span>
              <span>
                24 AUG
                <br />
                07:59 AM
              </span>
              <span>
                25 AUG
                <br />
                11:00 AM
                <br />
                <span className="text-gray-400">Check-in</span>
              </span>
            </div>
          </section>

          {/* Price */}
          <section className={`${card} flex flex-col gap-3`}>
            <div className="flex justify-between text-lg text-black">
              <span>Base Price</span>
              <span>{room.price}</span>
            </div>
            <div className="flex justify-between text-lg text-black">
              <span>1 Room × 7 Night</span>
              <span>$819</span>
            </div>
            <div className="flex justify-between text-lg text-green-600">
              <span>Discount (15%)</span>
              <span>$122</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border-2 border-[#0496FF] px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-400">Coupon Code</p>
                <input
                  placeholder="Have A Coupon Code?"
                  className="w-full min-w-0 text-sm outline-none text-black"
                />
              </div>
              <button className="text-sm font-semibold text-black">
                APPLY
              </button>
            </div>
            <p className="text-xs italic text-gray-500">
              No coupon codes applicable for this property.
            </p>
            <div className="mt-auto flex justify-between gap-2 whitespace-nowrap text-lg font-semibold text-black">
              <span>Total Amount to be paid :</span>
              <span className="text-green-600">$697</span>
            </div>
            <Link
              href="/hotel/booking-confirmation"
              className={`mx-auto px-14 py-3 text-2xl ${glass}`}
              style={glassBg}
            >
              Reserve
            </Link>
          </section>
        </div>

        {/* Guest details */}
        <section className={card}>
          <span className={pill} style={glassBg}>
            Guest Details
          </span>
          <p className="mt-3 text-sm font-semibold text-gray-500">
            Guest names must match the official ID which will be used at
            check-in.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[
              ["First Name", "text", dlIcon],
              ["National ID number", "text", dlIcon],
              ["Email ID", "email", emailIcon],
              ["Phone number", "tel", phoneIcon],
            ].map(([label, type, icon]) => {
              return (
                <label key={label as string} className={field}>
                  <span className="flex-1 text-black">
                    <span className="block text-xs text-gray-500">
                      {label as string}
                    </span>
                    <span className="flex items-center gap-2 text-black">
                      {type === "tel" && (
                        <>
                          {/* <Image
                            src="/checkout/flag.png"
                            alt=""
                            className="h-5"
                          /> */}
                          <span className="border-r pr-2 font-semibold">
                            +61
                          </span>
                        </>
                      )}
                      <input
                        type={type as string}
                        className="w-full text-sm font-semibold outline-none text-black"
                      />
                    </span>
                  </span>
                  <Image src={icon} alt="" className="h-14 w-auto" />
                </label>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-500">
            <span>Booking voucher will be sent to this email ID</span>
            <button className="relative ml-8 rounded-xl border-[3px] border-[#B8962E] py-1 pl-14 pr-3 font-serif text-xl font-bold text-[#B8962E]">
              <Image
                src={addnewguest}
                alt="add new guest icon"
                className="absolute left-0 -top-3 size-12 "
              />{" "}
              <p>Add New Guest</p>
            </button>
          </div>
        </section>

        {/* Special requests */}
        <span
          className="inline-block bg-[length:100%_100%] bg-no-repeat px-4 py-2 font-sans text-xl font-bold text-white"
          style={{ backgroundImage: `url(${orangebg.src})` }}
        >
          Special Requests
        </span>
        <section className={card}>
          <p className="font-semibold text-gray-500">
            Add any special requests for your stay. These will be sent to the
            property, and they will do their best to accommodate them.
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {REQUESTS.map(([title, options, multi]) => (
              <fieldset key={title}>
                <legend className="mb-2 text-sm font-semibold uppercase text-black">
                  {title}
                </legend>
                {options.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 py-1 font-semibold text-gray-700"
                  >
                    <input
                      type={multi ? "checkbox" : "radio"}
                      name={title}
                      className="h-5 w-5 accent-green-500"
                    />{" "}
                    {opt}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          <p className="mt-5 font-semibold text-black">Have Another Request?</p>
          <textarea
            rows={3}
            placeholder="Type here if you have any other specific requests..."
            className="mt-2 w-full rounded-xl border-2 border-sky-300 bg-sky-50 p-3 outline-none"
          />
          <div className="mt-4 text-right">
            <button className={`px-10 py-3 text-xl ${glass}`} style={glassBg}>
              Save &amp; Apply
            </button>
          </div>
        </section>

        {/* Cancellation policy */}
        <section className={card}>
          <span
            className={`inline-block px-4 py-2 text-xl font-bold ${glass}`}
            style={{ backgroundImage: `url(${redbg.src})` }}
          >
            Cancellation policy
          </span>
          <p className="mt-5 text-sm font-semibold text-red-600">
            Cancellation fee: $1,913.45
          </p>
          <p className="mt-2 text-sm font-semibold text-gray-700">
            This booking cannot be modified, and no refund will be given if you
            cancel it. You&apos;ll be charged the cancellation fee if you
            don&apos;t check in. If you apply a discount in your booking, the
            cancellation fee will be based on the total amount paid.
          </p>
        </section>
      </div>
    </div>
  );
}
