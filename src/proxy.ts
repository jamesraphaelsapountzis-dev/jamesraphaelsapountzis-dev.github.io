import { NextResponse, type NextRequest } from "next/server";

import { work } from "@/content/site";

const slugs = new Set(work.map((p) => p.slug));

/**
 * Answers an unknown project address with a real 404. The project page finds out too late to
 * do it itself: its shell has already been sent with a 200 by the time it reads the slug.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  // No route matches /404, so Next renders the not-found page with a 404 status.
  if (!slugs.has(slug)) return NextResponse.rewrite(new URL("/404", request.url));
}

export const config = {
  matcher: "/work/:slug",
};
