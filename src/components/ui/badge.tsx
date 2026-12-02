import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "ok" | "info" | "warn" | "danger" | "dark";
const tones: Record<Tone, string> = {
  neutral: "bg-ink-100 text-ink-700",
  accent: "bg-accent-50 text-accent-700",
  ok: "bg-ok-50 text-ok-700",
  info: "bg-info-50 text-info-600",
  warn: "bg-warn-50 text-warn-600",
  danger: "bg-danger-50 text-danger-600",
  dark: "bg-ink-900 text-white",
};

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
