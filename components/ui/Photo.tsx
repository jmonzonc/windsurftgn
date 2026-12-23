import type { CSSProperties } from "react";
import Image from "next/image";
import type { Photo as PhotoType } from "@/lib/catalog";

type Props = { photo: PhotoType; alt: string; sizes: string; priority?: boolean; className?: string; still?: boolean };

/** Foto que llena su marco. El marco (padre) fija la proporción; con data-agua reacciona al puntero. */
export function Photo({ photo, alt, sizes, priority, className = "", still }: Props) {
  return (
    <Image
      src={photo.src}
      alt={alt}
      fill
      sizes={sizes}
      quality={82}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      data-capa={still ? undefined : ""}
      className={`object-cover ${className}`}
      style={{ objectPosition: photo.focus, ...(photo.zoom ? { "--z": photo.zoom, transformOrigin: photo.focus } : {}) } as CSSProperties}
    />
  );
}
