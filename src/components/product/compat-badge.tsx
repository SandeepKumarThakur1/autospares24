import { CircleCheck, CircleHelp, TriangleAlert } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Clear visual compatibility indicator against the selected vehicle. */
export function CompatBadge({ fits, vehicleLabel, className }: { fits: boolean | null; vehicleLabel?: string | null; className?: string }) {
  if (fits === null)
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-ink-500", className)}>
        <CircleHelp className="size-3.5" /> Select a vehicle to check fit
      </span>
    );
  return fits ? (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold text-ok-600", className)}>
      <CircleCheck className="size-3.5" /> Fits your {vehicleLabel}
    </span>
  ) : (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold text-warn-600", className)}>
      <TriangleAlert className="size-3.5" /> Not listed for your {vehicleLabel}
    </span>
  );
}
