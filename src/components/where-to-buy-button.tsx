import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Button, type ButtonProps } from "./ui/button";

/** The site's main action: go to the sales points. A model, when given, is carried into the contact message. */
export function WhereToBuyButton({ product, onActivate, ...button }: { product?: string; onActivate?: () => void } & Pick<ButtonProps, "size" | "variant" | "className">) {
  return (
    <Button asChild {...button}>
      <Link to="/points-de-vente" search={product ? { modele: product } : {}} onClick={onActivate}><MapPin size={16} aria-hidden="true" />{product ? "Où acheter ce produit" : "Où acheter"}</Link>
    </Button>
  );
}
