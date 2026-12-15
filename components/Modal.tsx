"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Toaster } from "react-hot-toast";
import { getPageUnderPopup } from "@/lib/usePagePath";

// Native <dialog>; closing it (Esc, backdrop click) returns to the page underneath.
export default function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={() => router.replace(getPageUnderPopup(), { scroll: false })}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[86vw] max-w-md max-h-[96dvh] overflow-y-auto rounded-xl bg-white text-gray-900 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {/* padding lives here so the dialog element itself is only ever hit by backdrop clicks */}
      <div className="px-3 sm:px-5 pt-1 pb-3">{children}</div>
      {/* the open dialog covers the page's Toaster (app/layout.tsx), so show toasts in here too */}
      <Toaster position="top-right" />
    </dialog>
  );
}
