import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kraked — study together, stay focused",
    short_name: "Kraked",
    description:
      "Track study sessions, keep streaks and study with friends in rooms.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#04101c",
    theme_color: "#0e7ce0",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
