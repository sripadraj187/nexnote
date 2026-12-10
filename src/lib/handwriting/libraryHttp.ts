import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const OWNER_COOKIE = "nexnote-handwriting-owner";
const privateHeaders = { "Cache-Control": "private, no-store" };

export function libraryJson(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: privateHeaders });
}

export function libraryError(error: string, status: number) {
  return libraryJson({ error }, status);
}

export function localLibraryAvailable() {
  return process.env.VERCEL !== "1";
}

export function localLibraryToken(request: NextRequest) {
  const token = request.cookies.get(OWNER_COOKIE)?.value;
  return token && /^[0-9a-f]{64}$/.test(token) ? token : null;
}

export function newLibraryToken() {
  return randomBytes(32).toString("hex");
}

export function withLibraryToken(response: NextResponse, request: NextRequest, token: string) {
  response.cookies.set(OWNER_COOKIE, token, {
    httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "strict",
    path: "/api/handwriting", maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export function rejectsOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return request.headers.get("sec-fetch-site") === "cross-site" || Boolean(origin && origin !== request.nextUrl.origin);
}

export const PROFILE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
