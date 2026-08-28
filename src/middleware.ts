import { NextResponse, type NextRequest } from "next/server";

/**
 * Puts the whole site behind one shared password while it's a preview.
 *
 * HTTP Basic auth on purpose: the browser's own prompt means no login page, no
 * session store and no cookie to get wrong, and it covers every route at once —
 * pages, the API and /admin, which has no auth of its own. Otis opens the link,
 * types the password once, and his browser remembers it.
 *
 * Set SITE_PASSWORD to turn it on. Unset — the local default — the site is
 * open, so `npm run dev` still needs no configuration.
 *
 * This is a preview gate, not a security boundary: one password, shared by
 * everyone, sent on every request. It keeps strangers and search engines out
 * of a site full of placeholder pricing. It is not what should guard real
 * customer records later.
 */
export function middleware(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();

  const header = request.headers.get("authorization");

  if (header?.startsWith("Basic ")) {
    let decoded = "";
    try {
      decoded = atob(header.slice(6));
    } catch {
      // Malformed base64 — treat it as a failed attempt, not a crash.
    }
    // Any username is accepted; the password is the whole secret. One less
    // thing to tell people over the phone.
    const supplied = decoded.slice(decoded.indexOf(":") + 1);
    if (decoded.includes(":") && constantTimeEqual(supplied, password)) {
      return NextResponse.next();
    }
  }

  return new NextResponse("This site is a private preview.", {
    status: 401,
    headers: {
      // ASCII only: header values are ByteStrings, and a stray em dash here
      // throws inside the runtime and turns the 401 into a 500 — which shows
      // an error page instead of the browser's password prompt.
      "WWW-Authenticate": 'Basic realm="Next Level Auto preview", charset="UTF-8"',
      // Nothing behind the gate should be cached by a proxy on the way.
      "Cache-Control": "no-store",
    },
  });
}

/** Compares without leaking the answer through how long it took. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = {
  // Everything except Next's own immutable build output, which carries no
  // content worth gating and is requested before the browser has credentials.
  matcher: ["/((?!_next/static|_next/image).*)"],
};
