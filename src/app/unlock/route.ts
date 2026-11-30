import { NextResponse, type NextRequest } from "next/server";

import {
  UNLOCK_COOKIE,
  createToken,
  safeEqual,
  safeNextPath,
} from "@/lib/case-study-lock";
import { GATE_HTML } from "./gate-html";

export const dynamic = "force-dynamic";

/** Slow every wrong answer down, so the form is not worth scripting against. */
const WRONG_ANSWER_DELAY = 700;

const MESSAGES: Record<string, string> = {
  wrong: "That password didn't work. Try again.",
  unset: "Unlocking isn't set up on this site yet. Email me and I'll send you the work another way.",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * The password screen. The same pixel scene as the preview, but the check
 * happens on the server: the form posts here, and the password never reaches
 * the browser in any form.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNextPath(params.get("next"));
  const message = MESSAGES[params.get("state") ?? ""] ?? "";

  const html = GATE_HTML.replace("__NEXT__", escapeHtml(next)).replace(
    "__ERR__",
    escapeHtml(message),
  );

  return new NextResponse(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

function back(request: NextRequest, next: string, state: string) {
  const url = new URL("/unlock", request.url);
  url.searchParams.set("next", next);
  url.searchParams.set("state", state);
  return NextResponse.redirect(url, 303);
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const next = safeNextPath(String(form.get("next") ?? ""));
  const secret = process.env.CASE_STUDY_PASSWORD ?? "";
  const given = String(form.get("password") ?? "");

  if (secret.length === 0) return back(request, next, "unset");

  if (!(await safeEqual(given, secret))) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_ANSWER_DELAY));
    return back(request, next, "wrong");
  }

  const response = NextResponse.redirect(new URL(next, request.url), 303);
  /* No maxAge and no expires, so this is a session cookie: it is gone when
     the browser closes. The token carries its own short expiry on top, so a
     tab left open overnight does not stay unlocked either. */
  response.cookies.set(UNLOCK_COOKIE, await createToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}
