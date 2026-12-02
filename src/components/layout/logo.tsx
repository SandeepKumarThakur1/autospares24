import Link from "next/link";
import { cn } from "@/lib/utils";

// Auto Spares 24 brand mark — vector recreation of the client logo
// (gear + red speed swoosh + piston + small gear), so it stays sharp on every
// screen. Original file: public/brand/autospares24-logo-original.png
export function LogoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  const navy = onDark ? "#ffffff" : "#0b1a2e";
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden>
      {/* speed lines */}
      <g stroke="#d7261e" strokeWidth="1.8" strokeLinecap="round">
        <path d="M0.8 20h5.2M0.2 24h4.6M0.8 28h5.2" />
      </g>
      {/* big gear */}
      <path
        fillRule="evenodd"
        fill={navy}
        d="M24.00 5.50 L27.44 2.27 L30.80 3.08 L32.40 7.52 L34.87 9.03 L39.56 8.44 L41.80 11.07 L40.48 15.60 L41.59 18.28 L45.73 20.56 L46.00 24.00 L42.27 26.89 L41.59 29.72 L43.60 33.99 L41.80 36.93 L37.08 37.08 L34.87 38.97 L33.99 43.60 L30.80 44.92 L26.89 42.27 L24.00 42.50 L20.56 45.73 L17.20 44.92 L15.60 40.48 L13.13 38.97 L8.44 39.56 L6.20 36.93 L7.52 32.40 L6.41 29.72 L2.27 27.44 L2.00 24.00 L5.73 21.11 L6.41 18.28 L4.40 14.01 L6.20 11.07 L10.92 10.92 L13.13 9.03 L14.01 4.40 L17.20 3.08 L21.11 5.73 Z M36.50 24.00 A12.5 12.5 0 1 0 11.50 24.00 A12.5 12.5 0 1 0 36.50 24.00 Z"
      />
      {/* red swoosh inside the gear */}
      <path d="M17.5 33.5 A11 11 0 0 1 21 13.6" fill="none" stroke="#d7261e" strokeWidth="2.6" strokeLinecap="round" />
      {/* piston */}
      <g transform="rotate(32 27 22)">
        <rect x="21" y="6.5" width="13" height="11.5" rx="2" fill="#c7cdd6" stroke={navy} strokeWidth="1.3" />
        <path d="M21.6 9.6h11.8M21.6 12h11.8" stroke={navy} strokeWidth="1" />
        <circle cx="27.5" cy="15" r="1.5" fill={navy} />
        <path d="M25.6 17.6 L24.8 33 h5.4 L29.4 17.6 Z" fill="#9aa3b0" stroke={navy} strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="22.8" y="32" width="9.4" height="4.6" rx="2.3" fill="#c7cdd6" stroke={navy} strokeWidth="1.2" />
      </g>
      {/* small gear */}
      <path
        fillRule="evenodd"
        fill={navy}
        d="M38.00 33.40 L39.46 31.64 L40.87 32.07 L41.11 34.34 L41.96 35.04 L44.24 34.83 L44.93 36.13 L43.49 37.91 L43.60 39.00 L45.36 40.46 L44.93 41.87 L42.66 42.11 L41.96 42.96 L42.17 45.24 L40.87 45.93 L39.09 44.49 L38.00 44.60 L36.54 46.36 L35.13 45.93 L34.89 43.66 L34.04 42.96 L31.76 43.17 L31.07 41.87 L32.51 40.09 L32.40 39.00 L30.64 37.54 L31.07 36.13 L33.34 35.89 L34.04 35.04 L33.83 32.76 L35.13 32.07 L36.91 33.51 Z M40.60 39.00 A2.6 2.6 0 1 0 35.40 39.00 A2.6 2.6 0 1 0 40.60 39.00 Z"
      />
    </svg>
  );
}

export function Wordmark({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  return (
    <span className={cn("font-extrabold tracking-tight whitespace-nowrap italic", className)}>
      <span className={onDark ? "text-white" : "text-ink-900"}>Auto </span>
      <span className="text-accent-500">Spares</span>
      <span className={onDark ? "text-white" : "text-ink-900"}> 24</span>
    </span>
  );
}

/** Full logo: mark + wordmark. `onDark` for dark backgrounds (header, footer). */
export function Logo({ onDark = true, className, compact = false }: { onDark?: boolean; className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="Auto Spares 24 — home">
      <LogoMark onDark={onDark} className={compact ? "size-8 sm:size-9" : "size-10"} />
      <Wordmark onDark={onDark} className={compact ? "text-lg sm:text-xl" : "text-[22px] md:text-2xl"} />
    </Link>
  );
}
