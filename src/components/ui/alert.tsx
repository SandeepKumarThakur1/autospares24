import { Info, TriangleAlert, CircleCheck } from "@/components/icons";
import { cn } from "@/lib/utils";

type Tone = "info" | "warn" | "ok" | "danger";
const styles: Record<Tone, string> = {
  info: "border-info-600/20 bg-info-50 text-info-600",
  warn: "border-warn-600/25 bg-warn-50 text-warn-600",
  ok: "border-ok-600/25 bg-ok-50 text-ok-700",
  danger: "border-danger-600/25 bg-danger-50 text-danger-600",
};
const icons = { info: Info, warn: TriangleAlert, ok: CircleCheck, danger: TriangleAlert };

export function Alert({ tone = "info", title, children, className }: { tone?: Tone; title?: string; children?: React.ReactNode; className?: string }) {
  const Icon = icons[tone];
  return (
    <div role="status" className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm", styles[tone], className)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="text-ink-800">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}
