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
        src: "/krakedlogo.png",
        sizes: "500x500",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
