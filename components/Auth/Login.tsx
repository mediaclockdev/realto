"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
                  // the Return URL registered on the Services ID (this one already works with Apple)
                  redirectURI:
                    process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI ||
                    window.location.origin,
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

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Google's own button (Google Identity Services): needs only "Authorized JavaScript origins", no redirect URI.
// It hands back the id_token the API expects; wrapped in our gold border to sit with the Apple button.
function GoogleButton({
  onToken,
  onError,
}: {
  onToken: (idToken: string) => void;
  onError: (message: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  });

  useEffect(() => {
    const g = (window as any).google?.accounts?.id;
    if (!ready || !g || !ref.current || !GOOGLE_CLIENT_ID) return;
    g.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (r: { credential: string }) => cb.current(r.credential),
    });
    g.renderButton(ref.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      width: Math.min(ref.current.offsetWidth || 320, 400), // GIS max is 400
    });
  }, [ready]);

  const face = (
    <button
      type="button"
      onClick={() => onError("Google sign-in isn't configured yet")}
      className={socialClass}
    >
      <svg viewBox="0 0 48 48" className="h-6 w-6" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z" />
        <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
      </svg>
      <span className="flex-1 text-center text-lg text-gray-700">
        Continue with Google
      </span>
    </button>
  );
  if (!GOOGLE_CLIENT_ID) return face;
  // Overlay trick: our button is what users see; Google's real button sits on top,
  // invisible, so the click still goes to Google and we still get the id_token.
  return (
    <div className="relative">
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => setReady(true)}
      />
      <div className="pointer-events-none">{face}</div>
      {/* ponytail: GIS caps width at 400px and height at 40px; scaled to cover our ~52px button */}
      <div
        ref={ref}
        className="absolute inset-0 flex scale-y-150 items-center justify-center overflow-hidden opacity-0"
      />
    </div>
  );
}
