import { CategoryIcon } from "./category-icon";
import { cn } from "@/lib/utils";

// Placeholder product image. Real photos come from object storage
// (ProductImage.url) once sellers upload them.
const palettes = [
  "from-ink-100 to-ink-200",
  "from-[#eef1f5] to-[#dfe5ec]",
  "from-[#f3efe9] to-[#e6ded3]",
  "from-[#eaf0ee] to-[#d9e4e0]",
];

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
  const palette = palettes[h % palettes.length];
  const rotate = [-8, 0, 6, -3][h % 4];
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-gradient-to-br", palette, className)}>
      <div className="absolute inset-x-6 bottom-[18%] h-3 rounded-[50%] bg-ink-900/10 blur-md" />
      <div style={{ transform: `rotate(${rotate}deg)` }}>
        <CategoryIcon
          icon={icon}
          className={cn("text-ink-600", size === "sm" ? "size-10" : size === "lg" ? "size-40" : "size-16")}
        />
      </div>
      {size === "lg" && <span className="absolute right-3 bottom-2 text-[10px] font-medium tracking-wide text-ink-400 uppercase">Photo placeholder</span>}
    </div>
  );
}
