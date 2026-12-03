import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yumn Investment | يُمن للاستثمار",
    short_name: "Yumn",
    description:
      "Distinctive residential, commercial, hospitality, and mixed-use developments in Riyadh.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#090c0b",
    theme_color: "#090c0b",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
