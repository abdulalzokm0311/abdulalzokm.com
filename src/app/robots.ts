import type { MetadataRoute } from "next";

import { LOCKED_SLUGS } from "@/lib/case-study-lock";
import { site } from "@/content/site";

/**
 * Crawlers are kept off the gated studies and off the unlock form itself.
 *
 * This is courtesy, not security. Anything that ignores robots.txt still hits
 * the middleware and still gets sent to /unlock without the password. What it
 * buys is that the URLs and their titles never surface in search results.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      /* The card video and poster under each locked study stay public,
         because the home page renders them. Wildcarded rather than named with
         an extension, so re-encoding them does not quietly drop them out.
         A more specific Allow beats the Disallow. */
      allow: [
        "/",
        ...LOCKED_SLUGS.flatMap((slug) => [
          `/projects/${slug}/device*`,
          `/projects/${slug}/card*`,
        ]),
      ],
      disallow: [
        "/unlock",
        /* The raw files behind / and /about. The clean URLs are canonical. */
        "/pages/",
        ...LOCKED_SLUGS.map((slug) => `/projects/${slug}`),
      ],
    },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
