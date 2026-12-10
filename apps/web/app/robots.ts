import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /login and /register are deliberately NOT listed: they carry
        // `noindex`, and Google can only obey that on a page it may fetch.
        disallow: [
          "/admin/",
          "/my-communities",
          "/community/",
          "/vote/",
          "/v/",
          "/r/",
          "/invite/",
          "/billing",
          "/welcome",
          "/confirm-email",
          "/reset-password",
          "/api/",
          "/auth/",
          "/pending",
          "/logout",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
