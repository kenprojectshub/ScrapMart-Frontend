"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isPublicSidebarRoute, PublicNavigation, ScrapMartBrand } from "./public-navigation";

export function PublicSiteShell({ children }: { children: ReactNode }) {
  const publicRoute = isPublicSidebarRoute(usePathname());
  return (
    <div className={`public-site-shell ${publicRoute ? "public-site-shell--sidebar" : ""}`}>
      <a href="#site-content" className="site-skip-link" onClick={(event) => {
        const main = document.querySelector<HTMLElement>("#site-content main");
        if (main) {
          event.preventDefault();
          main.tabIndex = -1;
          main.focus();
          main.scrollIntoView({ block: "start" });
        }
      }}>Skip to content</a>
      <aside aria-label="ScrapMart public sidebar" className={`public-sidebar ${publicRoute ? "" : "public-sidebar--hidden"}`}>
        <ScrapMartBrand />
        <div className="mt-10"><PublicNavigation /></div>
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
      </aside>
      <div id="site-content" tabIndex={-1} className="min-w-0 outline-none">{children}</div>
    </div>
  );
}
