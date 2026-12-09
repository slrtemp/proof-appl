import Link from "next/link";
import type { ReactNode } from "react";
import { Command } from "lucide-react";

import { CommandMenu } from "@/components/command-menu";
import { AuthSessionSync } from "@/components/auth-session-sync";
import { HeaderAction, MainNavigation } from "@/components/main-navigation";
import { ProofMark } from "@/components/proof-mark";
import { getViewer } from "@/lib/viewer";

export async function AppShell({ children, marketing = false, landingCta = false }: { children: ReactNode; marketing?: boolean; landingCta?: boolean }) {
  const { user } = await getViewer();
  const signedIn = Boolean(user);
  const publicLayout = marketing || !signedIn;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AuthSessionSync signedIn={signedIn} />
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/85 backdrop-blur-2xl">
        <div className="relative mx-auto flex min-h-[68px] max-w-[1180px] flex-wrap items-center justify-between gap-x-5 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-[-0.045em]" aria-label="Proof home">
            <ProofMark className="size-8 shadow-lg shadow-indigo-950/40" />
            <span className="text-base">proof</span>
          </Link>
          {publicLayout ? (
            <nav aria-label="Public navigation" className="flex items-center gap-4 sm:gap-6">
              <Link className="hidden text-xs text-muted hover:text-foreground sm:inline" href="/welcome#about">About</Link>
              <Link className="text-xs text-muted hover:text-foreground" href="/pricing">Pricing</Link>
              {!signedIn && <Link className="hidden text-xs text-muted hover:text-foreground sm:inline" href="/login">Sign in</Link>}
              {landingCta && !signedIn ? (
                <div className="py-2 text-center">
                  <Link className="inline-flex min-h-10 items-center rounded-control bg-accent px-3 text-xs font-medium text-white hover:bg-[#7476ff]" href="/login">Start your log (free)</Link>
                  <p className="mt-1 text-[9px] text-muted">Free today. No credit card.</p>
                </div>
              ) : (
                <Link className="inline-flex min-h-10 items-center rounded-control bg-accent px-3 text-xs font-medium text-white hover:bg-[#7476ff]" href={signedIn ? "/" : "/login"}>{signedIn ? "Dashboard" : "Enter Proof"}</Link>
              )}
            </nav>
          ) : <>
            <MainNavigation />
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-command-trigger
                className="inline-flex min-h-10 items-center gap-2 rounded-control border border-white/[0.08] px-3 text-xs text-muted transition-colors hover:border-white/[0.16] hover:text-foreground"
                aria-label="Open quick actions"
                title="Quick actions (Ctrl/⌘ K)"
              >
                <Command size={15} />
                <span className="hidden xl:inline">Quick actions</span>
              </button>
              <HeaderAction signedIn={signedIn} />
            </div>
          </>}
        </div>
      </header>
      {children}
      {!publicLayout && <CommandMenu />}
      <footer className="border-t border-white/[0.06] bg-black/10">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 py-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link className="inline-flex items-center gap-2.5 transition-colors hover:text-foreground" href="/" aria-label="Proof home">
            <ProofMark className="size-6" />
            <span>Proof <span className="px-1 text-white/20">·</span> Small ships add up.</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/welcome" className="transition-colors hover:text-foreground">About Proof</Link>
            {signedIn && <Link href="/profile" className="transition-colors hover:text-foreground">Profile</Link>}
            <Link href="/pricing" className="transition-colors hover:text-foreground">Pricing</Link>
            <Link href="/privacy" className="transition-colors hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-foreground">Terms</Link>
            <Link href="/support" className="transition-colors hover:text-foreground">Support</Link>
            <a href="https://www.instagram.com/marski.jpg/" className="transition-colors hover:text-foreground" rel="noopener noreferrer" target="_blank">Follow the founder</a>
            <a href="mailto:support@tryproof.net" className="transition-colors hover:text-foreground">support@tryproof.net</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
