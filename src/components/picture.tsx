import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Photo } from "../lib/products";
import { cn } from "../lib/utils";

/** Image with reserved space, lazy loading and a pulsing placeholder until it has loaded. */
export function Picture({ photo, alt, className, imgClassName, imgStyle, eager = false }: { photo: Photo; alt: string; className?: string; imgClassName?: string; imgStyle?: CSSProperties | undefined; eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(Boolean(ref.current?.complete && ref.current.naturalWidth > 0));
  }, [photo.url]);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-border/60" aria-hidden="true" />}
      <img
        ref={ref}
        src={photo.url}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        style={imgStyle}
        className={cn("h-full w-full object-cover transition-opacity duration-200", loaded ? "opacity-100" : "opacity-0", imgClassName)}
      />
    </div>
  );
}
