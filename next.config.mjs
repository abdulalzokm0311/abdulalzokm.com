/** The case studies that have a page. Each one is a folder in public/projects
 *  holding index.html and its assets. */
const STUDIES = [
  "roomin", "westjet", "rbc-business-cards", "rbc-partnership-hub",
  /* Draft: reachable by URL, not linked from the home page yet. */
  "opportunity-details",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Verification builds write somewhere else so they cannot overwrite the
   * running dev server's output. `npm run dev` uses .next; `npm run verify`
   * uses .next-verify. Running a plain `next build` while dev is running
   * corrupts the dev server's client manifest and serves 404s for CSS.
   */
  distDir: process.env.BUILD_DIR || ".next",

  /**
   * The pages are hand-built static HTML in /public, so the clean URLs are
   * rewrites onto those files. Middleware still sees the clean URL first, so
   * the RBC studies are gated before any of their HTML is sent, and the
   * index.html behind each one sits under the same gated prefix.
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/pages/home.html" },
        { source: "/about", destination: "/pages/about.html" },
        ...STUDIES.map((slug) => ({
          source: `/projects/${slug}`,
          destination: `/projects/${slug}/index.html`,
        })),
      ],
    };
  },

  async redirects() {
    return [
      /* The case study list is now a section of the home page. */
      { source: "/projects", destination: "/#work", permanent: false },
      /* Taken off the site for now. */
      { source: "/projects/pyrtc", destination: "/#work", permanent: false },
      { source: "/projects/passafund", destination: "/#work", permanent: false },
    ];
  },
};

export default nextConfig;
