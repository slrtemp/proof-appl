"use client";

export function PrintPortfolio() {
  return <button type="button" className="min-h-11 rounded-control bg-accent px-4 text-sm font-medium text-white" onClick={() => window.print()}>Print or save as PDF</button>;
}
