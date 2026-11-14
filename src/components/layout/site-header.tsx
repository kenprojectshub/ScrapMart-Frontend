"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PublicNavigation, ScrapMartBrand } from "./public-navigation";

type SiteHeaderProps = {
  variant?: "default" | "homepage" | "marketplace";
};

export function SiteHeader({ variant = "default" }: SiteHeaderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const titleId = useId();

  function closeMenu() {
    dialog.current?.close();
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  return (
    <>
      {variant === "marketplace" && (
        <div className="payment-safety-strip bg-[#064d31] px-4 py-2 text-center text-xs font-bold leading-4 text-white">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mr-2 inline-block h-4 w-4 align-middle"><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></svg>
          PAY ON DELIVERY · Never pay before receiving your item
        </div>
      )}
      <header className={`border-b border-[#dce4df] ${variant === "homepage" ? "bg-[#f4f7f5]" : "bg-white"}`}>
        <div className="site-header-inner mx-auto flex w-full max-w-[1536px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button ref={trigger} type="button" aria-label="Open public navigation" aria-expanded={open} aria-controls={dialogId} aria-haspopup="dialog"
              onClick={() => { dialog.current?.showModal(); setOpen(true); }}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#dce4df] text-[#064d31] hover:bg-[#edf5ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <ScrapMartBrand />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link href="/login" className="public-nav-item header-login inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-[#15221b] hover:bg-[#edf5ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">Log in</Link>
            <Link href="/onboarding" className="public-nav-item header-start inline-flex min-h-11 items-center justify-center rounded-xl bg-[#087b40] px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#066333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">Get started <span aria-hidden="true" className="ml-3">→</span></Link>
          </div>
        </div>
      </header>
      <dialog ref={dialog} id={dialogId} aria-labelledby={titleId} className="public-nav-dialog"
        onClose={() => { setOpen(false); if (trigger.current?.getClientRects().length) trigger.current.focus(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closeMenu(); }}>
        <div className="public-sidebar flex min-h-full flex-col p-5">
          <div className="mb-8 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-bold text-[#064d31]">Explore ScrapMart</h2>
            <button type="button" onClick={closeMenu} aria-label="Close public navigation" className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#dce4df] text-[#064d31] hover:bg-[#edf5ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <PublicNavigation label="Public menu navigation" onNavigate={closeMenu} />
        <div className="sidebar-story" aria-label="ScrapMart brand message">
          <svg aria-hidden="true" viewBox="0 0 220 270" fill="none" className="sidebar-botanical">
            <defs>
              <linearGradient id="sm-leaf" x1="0" y1="0" x2="170" y2="230" gradientUnits="userSpaceOnUse"><stop stopColor="#d1e2a2" /><stop offset=".45" stopColor="#79ad70" /><stop offset="1" stopColor="#1c7750" /></linearGradient>
              <linearGradient id="sm-recycle" x1="80" y1="150" x2="170" y2="230" gradientUnits="userSpaceOnUse"><stop stopColor="#8cb94b" /><stop offset="1" stopColor="#075b38" /></linearGradient>
            </defs>
            <g opacity=".18" fill="#a4c9a1"><path d="M-10 150C-6 73 50 39 102 45 88 100 49 139-10 150Z" /><path d="M97 180c6-74 51-112 114-109-9 60-50 98-114 109Z" /><path d="M2 231C46 176 99 168 140 194 105 235 59 250 2 231Z" /></g>
            <g fill="url(#sm-leaf)"><path d="M-12 193C-8 106 36 86 87 93 80 151 43 184-12 193Z" /><path d="M-5 201C21 139 70 116 113 129 92 179 50 202-5 201Z" /><path d="M-16 164C-28 98 4 59 40 52 58 105 27 143-16 164Z" /><path d="M4 223c-9-54 15-81 43-88 13 37-6 69-43 88Z" /></g>
            <g stroke="#e4efbd" strokeWidth="1" opacity=".65"><path d="M-7 193 68 109M-4 202l92-62M-13 164 27 72M5 222l31-69" /></g>
            <g fill="url(#sm-recycle)" transform="translate(111 163)">
              <path d="m18 0 18 0 14 24-12 7L26 11 14 31 2 24 15 3Z" /><path d="m40 14 13 15 6-20-19 5ZM61 37l9 16-14 24H28V63h24l-12-20 12-7 9 1Z" /><path d="m35 56-15 13 15 14V56ZM17 76H0l-14-24L0 28l12 7L0 55h23v14l-6 7Z" /><path d="m8 41-4-20-20 7 24 13Z" />
            </g>
          </svg>
          <p className="text-sm font-semibold leading-6 text-[#28533c]">Turning scrap<br />into opportunity</p>
          <p className="mt-2 text-xs leading-5 text-[#62796b]">A cleaner Nigeria<br />is a brighter tomorrow.</p>
        </div>
        </div>
      </dialog>
    </>
  );
}
