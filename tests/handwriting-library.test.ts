import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openHandwritingLibrary } from "../src/lib/handwriting/sqliteLibrary";
import type { FontProfile } from "../src/lib/handwriting/fonts";

const profile: FontProfile = {
  id: "5e6ceeaf-b136-47fd-9173-a0a9a1bf36bb",
  name: "My notes",
  characters: "Aa",
  format: "otf",
  bytes: Uint8Array.from([79, 84, 84, 79]).buffer,
};

test("profiles persist across reopening, activate only when requested, and remain private", () => {
  const directory = mkdtempSync(join(tmpdir(), "nexnote-sqlite-test-"));
  const filename = join(directory, "handwriting.sqlite");
  let library = openHandwritingLibrary(filename);
  try {
    library.save("owner", profile, false);
    assert.equal(library.list("owner").futureFontId, null);
    assert.equal(library.setFuture("different owner", profile.id), false);
    assert.equal(library.get("different owner", profile.id), undefined);
    assert.equal(library.remove("different owner", profile.id), false);
    assert.deepEqual(library.list("different owner"), { profiles: [], futureFontId: null });

    library.save("owner", { ...profile, name: "Retry should preserve the original" }, true);
    library.close();
    library = openHandwritingLibrary(filename);
    assert.deepEqual(library.list("owner"), {
      profiles: [{ id: profile.id, name: profile.name, characters: profile.characters, format: profile.format }],
      futureFontId: profile.id,
    });
    assert.deepEqual(library.get("owner", profile.id)?.bytes, new Uint8Array(profile.bytes));
    assert.ok(library.setFuture("owner", null));
    assert.equal(library.list("owner").futureFontId, null);
    assert.ok(library.setFuture("owner", profile.id));
    assert.ok(library.remove("owner", profile.id));
    assert.equal(library.list("owner").futureFontId, null);
  } finally {
    library.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
