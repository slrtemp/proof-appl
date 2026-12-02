import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, UsersRound } from "lucide-react";
import { ProofMark } from "@/components/proof-mark";

export function CommunityShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-[#0c0c10] text-foreground">
    <header className="border-b border-white/[0.08] bg-[#101016]">
      <div className="mx-auto flex min-h-20 max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/community" className="flex items-center gap-3"><ProofMark className="size-9"/><span><span className="block text-sm font-semibold">proof community</span><span className="block text-[11px] text-muted">A little more together.</span></span></Link>
        <nav className="flex items-center gap-4 text-xs sm:gap-6" aria-label="Community navigation">
          <Link className="inline-flex items-center gap-2 text-indigo-200 hover:text-white" href="/community"><UsersRound size={15}/> Community</Link>
          <Link className="inline-flex items-center gap-2 text-muted hover:text-white" href="/"><ArrowLeft size={15}/> Back to Proof</Link>
        </nav>
      </div>
    </header>
    {children}
  </div>;
}

export const communityInput = "w-full rounded-xl border border-white/10 bg-[#111118] px-4 py-3 text-sm text-white placeholder:text-muted focus:border-indigo-300 focus:outline-none";
export const communityButton = "inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-white transition hover:border-indigo-200/50 hover:bg-white/[0.06]";

export function CommunityNotice({ error, done }: { error?: string; done?: string }) {
  return <>{error && <p className="mt-5 rounded-xl border border-red-300/20 bg-red-300/5 p-4 text-sm text-red-200" role="alert">{error}</p>}{done && <p className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-4 text-sm text-emerald-200" role="status">{done === "report" ? "Report sent to the Proof team. Thank you." : "Your changes are saved."}</p>}</>;
}
