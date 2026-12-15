import { CategoryIcon } from "./category-icon";
import { cn } from "@/lib/utils";

// Placeholder product image. Real photos come from object storage
// (ProductImage.url) once sellers upload them.
export function ProductVisual({
  icon,
  seed,
  className,
  index = 0,
  size = "md",
}: {
  icon: string;
  seed: string;
  className?: string;
  index?: number;
  size?: "sm" | "md" | "lg";
}) {
  const h = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) + index;
  return (
    <div className={cn("grid-lines-light relative flex items-center justify-center overflow-hidden bg-[#f7f7f5]", className)}>
      {/* crop marks, like a parts-catalogue plate */}
      <span className="absolute top-2 left-2 size-3 border-t border-l border-ink-300" />
      <span className="absolute top-2 right-2 size-3 border-t border-r border-ink-300" />
      <span className="absolute bottom-2 left-2 size-3 border-b border-l border-ink-300" />
      <span className="absolute right-2 bottom-2 size-3 border-r border-b border-ink-300" />
      <span className="absolute top-2.5 left-6 font-display text-[10px] tracking-[0.18em] text-ink-400">FIG. {String(h % 90 + 10)}</span>
      <div>
        <CategoryIcon
          icon={icon}
          className={cn("text-ink-700", size === "sm" ? "size-10" : size === "lg" ? "size-40" : "size-16")}
        />
      </div>
      {size === "lg" && <span className="absolute right-3 bottom-2 text-[10px] font-medium tracking-wide text-ink-400 uppercase">Photo placeholder</span>}
    </div>
  );
}
