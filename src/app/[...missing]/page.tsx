import { notFound } from "next/navigation";

/* Every real page is static HTML in /public, served before this route is
   reached. Anything that falls through to here does not exist. Without a
   page in the app router at all, Next skips app/not-found.tsx and shows its
   bare default 404. */
export default function Missing() {
  notFound();
}
