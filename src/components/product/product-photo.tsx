import Image from "next/image";
import { ProductVisual } from "./product-visual";
import { cn } from "@/lib/utils";

/** The product's photo, or a category placeholder when the seller hasn't uploaded one. */
export function ProductPhoto({
  url,
  alt,
  icon,
  seed,
  className,
  size = "md",
  index = 0,
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority = false,
}: {
  url?: string | null;
  alt: string;
  icon: string;
  seed: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  index?: number;
  sizes?: string;
  priority?: boolean;
}) {
  if (!url) return <ProductVisual icon={icon} seed={seed} size={size} index={index} className={className} />;
  return (
    <div className={cn("relative overflow-hidden bg-ink-100", className)}>
      <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
