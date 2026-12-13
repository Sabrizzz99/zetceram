import logoUrl from "../assets/logo.png";
import logoHorizontalUrl from "../assets/logo-horizontal.png";
import { cn } from "../lib/utils";

/**
 * The original ZET CERAM logo (yellow Z and C on a blue square, with the name).
 * "horizontal" puts the same monogram and the same lettering on one line, for places
 * where height is limited. Both versions keep their transparent background.
 */
export function BrandLogo({ layout = "original", className }: { layout?: "original" | "horizontal"; className?: string }) {
  const horizontal = layout === "horizontal";
  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <img
        src={horizontal ? logoHorizontalUrl : logoUrl}
        alt="ZET CERAM"
        width={horizontal ? 1033 : 480}
        height={horizontal ? 240 : 438}
        className={cn("w-auto object-contain", horizontal ? "h-8 sm:h-9" : "h-20")}
      />
    </span>
  );
}
