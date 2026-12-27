import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#0a0a0b" }}>
      <svg width="132" height="132" viewBox="0 0 26 26" fill="none">
        <defs>
          <linearGradient id="gold" x1="3" y1="2" x2="22" y2="21" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF9C3" />
            <stop offset=".23" stopColor="#FDE68A" />
            <stop offset=".53" stopColor="#F59E0B" />
            <stop offset=".78" stopColor="#B45309" />
            <stop offset="1" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
        <g fill="url(#gold)">
          <path d="M3.3 2.1h2.9v19.2l-.95 3.2-.65-2.4-1.3.85Z" />
          <path d="M7.25 2.7C13.1 1.15 19.5 2.9 22.5 7.55c-4.1-.05-7.6 1.6-10.95 4.65l-4.3 1.25Z" />
          <path d="M7.55 14.45c4.85-1.25 10.1-4.85 14.95-5.8-.45 5.2-4.4 8.8-10.7 8.8H7.55Z" />
        </g>
      </svg>
    </div>,
    size,
  );
}
