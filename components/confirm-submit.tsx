"use client";

export function ConfirmSubmit({ message, children }: { message: string; children: React.ReactNode }) {
  return <button type="submit" className="min-h-10 text-xs text-muted underline underline-offset-4 hover:text-red-300" onClick={event => { if (!window.confirm(message)) event.preventDefault(); }}>{children}</button>;
}
