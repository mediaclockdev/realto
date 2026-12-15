"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import AuthInput, { authTagline, AuthButton, passwordRule, passwordHint, phoneRule } from "./AuthInput";
import VerifyOtp from "./VerifyOtp";
import { signup, userSignup } from "@/lib/api/auth";
import emailIcon from "@/public/authicons/emailicon.svg";
import nameIcon from "@/public/authicons/dl.svg";
import phoneIcon from "@/public/authicons/phone.svg";
import mobileIcon from "@/public/authicons/authmobileicon.svg";
import agencyIcon from "@/public/authicons/agentAgencyNameIcon.svg";
import agenttitleIcon from "@/public/authicons/agentTitleicon.svg";

import passwordIconView from "@/public/authicons/eyeopen.svg";
import passwordIconClosed from "@/public/authicons/eyeclosed.svg";
import logo from "@/public/Realto Logo - 1.webp";

export default function Signup({
  isAgent = false,
  onSwitch,
  onBack,
}: {
  isAgent?: boolean;
  onSwitch?: () => void;
  onBack?: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [verifying, setVerifying] = useState<{
    email: string;
    phone: string;
  } | null>(null);

  // runs once the account is confirmed (after OTP)
  function finish(json: Awaited<ReturnType<typeof signup>>) {
    // a brand-new agent always waits for admin approval, whatever flags come back
    if (isAgent) return setDone("pending");

    const token = (json as any).token || (json.data as any)?.token;
    if (token) localStorage.setItem("token", token);
    window.location.href = "/userpanel";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (body.password !== body.confirm_password)
      return setError("Passwords do not match");

    setPending(true);
    setError("");
    try {
      const json = await (isAgent ? signup : userSignup)({
        ...body,
        role: isAgent ? "agent" : "user",
      });
      if (!json.success) return setError(json.message ?? "Signup failed");

      setVerifying({ email: String(body.email), phone: String(body.phone) });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (verifying && !done)
    return (
      <VerifyOtp
        email={verifying.email}
        phone={verifying.phone}
        isAgent={isAgent}
        onVerified={finish}
        onBack={() => setVerifying(null)}
      />
    );

  if (done) return <AwaitingApproval />;

  return (
    <>
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="mb-2 cursor-pointer text-sm font-bold text-[#2C63B5]"
        >
          ← Back
        </button>
      ) : (
        <Link
          replace
          scroll={false}
          href="/login"
          className="mb-2 block text-sm font-bold text-[#2C63B5]"
        >
          ← Back
        </Link>
      )}
      <Image
        src={logo}
        alt="Realto"
        priority
        unoptimized
        className="mx-auto h-auto w-full max-w-55  object-contain"
      />
      <p className="text-center font-serif text-lg italic text-[#1f2a28]">
        {authTagline}
      </p>
      {isAgent ? (
        <h1 className="reel-text-portal my-2 text-center font-amasis text-2xl font-black">
          Agent Registry Portal
        </h1>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4">
        <AuthInput
          icon={nameIcon}
          name="name"
          placeholder="Full Name"
          block={/[^\p{L}\s'.-]/gu}
          pattern="\s*\p{L}[\p{L}\s'.\-]*"
          title="Name must start with a letter and contain only letters, spaces, ' . -"
          required
        />
        <AuthInput
          icon={emailIcon}
          name="email"
          type="email"
          placeholder="Email Address"
          required
        />
        {/* ponytail: AU-only for now; restore a select if other regions sign up */}
        <input type="hidden" name="country_code" value="+61" />
        <AuthInput
          icon={phoneIcon}
          name="phone"
          placeholder="Phone Number"
          {...phoneRule}
          block={/\D/g}
          required
        />
        {isAgent ? (
          <>
            <AuthInput
              icon={agencyIcon}
              name="company_name"
              placeholder="Agency Name"
              required
            />
            <AuthInput
              icon={agenttitleIcon}
              name="title"
              placeholder="Your Title"
              required
            />
          </>
        ) : null}
        <AuthInput
          icon={passwordIconView}
          iconClosed={passwordIconClosed}
          name="password"
          type="password"
          placeholder="Password"
          {...passwordRule}
          required
        />
        {passwordHint}
        <AuthInput
          icon={passwordIconView}
          iconClosed={passwordIconClosed}
          name="confirm_password"
          type="password"
          placeholder="Confirm Password"
          required
        />
        {error ? <p className="!mt-1 text-xs leading-tight text-red-600">{error}</p> : null}
        <Image
          src={mobileIcon}
          alt=""
          className="mx-auto h-24 w-auto object-contain"
        />
        <AuthButton
          pending={pending}
          label="Sign up"
          pendingLabel="Signing up..."
        />
      </form>

      <p className="mt-4 text-center text-sm text-gray-800">
        Already have an Account?{" "}
        {onSwitch ? (
          <button
            type="button"
            onClick={onSwitch}
            className="cursor-pointer font-bold text-[#2C7BE5]"
          >
            Sign In
          </button>
        ) : (
          <Link
            replace
            scroll={false}
            href={isAgent ? "/login?role=agent" : "/login?role=user"}
            className="font-bold text-[#2C7BE5] "
          >
            Sign In
          </Link>
        )}
      </p>
    </>
  );
}

// testing

// shown to an agent the admin hasn't approved yet (after signup, or on login)
export function AwaitingApproval() {
  return (
    <>
      <h1 className="text-center text-2xl font-bold text-[#1f2a28]">
        Request Submitted
      </h1>

      <Image
        src={logo}
        alt="Realto"
        unoptimized
        className="mx-auto h-auto w-full max-w-xs max-h-[20dvh] object-contain"
      />
      <div className="rounded-2xl bg-white p-5 text-center shadow-[0_4px_24px_rgba(0,0,0,0.12)]">
        <Clock className="mx-auto h-12 w-12 text-[#C9A227]" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold text-[#1f2a28]">
          Awaiting Admin Approval
        </h2>
        <p className="mt-2 font-serif text-sm italic text-gray-600">
          Your account has been verified. Our admin team will review your agent
          request, and we&apos;ll notify you by email once it&apos;s approved.
        </p>
        <Link
          href="/homepage"
          className="mt-5 inline-block rounded-full bg-gradient-to-r from-[#3BA3F8] to-[#1D4EF5] px-10 py-3 font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    </>
  );
}
