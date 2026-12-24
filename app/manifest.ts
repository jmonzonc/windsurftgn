import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Windsurf TGN",
    start_url: "/",
    display: "browser",
    theme_color: BRAND.negre,
    background_color: BRAND.carpa,
    icons: [
      { src: "/marca/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/marca/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/marca/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
