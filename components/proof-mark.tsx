import { useId } from "react";

export function ProofMark({ className = "size-8" }: { className?: string }) {
  const gradientId = `proof-mark-${useId().replace(/:/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="4" x2="36" y1="4" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818CF8" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="12"
        fill={`url(#${gradientId})`}
      />
      <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" stroke="white" strokeOpacity=".2" />
      <path
        d="M12.5 29V11h8.2a6.1 6.1 0 1 1 0 12.2h-8.2"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.7"
      />
      <path
        d="M17.6 16.8c1.7-2.2 4.1-3.1 6.5-2.6-.2 2.9-2.1 5.2-5.6 5.6-1.2-.7-1.5-1.7-.9-3Z"
        fill="#A5B4FC"
      />
      <path
        d="M18.2 18.7c1.4-1.2 3.1-2.3 4.8-3.2"
        stroke="#4F46E5"
        strokeLinecap="round"
        strokeWidth=".9"
      />
    </svg>
  );
}
