import type { FontProfile } from "./fonts";
import type { DatabaseFontProfile } from "./sqliteLibrary";

const URL = "/api/handwriting/profiles";

export interface DatabaseLibrary {
  available: boolean;
  profiles: DatabaseFontProfile[];
  futureFontId: string | null;
}

async function expect(response: Response) {
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "The handwriting database is unavailable. Try reloading.");
  }
  return response;
}

let loadingLibrary: Promise<DatabaseLibrary> | undefined;

export function fetchLibrary() {
  loadingLibrary ??= fetch(URL, { cache: "no-store" })
    .then(expect).then((response) => response.json() as Promise<DatabaseLibrary>)
    .finally(() => { loadingLibrary = undefined; });
  return loadingLibrary;
}

export async function persistDatabaseFont(profile: FontProfile, useForNext: boolean) {
  const response = await expect(await fetch(URL, {
    method: "POST",
    headers: {
      "content-type": "application/octet-stream",
      "x-nexscript-id": profile.id,
      "x-nexscript-name": encodeURIComponent(profile.name),
      "x-nexscript-use-next": useForNext ? "1" : "0",
    },
    body: profile.bytes,
  }));
  const { profile: saved } = await response.json() as { profile: DatabaseFontProfile };
  return saved;
}

export async function setDatabaseFutureFont(fontId: string | null) {
  await expect(await fetch(URL, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fontId }),
  }));
}

export async function fetchDatabaseFont(id: string) {
  const response = await expect(await fetch(`${URL}/${encodeURIComponent(id)}`, { cache: "no-store" }));
  return response.arrayBuffer();
}

export async function removeDatabaseFont(id: string) {
  await expect(await fetch(`${URL}/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
