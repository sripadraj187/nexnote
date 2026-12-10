import type { NextRequest } from "next/server";
import { handwritingLibrary } from "@/lib/handwriting/sqliteLibrary";
import { libraryError, libraryJson, localLibraryAvailable, localLibraryToken, PROFILE_ID, rejectsOrigin } from "@/lib/handwriting/libraryHttp";

export const runtime = "nodejs";

async function accessProfile(request: NextRequest, context: RouteContext<"/api/handwriting/profiles/[id]">) {
  if (rejectsOrigin(request)) return libraryError("This handwriting library belongs to this site.", 403);
  if (!localLibraryAvailable()) return libraryError("Local handwriting storage is unavailable.", 503);
  const { id } = await context.params;
  const token = localLibraryToken(request);
  if (!token || !PROFILE_ID.test(id)) return libraryError("This handwriting profile was not found.", 404);
  return { id, token };
}

export async function GET(request: NextRequest, context: RouteContext<"/api/handwriting/profiles/[id]">) {
  const access = await accessProfile(request, context);
  if (access instanceof Response) return access;
  try {
    const profile = handwritingLibrary().get(access.token, access.id);
    if (!profile) return libraryError("This handwriting profile was not found.", 404);
    return new Response(Uint8Array.from(profile.bytes), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": profile.format === "otf" ? "font/otf" : "font/ttf",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return libraryError("Could not load the handwriting font. Try again.", 503);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext<"/api/handwriting/profiles/[id]">) {
  const access = await accessProfile(request, context);
  if (access instanceof Response) return access;
  try {
    handwritingLibrary().remove(access.token, access.id);
    return libraryJson({ deleted: true });
  } catch {
    return libraryError("Could not remove this handwriting profile. Try again.", 503);
  }
}
