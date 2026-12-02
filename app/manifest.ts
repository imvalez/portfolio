import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Valerio Bottari Portfolio",
    short_name: "VB Portfolio",
    description: "Progetti digitali, esperienze e percorso di Valerio Bottari.",
    start_url: "/",
    display: "standalone",
    background_color: "#080d18",
    theme_color: "#080d18",
    lang: "it",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/brand/monogram.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
