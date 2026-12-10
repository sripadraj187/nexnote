import type { NextRequest } from "next/server";
import { MAX_FONT_BYTES, validateFont } from "@/lib/handwriting/fonts";
import { handwritingLibrary } from "@/lib/handwriting/sqliteLibrary";
import { libraryError, libraryJson, localLibraryAvailable, localLibraryToken, newLibraryToken, PROFILE_ID, rejectsOrigin, withLibraryToken } from "@/lib/handwriting/libraryHttp";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  if (rejectsOrigin(request)) return libraryError("This handwriting library belongs to this site.", 403);
  if (!localLibraryAvailable()) return libraryJson({ available: false, profiles: [], futureFontId: null });
  const existing = localLibraryToken(request);
  const token = existing ?? newLibraryToken();
  try {
    const response = libraryJson({ available: true, ...handwritingLibrary().list(token) });
    return withLibraryToken(response, request, token);
  } catch {
    return libraryError("Could not open the handwriting database. Check the server data directory.", 503);
  }
}

async function readFont(request: NextRequest) {
  const stream = request.body?.getReader();
  if (!stream) return new ArrayBuffer(0);
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { value, done } = await stream.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_FONT_BYTES) {
        await stream.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    stream.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

export async function POST(request: NextRequest) {
  if (rejectsOrigin(request)) return libraryError("This handwriting library belongs to this site.", 403);
  if (!localLibraryAvailable()) return libraryError("Use a private handwriting account on this deployment.", 503);
  const token = localLibraryToken(request);
  if (!token) return libraryError("Open NexNote directly in your browser, allow site cookies, and reload before saving a font.", 409);
  const id = request.headers.get("x-nexscript-id") ?? "";
  let name: string;
  try { name = decodeURIComponent(request.headers.get("x-nexscript-name") ?? "").trim(); }
  catch { return libraryError("Enter a valid handwriting profile name.", 400); }
  if (!PROFILE_ID.test(id) || !name || name.length > 80) return libraryError("Enter a profile name up to 80 characters.", 400);
  if (request.headers.get("content-type") !== "application/octet-stream") return libraryError("Send an OTF or TTF font.", 415);
  if (Number(request.headers.get("content-length")) > MAX_FONT_BYTES) return libraryError("Choose a font under 5 MB.", 413);
  let profile;
  try {
    const bytes = await readFont(request);
    if (!bytes) return libraryError("Choose a font under 5 MB.", 413);
    profile = { id, name, bytes, ...await validateFont(bytes) };
  } catch (error) {
    return libraryError(error instanceof Error ? error.message : "The font could not be read.", 400);
  }
  try {
    const useForNext = request.headers.get("x-nexscript-use-next") === "1";
    return libraryJson({ profile: handwritingLibrary().save(token, profile, useForNext) }, 201);
  } catch {
    return libraryError("The database could not save this font. Check the data directory and try again.", 503);
  }
}

export async function PUT(request: NextRequest) {
  if (rejectsOrigin(request)) return libraryError("This handwriting library belongs to this site.", 403);
  if (!localLibraryAvailable()) return libraryError("Use a private handwriting account on this deployment.", 503);
  const token = localLibraryToken(request);
  if (!token) return libraryError("Open NexNote directly in your browser, allow site cookies, and reload before setting a font.", 409);
  const input = await request.json().catch(() => null);
  const id = input?.fontId;
  if (id !== null && (typeof id !== "string" || !PROFILE_ID.test(id))) return libraryError("Choose a valid handwriting profile.", 400);
  try {
    if (!handwritingLibrary().setFuture(token, id)) return libraryError("That handwriting profile was not found.", 404);
    return libraryJson({ futureFontId: id });
  } catch {
    return libraryError("Could not update your future handwriting choice. Try again.", 503);
  }
}
