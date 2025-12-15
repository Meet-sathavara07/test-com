import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const cookieStore = await cookies(); 
  const token = cookieStore.get("auth_token")?.value || "";
  const { pathname } = request.nextUrl;
  const publicRoutes = ["/login"];
  if (publicRoutes.includes(pathname) && token) {
    return NextResponse.redirect(new URL("/feeds", request.url))
  }

  if (!publicRoutes.includes(pathname) && !token) {
    return NextResponse.redirect(new URL('/', request.url))
  }

}

// '/profile/:path*
export const config = {
  matcher: ['/profile/:path*','/update-profile','/feeds',"/login" ],
}



