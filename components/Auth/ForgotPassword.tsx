"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import AuthInput, { AuthButton, passwordRule, passwordHint } from "@/components/Auth/AuthInput";
import { adminForgotPassword, adminResendOtp, adminResetPassword, adminVerifyOtp, agentForgotPassword, agentVerifyResetOtp, agentResetPassword, userForgotPassword, userVerifyResetOtp, userResetPassword } from "@/lib/api/auth";
import type { ApiResult } from "@/lib/api/auth";
import emailIcon from "@/public/authicons/emailicon.svg";
import passwordIconView from "@/public/authicons/eyeopen.svg";
import passwordIconClosed from "@/public/authicons/eyeclosed.svg";
import logo from "@/public/Realto Logo - 1.webp";

// email → OTP sent to it → new password
type Step = "email" | "otp" | "reset" | "done";

// admin: reset with the OTP itself; agent: verify-otp hands back a reset_token used for the reset
const flows = {
  admin: {
    send: (email: string) => adminForgotPassword({ email }),
    verify: (email: string, otp: string) => adminVerifyOtp({ email, otp }),
    reset: (email: string, otp: string, _t: string, password: string, confirm_password: string) =>
      adminResetPassword({ email, otp, token: otp, password, confirm_password }),
    resend: (email: string) => adminResendOtp(email),
    login: "/adminpanel/login",
    heading: "Reset admin password",
  },
  agent: {
    send: (email: string) => agentForgotPassword({ email }),
    verify: (email: string, otp: string) => agentVerifyResetOtp({ email, otp }),
    reset: (email: string, _o: string, reset_token: string, password: string, confirm_password: string) =>
      agentResetPassword({ email, reset_token, password, confirm_password }),
    resend: (email: string) => agentForgotPassword({ email }),
    login: "/login?role=agent",
    heading: "Reset agent password",
  },
  user: {
    send: (email: string) => userForgotPassword({ email }),
    verify: (email: string, otp: string) => userVerifyResetOtp({ email, otp }),
    reset: (email: string, _o: string, reset_token: string, password: string, confirm_password: string) =>
      userResetPassword({ email, reset_token, password, confirm_password }),
    resend: (email: string) => userForgotPassword({ email }),
    login: "/login?role=user",
    heading: "Reset password",
  },
};

// ponytail: token key guessed from the reset body; adjust if verify-otp returns it elsewhere
type TokenBag = { reset_token?: string; token?: string };
const tokenOf = (json: ApiResult<unknown>) => {
  const d = (json.data ?? {}) as TokenBag;
  return d.reset_token ?? (json as TokenBag).reset_token ?? d.token ?? "";
};

// popup: rendered inside the login popup (user/agent), so no full-page wrapper
export default function ForgotPassword({
  role,
  popup,
  link,
}: {
  role: keyof typeof flows;
  popup?: boolean;
  // opened from the email link: with a token skip to the new password, with just the email skip to the code step
  link?: { token?: string; email?: string };
}) {
  const flow = flows[role];
  const [token, setToken] = useState(link?.token ?? "");
  const [step, setStep] = useState<Step>(link?.token ? "reset" : link?.email ? "otp" : "email");
  const [email, setEmail] = useState(link?.email ?? "");
  const [otp, setOtp] = useState(link?.token ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (step === "reset" && f.password !== f.confirm_password) return setError("Passwords don't match");
    setPending(true);
    setError("");
    const json =
      step === "email"
        ? await flow.send(f.email)
        : step === "otp"
          ? await flow.verify(email, f.otp)
          : await flow.reset(email, otp, token, f.password, f.confirm_password);
    setPending(false);
    if (!json.success) return setError(json.message ?? "Something went wrong. Please try again.");
    if (step === "email") setEmail(f.email);
    if (step === "otp") {
      setOtp(f.otp);
      setToken(tokenOf(json));
    }
    setStep(step === "email" ? "otp" : step === "otp" ? "reset" : "done");
  }

  async function resend() {
    setError("");
    const json = await flow.resend(email);
    if (json.success) toast.success(`A new code has been sent to ${email}`);
    else setError(json.message ?? "Could not resend the code.");
  }

  const title = { email: flow.heading, otp: "Enter the code", reset: "Choose a new password", done: "Password changed" }[step];

  const content = (
      <>
        <Image
          src={logo}
          alt="Realto"
          priority
          unoptimized
          className="mx-auto h-auto w-full max-w-xs max-h-[20dvh] object-contain"
        />
        <p className="mb-6 text-center font-serif text-lg italic text-[#1f2a28]">{title}</p>
        {step === "done" ? (
          <p className="text-center text-sm text-gray-800">Your password has been changed. You can sign in now.</p>
        ) : (
          <form key={step} onSubmit={onSubmit} className="space-y-3">
            {step === "email" && (
              <AuthInput icon={emailIcon} name="email" type="email" placeholder="Email Address" required />
            )}
            {step === "otp" && (
              <>
                <p className="text-center text-sm text-gray-600">We sent a code to {email}</p>
                <AuthInput name="otp" placeholder="Verification code" required />
              </>
            )}
            {step === "reset" && (
              <>
                <AuthInput icon={passwordIconView} iconClosed={passwordIconClosed} name="password" type="password" placeholder="New password" {...passwordRule} required />
                {passwordHint}
                <AuthInput icon={passwordIconView} iconClosed={passwordIconClosed} name="confirm_password" type="password" placeholder="Confirm new password" required />
              </>
            )}
            {error ? <p className="!mt-1 text-xs leading-tight text-red-600">{error}</p> : null}
            <AuthButton
              pending={pending}
              label={{ email: "Send code", otp: "Verify", reset: "Change password" }[step]}
              pendingLabel="Please wait..."
            />
            {step === "otp" && (
              <button type="button" onClick={resend} className="mx-auto block text-sm font-bold text-[#2C7BE5]">
                Resend code
              </button>
            )}
          </form>
        )}
        <Link replace scroll={false} href={flow.login} className="mt-4 block text-center text-sm font-bold text-[#2C7BE5]">
          ← Back to sign in
        </Link>
      </>
  );
  if (popup) return content;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#1E1E1E] p-2">
      <section className="w-full max-w-lg rounded-2xl bg-white p-6 sm:rounded-3xl">
        {content}
      </section>
    </main>
  );
}
