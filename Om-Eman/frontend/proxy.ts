import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { adminErrorResponse } from "./lib/server/adminResponse";

const intlMiddleware = createMiddleware(routing);

const proxy = (request: Parameters<typeof intlMiddleware>[0]) => {
  if (request.nextUrl.pathname === "/api/admin/products/") {
    return adminErrorResponse(400, "VALIDATION_ERROR");
  }
  if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();
  return intlMiddleware(request);
};

export default proxy;

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/api/admin/products/:path*"],
};
