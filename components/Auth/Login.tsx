"use client";

import Image from "next/image";
import { useState } from "react";
import Script from "next/script";
import Link from "next/link";
import AuthInput, { authTagline, AuthButton } from "./AuthInput";
import { AwaitingApproval } from "./Signup";
import { appleLogin, googleLogin, login, userLogin } from "@/lib/api/auth";
import emailIcon from "@/public/authicons/emailicon.svg";
import passwordIconView from "@/public/authicons/eyeopen.svg";
import passwordIconClosed from "@/public/authicons/eyeclosed.svg";
import logo from "@/public/Realto Logo - 1.webp";

export default function Login({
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
  const [awaiting, setAwaiting] = useState(false);

  // every login path ends here: unapproved agent -> approval screen, failure -> message, else sign in
  // ponytail: "unapproved" = 403 or is_approved false in the reply, same assumption as VerifyOtp
  function finish(
    json: {
      success: boolean;
      message?: string;
      status?: number;
      data?: unknown;
    },
    fallback: string,
  ) {
    const agent = (json.data as any)?.agent ?? (json as any).agent;
    const approved = agent?.is_approved;
    if (
      isAgent &&
      (json.status === 403 || approved === false || approved === 0)
    )
      return setAwaiting(true);
    if (!json.success) return setError(json.message ?? fallback);
    signedIn(json);
  }

  function signedIn(json: { data?: unknown }) {
    const token = (json as any).token || (json.data as any)?.token;
    if (token) localStorage.setItem("token", token);
    // no "first login" flag from the API: an agent with no phone or company yet hasn't filled their profile
    const agent = (json.data as any)?.agent ?? (json as any).agent;
    const incomplete = !agent?.phone || !agent?.company_name;
    window.location.href = !isAgent
      ? "/userpanel"
      : incomplete
        ? "/agentpanel/profile"
        : "/agentpanel";
  }

  async function onGoogle(idToken: string) {
    setError("");
    finish(await googleLogin(isAgent, idToken), "Google sign-in failed");
  }

  async function onApple() {
    setError("");
    if (!APPLE_CLIENT_ID) return setError("Apple sign-in isn't configured yet");
    const AppleID = (window as any).AppleID;
    if (!AppleID) return setError("Apple sign-in is still loading, try again");
    try {
      const r = await AppleID.auth.signIn();
      finish(
        await appleLogin(isAgent, r.authorization.id_token),
        "Apple sign-in failed",
      );
    } catch (e: any) {
      // closing the popup isn't an error worth showing
      if (e?.error !== "popup_closed_by_user") setError("Apple sign-in failed");
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const json = isAgent
        ? await login({ ...body, role: "agent" })
        : await userLogin(body);
      finish(json, "Invalid email or password");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (awaiting) return <AwaitingApproval />;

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
      ) : null}
      <Image
        src={logo}
        alt="Realto"
        priority
        unoptimized
        className="mx-auto h-auto w-full max-w-xs max-h-[20dvh] object-contain"
      />
      <p className="mb-6 text-center font-serif text-lg italic text-[#1f2a28]">
        {authTagline}
      </p>

      <form onSubmit={onSubmit} className="space-y-3">
        <AuthInput
          icon={emailIcon}
          name="email"
          type="email"
          placeholder="Email Address"
          required
        />
        <AuthInput
          icon={passwordIconView}
          iconClosed={passwordIconClosed}
          name="password"
          type="password"
          placeholder="Password"
          required
        />
        <Link
          replace
          scroll={false}
          href={`/forgot-password?role=${isAgent ? "agent" : "user"}`}
          className="block text-right text-sm font-bold text-[#2C7BE5]"
        >
          Forgot password?
        </Link>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <AuthButton
          pending={pending}
          label="Sign in"
          pendingLabel="Signing in..."
        />
      </form>

      <p className="mt-4 text-center text-sm text-gray-800">
        Don&apos;t have an Account?{" "}
        {onSwitch ? (
          <button
            type="button"
            onClick={onSwitch}
            className="cursor-pointer font-bold text-[#2C7BE5]"
          >
            Sign Up
          </button>
        ) : (
          <Link
            replace
            scroll={false}
            href={isAgent ? "/signup?role=agent" : "/signup?role=user"}
            className="font-bold text-[#2C7BE5]"
          >
            Please Sign Up
          </Link>
        )}
      </p>

      <div className="my-5 flex items-center gap-4">
        <hr className="flex-1 border-gray-300" />
        <span className="text-base text-gray-700">OR</span>
        <hr className="flex-1 border-gray-300" />
      </div>

      <div className="space-y-3">
        <GoogleButton onToken={onGoogle} onError={setError} />
        <>
          {APPLE_CLIENT_ID && (
            <Script
              src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"
              onReady={() =>
                (window as any).AppleID?.auth.init({
                  clientId: APPLE_CLIENT_ID,
                  scope: "name email",
                  // popup (web_message) mode: Apple posts the result to this origin, so it must be
                  // the page's own origin AND be registered as a Return URL on the Services ID
                  redirectURI: window.location.origin,
                  usePopup: true,
                })
              }
            />
          )}
          <button type="button" onClick={onApple} className={socialClass}>
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="currentColor"
              aria-hidden
            >
              <path d="M16.4 12.8c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.6 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.7 2.2 1.1 0 1.5-.7 2.8-.7s1.7.7 2.9.7 2-1.1 2.7-2.1c.8-1.2 1.2-2.4 1.2-2.5 0 0-2.2-.9-2.2-3.6zM14.3 5.9c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.6-1.1 1.7-.9 2.6 1 .1 2-.5 2.6-1.2z" />
            </svg>
            <span className="flex-1 text-center text-lg text-gray-700">
              Continue with Apple
            </span>
          </button>
        </>
      </div>
    </>
  );
}

