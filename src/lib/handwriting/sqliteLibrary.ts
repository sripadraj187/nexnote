import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { FontProfile } from "./fonts";

export type DatabaseFontProfile = Omit<FontProfile, "bytes">;
type Row = DatabaseFontProfile & { bytes: Uint8Array };

export function openHandwritingLibrary(filename: string) {
  if (filename !== ":memory:") mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS handwriting_profiles (
      owner TEXT NOT NULL,
      id TEXT NOT NULL,
      name TEXT NOT NULL,
      characters TEXT NOT NULL,
      format TEXT NOT NULL CHECK (format IN ('ttf', 'otf')),
      bytes BLOB NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (owner, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS handwriting_preferences (
      owner TEXT PRIMARY KEY,
      font_id TEXT NOT NULL,
      FOREIGN KEY (owner, font_id) REFERENCES handwriting_profiles(owner, id) ON DELETE CASCADE
    ) STRICT;
  `);

  const list = db.prepare("SELECT id, name, characters, format FROM handwriting_profiles WHERE owner = ? ORDER BY created_at, rowid");
  const metadata = db.prepare("SELECT id, name, characters, format FROM handwriting_profiles WHERE owner = ? AND id = ?");
  const get = db.prepare("SELECT id, name, characters, format, bytes FROM handwriting_profiles WHERE owner = ? AND id = ?");
  const insert = db.prepare(`
    INSERT INTO handwriting_profiles (owner, id, name, characters, format, bytes)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (owner, id) DO NOTHING
  `);
  const getDefault = db.prepare("SELECT font_id AS id FROM handwriting_preferences WHERE owner = ?");
  const setDefault = db.prepare(`
    INSERT INTO handwriting_preferences(owner, font_id)
    SELECT owner, id FROM handwriting_profiles WHERE owner = ? AND id = ?
    ON CONFLICT(owner) DO UPDATE SET font_id = excluded.font_id
  `);
  const clearDefault = db.prepare("DELETE FROM handwriting_preferences WHERE owner = ?");
  const remove = db.prepare("DELETE FROM handwriting_profiles WHERE owner = ? AND id = ?");

  const ownerKey = (token: string) => createHash("sha256").update(token).digest("hex");

  return {
    list(token: string) {
      const owner = ownerKey(token);
      return {
        profiles: (list.all(owner) as DatabaseFontProfile[]).map((profile) => ({ ...profile })),
        futureFontId: (getDefault.get(owner)?.id as string | undefined) ?? null,
      };
    },
    get: (token: string, id: string) => get.get(ownerKey(token), id) as Row | undefined,
    save(token: string, profile: FontProfile, useForNext: boolean) {
      const owner = ownerKey(token);
      db.exec("BEGIN IMMEDIATE");
      try {
        insert.run(owner, profile.id, profile.name, profile.characters, profile.format, new Uint8Array(profile.bytes));
        if (useForNext) setDefault.run(owner, profile.id);
        const saved = metadata.get(owner, profile.id) as DatabaseFontProfile;
        db.exec("COMMIT");
        return { id: saved.id, name: saved.name, characters: saved.characters, format: saved.format };
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    setFuture(token: string, id: string | null) {
      const owner = ownerKey(token);
      if (!id) {
        clearDefault.run(owner);
        return true;
      }
      return setDefault.run(owner, id).changes > 0;
    },
    remove: (token: string, id: string) => remove.run(ownerKey(token), id).changes > 0,
    close: () => db.close(),
  };
}

const runtime = globalThis as typeof globalThis & { nexnoteHandwritingDb?: ReturnType<typeof openHandwritingLibrary> };

export function handwritingLibrary() {
  // A runtime database belongs on the local disk, outside the build artifacts.
  const location = resolve(/* turbopackIgnore: true */ process.env.NEXNOTE_HANDWRITING_DB_PATH || ".nexnote-data/handwriting.sqlite");
  runtime.nexnoteHandwritingDb ??= openHandwritingLibrary(location);
  return runtime.nexnoteHandwritingDb;
}
