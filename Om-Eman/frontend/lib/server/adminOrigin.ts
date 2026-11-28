import type { NextRequest } from "next/server";

export const isSameOriginAdminWrite = (request: NextRequest): boolean => {
  const origin = request.headers.get("origin");
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (!origin || secFetchSite !== "same-origin") return false;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
};
