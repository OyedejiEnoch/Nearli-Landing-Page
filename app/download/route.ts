// ahiver.com/download: the same smart link as /get (see lib/getLink.ts).
import { NextResponse, type NextRequest } from "next/server";

import { getLinkDestination } from "@/lib/getLink";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const to = getLinkDestination(request.headers.get("user-agent") ?? "", request.nextUrl.searchParams);
  const response = NextResponse.redirect(to, 302);
  // The answer depends on the phone, so no shared cache may keep one answer for everyone.
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Vary", "User-Agent");
  return response;
}
