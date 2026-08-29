import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: "/login" },
  }
);

// Protect everything under /dashboard, /assets, /scenarios, /mitre, /simulator,
// /impact, /controls, /reports. Auth pages and public API routes stay open.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/assets/:path*",
    "/scenarios/:path*",
    "/mitre/:path*",
    "/simulator/:path*",
    "/impact/:path*",
    "/controls/:path*",
    "/reports/:path*",
  ],
};
