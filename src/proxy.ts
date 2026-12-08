import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const NOINDEX_PREFIXES = [
  "/portal",
  "/admin",
  "/status",
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/alumni-invite",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const shouldNoIndex = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (shouldNoIndex) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  const isProtected = pathname.startsWith("/portal") || pathname.startsWith("/admin");
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        if (shouldNoIndex) {
          response.headers.set("X-Robots-Tag", "noindex, nofollow");
        }
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isProtected || pathname === "/status")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("approval_status")
      .eq("id", user.id)
      .maybeSingle();

    const status = (profile as { approval_status?: string } | null)?.approval_status ?? "pending";

    if (isProtected && status !== "approved") {
      return NextResponse.redirect(new URL("/status", request.url));
    }

    if (pathname === "/status" && status === "approved") {
      return NextResponse.redirect(new URL("/portal", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|vtt)$).*)",
  ],
};
