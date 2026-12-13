import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { availabilityLink } from "../lib/business";
import { useQuote } from "./quote-dialog";
import { Button, type ButtonProps } from "./ui/button";

/**
 * The site's main action: ask on WhatsApp whether a tile is available nearby.
 * Without a WhatsApp number it falls back to the availability form.
 */
export function AvailabilityButton({ product, children = "Vérifier la disponibilité", onActivate, ...button }: { product?: string; children?: ReactNode; onActivate?: () => void } & Pick<ButtonProps, "size" | "variant" | "className">) {
  const openQuote = useQuote();
  const link = availabilityLink(product);
  if (link) {
    return (
      <Button asChild {...button}>
        <a href={link} target="_blank" rel="noopener noreferrer" onClick={onActivate}><MessageCircle size={16} aria-hidden="true" />{children}<span className="sr-only"> sur WhatsApp</span></a>
      </Button>
    );
  }
  return <Button {...button} onClick={() => { onActivate?.(); openQuote(product ? { type: "disponibilite", products: product } : { type: "disponibilite" }); }}>{children}</Button>;
}
