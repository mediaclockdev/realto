"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useState } from "react";

// shared by Login/Signup submit buttons

import bluebg from "@/public/loginbg.webp";

// new-password rules (signup, reset): put on the new password field, show passwordHint under it
export const passwordRule = {
  pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}",
  title: "At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol",
};
export const passwordHint = (
  <p className="!mt-1 text-xs leading-tight text-[#8a8a8a]">{passwordRule.title}</p>
);

// AU number after +61: 9 digits (412345678) or 10 with the leading 0 (0412345678). Used by signup and both profiles.
export const phoneRule = {
  type: "tel",
  inputMode: "numeric" as const,
  pattern: "0?[2-478][0-9]{8}",
  maxLength: 10,
  title: "Enter a valid Australian number, e.g. 0412345678",
};
// for plain <input>s: drop anything that isn't a digit as it's typed or pasted
export const digitsOnly = (e: React.FormEvent<HTMLInputElement>) => {
  e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "");
};

export const authTagline =
  "The fastest growing realestate platform in Australia";

export function AuthButton({
  pending,
  label,
  pendingLabel,
  disabled,
  className = "",
}: {
  pending?: boolean;
  label: string;
  pendingLabel: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative w-48 mx-auto ${className}`}>
      <Image src={bluebg} alt="background image" className="w-full h-auto" />
      <button
        type="submit"
        disabled={disabled ?? pending}
        className="absolute inset-0 flex cursor-pointer items-center justify-center font-bold text-white disabled:cursor-not-allowed"
      >
        {pending ? pendingLabel : label}
      </button>
    </div>
  );
}

export default function AuthInput({
  icon,
  iconClosed,
  type = "text",
  placeholder,
  name,
  required,
  block,
  inputMode,
  pattern,
  title,
  maxLength,
}: {
  icon?: StaticImageData;
  iconClosed?: StaticImageData;
  type?: string;
  placeholder: string;
  name?: string;
  required?: boolean;
  block?: RegExp; // characters stripped as they're typed or pasted (must be a /g regex)
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string; // native check on submit; title is the message shown when it fails
  title?: string;
  maxLength?: number;
}) {
  const [show, setShow] = useState(false);
  const id = useId();
  const isPassword = type === "password";
  const iconClass = "h-full w-auto object-contain";

  return (
    <div className="flex h-12 items-stretch overflow-hidden rounded-xl border-2 border-[#C9A227] bg-white">
      <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-0.5">
        <label htmlFor={id} className="text-xs leading-tight text-[#8a8a8a]">
          {placeholder}
          {required ? <span className="text-red-600"> *</span> : null}
        </label>
        <input
          id={id}
          name={name}
          required={required}
          inputMode={inputMode}
          pattern={pattern}
          title={title}
          maxLength={maxLength}
          onInput={block ? (e) => { const el = e.currentTarget; el.value = el.value.replace(block, ""); } : undefined}
          type={isPassword && show ? "text" : type}
          className="w-full bg-transparent text-base text-[#1f2a28] outline-none"
        />
      </div>
      {!icon ? null : isPassword ? (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="shrink-0 cursor-pointer"
        >
          <Image
            src={show ? icon : (iconClosed ?? icon)}
            alt=""
            className={iconClass}
          />
        </button>
      ) : (
        <Image src={icon} alt="" className={`${iconClass} shrink-0`} />
      )}
    </div>
  );
}
