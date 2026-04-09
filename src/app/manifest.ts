import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Made by Me – Beheer",
    short_name: "Made by Me",
    description: "Beheer je kunstgallerij – voeg werken toe en markeer als verkocht.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1c1917",
    theme_color: "#1c1917",
    categories: ["productivity", "lifestyle"],
    icons: [
      {
        src: "/made_by_me_favicon.png",
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
    ],
    screenshots: [],
  };
}
