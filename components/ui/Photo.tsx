import Image from "next/image";
import type { Photo as PhotoType } from "@/lib/catalog";

type Props = { photo: PhotoType; alt: string; sizes: string; priority?: boolean; className?: string };

/** Foto que llena su marco. El marco (padre) fija la proporción. */
export function Photo({ photo, alt, sizes, priority, className = "" }: Props) {
  return (
    <Image
      src={photo.src}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={`object-cover ${className}`}
      style={{ objectPosition: photo.focus }}
    />
  );
}
