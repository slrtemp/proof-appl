import { ArrowUpRight, Sparkles } from "lucide-react";

export function PortfolioPreview() {
  return (
    <div aria-label="Illustrative example of a curated portfolio" className="portfolio-preview relative mx-auto w-full max-w-[410px]">
      <div aria-hidden="true" className="portfolio-preview-back absolute inset-x-7 bottom-[-12px] top-5 rounded-[20px] border border-indigo-100/20 bg-[#8d91c8]" />
      <div className="portfolio-preview-paper relative overflow-hidden rounded-[20px] bg-[#eceaf7] p-6 text-[#27283b] shadow-2xl shadow-black/25 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#33355d]/15 pb-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5e6283]"><span>Selected work</span><Sparkles size={14} /></div>
        <p className="mt-7 font-serif text-[32px] leading-[1.05] tracking-[-0.045em] sm:text-[40px]">A little work.<br /><span className="italic text-[#7379b3]">A bigger story.</span></p>
        <p className="mt-3 text-xs leading-5 text-[#6b6d84]">A collection of the ideas, experiments, and steps behind them.</p>
        <div className="mt-7 border-t border-[#33355d]/15">
          {[["01", "The first idea"], ["02", "Making it real"], ["03", "What came next"]].map(([number, title]) => (
            <div className="flex items-center gap-3 border-b border-[#33355d]/15 py-3.5" key={number}><span className="text-[10px] text-[#898bab]">{number}</span><span className="flex-1 text-xs font-medium">{title}</span><ArrowUpRight size={14} className="text-[#898bab]" /></div>
          ))}
        </div>
        <p className="mt-5 text-[9px] uppercase tracking-[0.15em] text-[#8587a0]">An illustrative portfolio</p>
      </div>
    </div>
  );
}