const socialClass =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-[#C9A227] bg-white px-4 py-3";

// Apple Services ID (Sign in with Apple for web); button hidden until set
const APPLE_CLIENT_ID = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID;

// Google OAuth popup (implicit flow); /google-callback posts the id_token back here
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
function GoogleButton({
  onToken,
  onError,
}: {
  onToken: (idToken: string) => void;
  onError: (message: string) => void;
}) {
  function onClick() {
    if (!GOOGLE_CLIENT_ID)
      return onError("Google sign-in isn't configured yet");
    const state = crypto.randomUUID();
    const url =
      "https://accounts.google.com/o/oauth2/v2/auth?" +
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        response_type: "id_token",
        scope: "openid email profile",
        redirect_uri: `${window.location.origin}/google-callback`,
        nonce: crypto.randomUUID(),
        state,
        prompt: "select_account",
      });
    const w = 500,
      h = 600;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    const popup = window.open(
      url,
      "google-auth",
      `width=${w},height=${h},left=${left},top=${top}`,
    );
    if (!popup) return onError("Pop-up blocked. Allow pop-ups and try again.");
    onError("");

    function handle(d: any) {
      if (d?.source !== "google-auth" || d.state !== state) return;
      window.removeEventListener("message", onMessage);
      window.removeEventListener("storage", onStorage);
      if (d.id_token) onToken(d.id_token);
      else onError("Google sign-in failed or was cancelled.");
    }
    // ponytail: listener lingers if the popup is closed without a reply; harmless (state never matches again)
    function onMessage(e: MessageEvent) {
      if (e.origin === window.location.origin) handle(e.data);
    }
    function onStorage(e: StorageEvent) {
      if (e.key === "google-auth" && e.newValue) handle(JSON.parse(e.newValue));
    }
    window.addEventListener("message", onMessage);
    window.addEventListener("storage", onStorage);
  }

  return (
    <button type="button" onClick={onClick} className={socialClass}>
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <path
          fill="#4285F4"
          d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.8l4-3z"
        />
        <path
          fill="#EA4335"
          d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
        />
      </svg>
      <span className="flex-1 text-center text-lg text-gray-700">
        Continue with Google
      </span>
    </button>
  );
}
