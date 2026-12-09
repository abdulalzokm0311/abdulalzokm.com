import localFont from "next/font/local";

/* Self-hosted so the build never depends on fetching from Google Fonts,
   which has failed builds on Vercel. Both files are variable fonts. */
const sans = localFont({ src: "./fonts/source-sans-3-latin.woff2", weight: "200 900" });
const serif = localFont({ src: "./fonts/source-serif-4-latin.woff2", weight: "200 900" });

export const metadata = {
  title: "Not found",
};

/* The rest of the site is static HTML in /public, so this is the only page
   React still renders. Styled inline to match it rather than the old theme. */
export default function NotFound() {
  return (
    <main
      className={sans.className}
      style={{
        position: "fixed",
        inset: 0,
        display: "grid",
        placeItems: "center",
        padding: "16px",
        background: "#f4f9fe",
        color: "#1f2230",
        fontWeight: 400,
      }}
    >
      <div style={{ maxWidth: "28rem" }}>
        <h1
          className={serif.className}
          style={{
            margin: 0,
            fontWeight: 600,
            fontSize: "2rem",
            lineHeight: 1.2,
          }}
        >
          This page doesn&apos;t exist
        </h1>
        <p style={{ margin: "0.8rem 0 0", color: "#4d5260", fontSize: "1.05rem", lineHeight: 1.5 }}>
          The link may be old. Everything I&apos;ve worked on is on the home page.
        </p>
        <p style={{ margin: "1.4rem 0 0" }}>
          <a href="/#work" style={{ color: "#1f2230", fontWeight: 700 }}>
            Go to the home page
          </a>
        </p>
      </div>
    </main>
  );
}
