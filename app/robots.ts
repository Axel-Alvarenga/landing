import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tudominio.com";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/t/"],
      disallow: ["/admin", "/dashboard", "/api/", "/upgrade"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}