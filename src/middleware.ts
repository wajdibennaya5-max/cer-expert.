import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "cc_session";

/**
 * Premier rempart devant /admin : sans jeton valide, aucune page
 * d'administration n'est meme rendue. Chaque route API verifie de nouveau
 * la session de son cote (defense en profondeur).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(COOKIE)?.value;
  const cle = process.env.AUTH_SECRET;

  if (token && cle && cle.length >= 32) {
    try {
      await jwtVerify(token, new TextEncoder().encode(cle));
      return NextResponse.next();
    } catch {
      // Jeton expire ou falsifie : on retombe sur la redirection ci-dessous.
    }
  }

  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = pathname === "/admin" ? "" : `?suite=${encodeURIComponent(pathname)}`;
  const reponse = NextResponse.redirect(url);
  if (token) reponse.cookies.delete(COOKIE);
  return reponse;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
