import { NextRequest, NextResponse } from "next/server";

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function unauthorizedResponse() {
  return new NextResponse("Authentifizierung erforderlich.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="BSS Adminbereich"',
    },
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isAdminPath(pathname)) {
    return NextResponse.next();
  }

  const adminUser = process.env.ADMIN_USER;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUser || !adminPassword) {
    return new NextResponse(
      "Admin-Zugang ist nicht vollständig konfiguriert. Bitte ADMIN_USER und ADMIN_PASSWORD in .env.local setzen.",
      { status: 500 }
    );
  }

  const authorizationHeader = request.headers.get("authorization");

  if (!authorizationHeader) {
    return unauthorizedResponse();
  }

  const [scheme, encodedCredentials] = authorizationHeader.split(" ");

  if (scheme !== "Basic" || !encodedCredentials) {
    return unauthorizedResponse();
  }

  let decodedCredentials = "";

  try {
    decodedCredentials = atob(encodedCredentials);
  } catch {
    return unauthorizedResponse();
  }

  const separatorIndex = decodedCredentials.indexOf(":");

  if (separatorIndex === -1) {
    return unauthorizedResponse();
  }

  const username = decodedCredentials.slice(0, separatorIndex);
  const password = decodedCredentials.slice(separatorIndex + 1);

  const isValidUser = username === adminUser;
  const isValidPassword = password === adminPassword;

  if (!isValidUser || !isValidPassword) {
    return unauthorizedResponse();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};