"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { isPublicSidebarRoute, PublicNavigation, ScrapMartBrand } from "./public-navigation";

type SiteHeaderProps = {
  variant?: "default" | "homepage" | "marketplace";
};

export function SiteHeader({ variant = "default" }: SiteHeaderProps) {
  const pathname = usePathname();
  const publicRoute = isPublicSidebarRoute(pathname);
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

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => { if (desktop.matches && publicRoute) dialog.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [publicRoute]);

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
          <div className={`flex min-w-0 items-center gap-2 ${publicRoute ? "public-header-brand" : ""}`}>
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
        <div className="min-h-full bg-white p-5">
          <div className="mb-8 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-bold text-[#064d31]">Explore ScrapMart</h2>
            <button type="button" onClick={closeMenu} aria-label="Close public navigation" className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#dce4df] text-[#064d31] hover:bg-[#edf5ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087b40]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <PublicNavigation label="Public menu navigation" onNavigate={closeMenu} />
        </div>
      </dialog>
    </>
  );
}
