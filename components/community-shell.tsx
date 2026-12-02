import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";

export function CommunityShell({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export const communityInput = "w-full rounded-xl border border-white/10 bg-[#111118] px-4 py-3 text-sm text-white placeholder:text-muted focus:border-indigo-300 focus:outline-none";
export const communityButton = "inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-white transition hover:border-indigo-200/50 hover:bg-white/[0.06]";

export function CommunityNotice({ error, done }: { error?: string; done?: string }) {
  return <>{error && <p className="mt-5 rounded-xl border border-red-300/20 bg-red-300/5 p-4 text-sm text-red-200" role="alert">{error}</p>}{done && <p className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-4 text-sm text-emerald-200" role="status">{done === "report" ? "Report sent to the Proof team. Thank you." : "Your changes are saved."}</p>}</>;
}
