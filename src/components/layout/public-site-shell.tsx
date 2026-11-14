"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isPublicSiteRoute } from "./public-navigation";
import { SiteFooter } from "./site-footer";

export function PublicSiteShell({ children }: { children: ReactNode }) {
  const publicRoute = isPublicSiteRoute(usePathname());
  return (
    <div className="public-site-shell">
      <a href="#site-content" className="site-skip-link" onClick={(event) => {
        const main = document.querySelector<HTMLElement>("#site-content main");
        if (main) {
          event.preventDefault();
          main.tabIndex = -1;
          main.focus();
          main.scrollIntoView({ block: "start" });
        }
      }}>Skip to content</a>
      <div id="site-content" tabIndex={-1} className="min-w-0 outline-none">
        {children}
        {publicRoute && <SiteFooter />}
      </div>
    </div>
  );
}
