import type { MetadataRoute } from "next";
import { flythrough } from "@/lib/flythrough";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Valerio Bottari Portfolio",
    short_name: "VB Portfolio",
    description: flythrough.en.meta.description,
    start_url: "/",
    display: "standalone",
    background_color: "#080d18",
    theme_color: "#080d18",
    lang: "en",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
