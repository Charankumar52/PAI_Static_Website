import type { MetadataRoute } from "next";
import { INCIDENTS_ENABLED } from "@/lib/features";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://paraglidingassociationofindia.org";
  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(INCIDENTS_ENABLED
      ? [
          {
            url: `${base}/incidents`,
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.7,
          },
          {
            url: `${base}/incidents/report`,
            lastModified: new Date(),
            changeFrequency: "yearly" as const,
            priority: 0.5,
          },
        ]
      : []),
    {
      url: `${base}/terms-of-use`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
