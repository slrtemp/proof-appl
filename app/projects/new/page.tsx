import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ProjectForm } from "@/components/project-form";
import { requireViewer } from "@/lib/viewer";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

export default async function NewProject({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await requireViewer();
  const isPro = hasProAccess(await getUserSubscription(user.id));
  const params = await searchParams;
  return <AppShell><main className="mx-auto max-w-[760px] px-5 py-10 sm:px-8"><Link className="text-xs text-muted hover:text-foreground" href="/projects">← Your projects</Link><h1 className="mt-6 text-3xl font-semibold tracking-[-0.06em]">Start a project.</h1><p className="mt-2 text-sm leading-6 text-muted">You can add updates as the work unfolds. New projects are private by default.</p>{params.error && <p role="alert" className="mt-5 text-sm text-red-300">{params.error}</p>}<div className="mt-7"><ProjectForm isPro={isPro}/></div></main></AppShell>;
}
