"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BarChart3, ChevronDown, Plus, Settings2 } from "lucide-react";

export function LogShipButton() {
  const pathname = usePathname();
  const router = useRouter();

  function logShip() {
    if (pathname === "/") {
      window.dispatchEvent(new Event("proof:quick-log"));
    } else {
      router.push("/#daily-log");
    }
  }

  return (
    <button type="button" className="proof-log-button" aria-label="Log a ship" onClick={logShip}>
      <Plus size={14} aria-hidden="true" /><span>Log a ship</span>
    </button>
  );
}

export function MainNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const links = [
    { href: "/", label: "Home" },
    { href: "/projects", label: "Projects" },
    { href: "/profile", label: "Profile" },
  ];

  useEffect(() => {
    if (!mobile || !window.visualViewport) return;
    const viewport = window.visualViewport;
    function updateKeyboard() {
      const active = document.activeElement;
      const editing = active instanceof HTMLElement && (active.isContentEditable || /^(INPUT|TEXTAREA)$/.test(active.tagName));
      setKeyboardOpen(editing && viewport.scale === 1 && window.innerHeight - viewport.height > 120);
    }
    viewport.addEventListener("resize", updateKeyboard);
    document.addEventListener("focusin", updateKeyboard);
    document.addEventListener("focusout", updateKeyboard);
    return () => {
      viewport.removeEventListener("resize", updateKeyboard);
      document.removeEventListener("focusin", updateKeyboard);
      document.removeEventListener("focusout", updateKeyboard);
    };
  }, [mobile]);

  return (
    <nav className={mobile ? `proof-mobile-navigation grid grid-cols-3 md:hidden${keyboardOpen ? " proof-keyboard-open" : ""}` : "order-3 hidden w-full grid-cols-3 border-t border-white/[0.07] md:grid lg:order-none lg:flex lg:w-auto lg:items-center lg:gap-1 lg:border-0"} aria-label="Main navigation">
      {links.map(({ href, label }) => {
        const route = href.split("#")[0];
        const active = pathname === route || (route !== "/" && pathname.startsWith(`${route}/`));
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`proof-workspace-link relative inline-flex min-h-11 items-center justify-center px-1 text-[10px] font-semibold uppercase tracking-[0.09em] transition-colors sm:px-3 lg:px-4 ${active ? "text-indigo-100" : "text-[#aaaab8] hover:text-foreground"}`}
            href={href}
            key={href}
          >
            <span>{label}</span>
            {active && <span aria-hidden="true" className="proof-workspace-active" />}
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
        <summary aria-label="Account" className={`proof-account-summary ${className} !min-h-11 cursor-pointer list-none !rounded-full border-white/[0.1] bg-white/[0.04] text-foreground hover:bg-white/[0.08] [&::-webkit-details-marker]:hidden`}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-300" />
          <span className="proof-account-label">Account</span><ChevronDown size={13} />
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
