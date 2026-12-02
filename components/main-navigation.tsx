"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BarChart3, ChevronDown, FolderOpen, House, Settings2, UserRound, Users } from "lucide-react";

export function MainNavigation() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Home", icon: <House size={14} /> },
    { href: "/projects", label: "Projects", icon: <FolderOpen size={14} /> },
    { href: "/community", label: "Community", icon: <Users size={14} /> },
    { href: "/profile", label: "Profile", icon: <UserRound size={14} /> },
  ];

  return (
    <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-white/[0.06] py-1 sm:justify-center lg:order-none lg:w-auto lg:border-0 lg:py-0" aria-label="Main navigation">
      {links.map(({ href, label, icon }) => {
        const route = href.split("#")[0];
        const active = pathname === route || (route !== "/" && pathname.startsWith(`${route}/`));
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-[11px] transition-colors sm:px-3 sm:text-[12px] ${active ? "bg-white/[0.06] text-foreground" : "text-muted hover:bg-white/[0.04] hover:text-foreground"}`}
            href={href}
            key={href}
          >
            {icon}
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function HeaderAction({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const accountRef = useRef<HTMLDetailsElement>(null);
  const className = "inline-flex min-h-10 items-center gap-2 rounded-control border border-white/[0.1] px-3.5 text-[12px] font-medium transition-colors hover:border-white/[0.16]";

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target)) {
        accountRef.current?.removeAttribute("open");
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  if (signedIn) {
    return (
      <details className="relative" ref={accountRef} onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.removeAttribute("open");
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary className={`${className} cursor-pointer list-none border-indigo-300/20 bg-indigo-400/[0.08] text-foreground hover:bg-indigo-400/[0.13] [&::-webkit-details-marker]:hidden`}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-300" />
          <span>Account</span><ChevronDown size={13} />
        </summary>
        <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-card border border-white/[0.1] bg-[#17171d] p-1.5 shadow-xl shadow-black/40">
          <Link aria-current={pathname === "/analytics" ? "page" : undefined} className="flex min-h-11 items-center gap-2.5 rounded-control px-3 text-xs text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground" href="/analytics" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}><BarChart3 size={15} /> Analytics</Link>
          <Link aria-current={pathname === "/settings" || pathname.startsWith("/settings/") ? "page" : undefined} className="flex min-h-11 items-center gap-2.5 rounded-control px-3 text-xs text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground" href="/settings" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}><Settings2 size={15} /> Settings</Link>
        </div>
      </details>
    );
  }

  return (
    <Link className={`${className} text-muted hover:text-foreground`} href="/login">
      <span>Sign in</span>
    </Link>
  );
}
