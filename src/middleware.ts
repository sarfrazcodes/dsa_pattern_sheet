import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  getSiteUrl,
  isPreviewDeployment,
  isProductionDomainConfigured,
  NOINDEX_FOLLOW_PREFIXES,
  NOINDEX_ROUTE_PREFIXES,
} from "@/lib/seo/config";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/my-learning",
  "/revision",
  "/connected-accounts",
  "/settings",
];

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

function stripWww(host: string): string {
  return host.replace(/^www\./i, "").toLowerCase();
}

function applySeoHeaders(response: NextResponse, pathname: string): NextResponse {
  const isNoindexRoute = NOINDEX_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isNoindexFollowRoute = NOINDEX_FOLLOW_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isPreviewDeployment() || isNoindexRoute) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  } else if (isNoindexFollowRoute) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Enforce HTTPS and preferred www/non-www host in production when custom domain is configured
  if (!isPreviewDeployment() && isProductionDomainConfigured()) {
    try {
      const canonical = new URL(getSiteUrl());
      const reqHostHeader = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
      const reqProto =
        request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
      if (
        reqHostHeader &&
        stripWww(reqHostHeader) === stripWww(canonical.hostname) &&
        (reqHostHeader !== canonical.hostname.toLowerCase() || reqProto === "http")
      ) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.protocol = canonical.protocol;
        redirectUrl.hostname = canonical.hostname;
        redirectUrl.port = canonical.port;
        return NextResponse.redirect(redirectUrl, 308);
      }
    } catch {
      // Ignore malformed env URL
    }
  }

  const { url, publishableKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    // Local Demo Mode: allow all routes without Supabase session
    return applySeoHeaders(NextResponse.next({ request }), pathname);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh session if expired - required for Server Components
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return applySeoHeaders(NextResponse.redirect(loginUrl), pathname);
  }

  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isAuthPage && user) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = "/dashboard";
    dashUrl.search = "";
    return applySeoHeaders(NextResponse.redirect(dashUrl), pathname);
  }

  return applySeoHeaders(response, pathname);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
