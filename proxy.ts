import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed `middleware` to `proxy`.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static files, image optimization and public images.
    "/((?!_next/static|_next/image|favicon.ico|covers/|categories/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
