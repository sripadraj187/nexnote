"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { deleteLocalProfile, listLocalProfiles } from "./localProfiles";
import { loadFontFace, profileFamily, validateFont, type FontProfile } from "./fonts";
import type { CloudFontProfile } from "./cloudProfiles";
import type { DatabaseFontProfile } from "./sqliteLibrary";
import { fetchDatabaseFont, fetchLibrary, persistDatabaseFont, removeDatabaseFont, setDatabaseFutureFont, type DatabaseLibrary } from "./databaseProfiles";
import { parseNewPageStyle, readNewPageStyle } from "./preferences";

export type PersonalProfile =
  | { source: "database"; profile: DatabaseFontProfile }
  | { source: "legacy"; profile: FontProfile }
  | { source: "cloud"; profile: CloudFontProfile };

export const cloudEnabled = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const message = (error: unknown) => error instanceof Error ? error.message : "Font storage is unavailable. Try reloading.";

export function usePersonalProfiles(previewId: string, showFutureFont: boolean) {
  const [legacy, setLegacy] = useState<FontProfile[]>([]);
  const [library, setLibrary] = useState<DatabaseLibrary>();
  const [libraryReady, setLibraryReady] = useState(false);
  const [cloud, setCloud] = useState<CloudFontProfile[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [cloudReady, setCloudReady] = useState(!cloudEnabled);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState<{ profile: PersonalProfile["profile"]; error?: string }>();
  const accountId = useRef<string | undefined>(undefined);
  const fontId = showFutureFont && library?.futureFontId ? library.futureFontId : previewId;
  const selectedDatabase = library?.profiles.find(({ id }) => id === fontId);
  const selectedLegacy = legacy.find(({ id }) => id === fontId);
  const selectedCloud = cloud.find(({ id }) => id === fontId);

  useEffect(() => {
    let active = true;
    async function initialize() {
      const [db, oldFonts] = await Promise.allSettled([fetchLibrary(), listLocalProfiles()]);
      if (!active) return;
      const previous = oldFonts.status === "fulfilled" ? oldFonts.value : [];
      setLegacy(previous);
      if (db.status === "rejected") {
        setError(message(db.reason));
        return;
      }
      setLibrary(db.value);
      if (!db.value.available || !previous.length) return;

      const oldDefault = parseNewPageStyle(readNewPageStyle());
      for (const font of previous) {
        if (!active) return;
        try {
          const existing = db.value.profiles.find(({ id }) => id === font.id);
          const activate = !existing && !db.value.futureFontId && oldDefault?.mode === "handwritten" && oldDefault.fontId === font.id;
          const saved = existing ?? await persistDatabaseFont(font, activate);
          if (!active) return;
          setLibrary((current) => current && {
            ...current,
            profiles: current.profiles.some(({ id }) => id === saved.id) ? current.profiles : [...current.profiles, saved],
            futureFontId: activate ? saved.id : current.futureFontId,
          });
          await deleteLocalProfile(font.id);
          if (active) setLegacy((current) => current.filter(({ id }) => id !== saved.id));
        } catch {
          if (active) setError("Some older fonts could not be moved to the database. Their browser copies are still available.");
        }
      }
    }
    void initialize().finally(() => { if (active) setLibraryReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!cloudEnabled) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void import("./cloudProfiles").then(({ handwritingCloud }) => {
      if (!active) return;
      const result = handwritingCloud().auth.onAuthStateChange((_event, session) => {
        if (accountId.current !== session?.user.id) {
          setCloud([]);
          setCloudReady(false);
        }
        accountId.current = session?.user.id;
        if (!session) setCloudReady(true);
        setUser(session?.user ?? null);
      });
      unsubscribe = () => result.data.subscription.unsubscribe();
    }).catch((failure) => {
      if (active) {
        setError(message(failure));
        setCloudReady(true);
      }
    });
    return () => { active = false; unsubscribe?.(); };
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    void import("./cloudProfiles").then(({ listCloudProfiles }) => listCloudProfiles()).then((entries) => {
      if (active && accountId.current === userId) setCloud(entries);
    }).catch((failure) => { if (active && accountId.current === userId) setError(message(failure)); })
      .finally(() => { if (active && accountId.current === userId) setCloudReady(true); });
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    const selected = selectedDatabase ?? selectedLegacy ?? selectedCloud;
    if (!selected) return;
    let active = true;
    let face: FontFace | undefined;
    async function load() {
      if (!selected) return;
      const bytes = selectedDatabase ? await fetchDatabaseFont(selected.id) : selectedLegacy ? selectedLegacy.bytes
        : await (await import("./cloudProfiles")).downloadCloudProfile(selectedCloud!);
      if (!active) return;
      if (selectedCloud && !selectedDatabase && !selectedLegacy) await validateFont(bytes);
      const candidate = await loadFontFace({ id: selected.id, bytes });
      if (!active) return;
      face = candidate;
      document.fonts.add(candidate);
      setLoaded({ profile: selected });
    }
    void load().catch((failure) => { if (active) setLoaded({ profile: selected, error: message(failure) }); });
    return () => {
      active = false;
      if (face) document.fonts.delete(face);
    };
  }, [selectedDatabase, selectedLegacy, selectedCloud]);

  const save = useCallback(async (profile: FontProfile, privately: boolean, useForNext = false) => {
    if (privately || (!library?.available && userId)) {
      if (!userId || accountId.current !== userId) throw new Error("Sign in to save to private font storage.");
      if (!cloudReady) throw new Error("Private fonts are still loading. Try again in a moment.");
      const entry = await (await import("./cloudProfiles")).saveCloudProfile(profile, userId);
      if (accountId.current === userId) setCloud((entries) => [...entries, entry]);
      return "cloud";
    }
    if (!libraryReady) throw new Error("The handwriting database is still loading. Try again in a moment.");
    if (!library?.available) throw new Error("Could not reach the handwriting database. Reload or use a configured private account.");
    const saved = await persistDatabaseFont(profile, useForNext);
    setLibrary((current) => current && {
      ...current,
      profiles: [...current.profiles.filter(({ id }) => id !== saved.id), saved],
      futureFontId: useForNext ? saved.id : current.futureFontId,
    });
    return "database";
  }, [userId, cloudReady, library?.available, libraryReady]);

  const useForFuture = useCallback(async (id: string | null) => {
    await setDatabaseFutureFont(id);
    setLibrary((current) => current ? { ...current, futureFontId: id } : current);
  }, []);

  const remove = useCallback(async (entry: PersonalProfile) => {
    const { id } = entry.profile;
    if (entry.source === "cloud") {
      await (await import("./cloudProfiles")).deleteCloudProfile(entry.profile);
      setCloud((entries) => entries.filter((profile) => profile.id !== id));
    } else if (entry.source === "database") {
      await removeDatabaseFont(id);
      setLibrary((current) => current && {
        ...current,
        profiles: current.profiles.filter((profile) => profile.id !== id),
        futureFontId: current.futureFontId === id ? null : current.futureFontId,
      });
    } else {
      await deleteLocalProfile(id);
      setLegacy((entries) => entries.filter((profile) => profile.id !== id));
    }
  }, []);

  const selected = selectedDatabase ?? selectedLegacy ?? selectedCloud;
  const isPersonal = /^[0-9a-f-]{36}$/i.test(fontId);
  const activeFont = selected && loaded?.profile === selected ? loaded : undefined;
  const profiles: PersonalProfile[] = [
    ...(library?.profiles ?? []).map((profile) => ({ source: "database" as const, profile })),
    ...legacy.filter((profile) => !library?.profiles.some(({ id }) => id === profile.id))
      .map((profile) => ({ source: "legacy" as const, profile })),
    ...cloud.map((profile) => ({ source: "cloud" as const, profile })),
  ];
  const futureFontId = library?.futureFontId ?? null;
  return {
    profiles, user, save, remove, useForFuture, libraryReady, futureFontId,
    libraryAvailable: Boolean(library?.available),
    error,
    family: activeFont && !activeFont.error ? profileFamily(fontId) : undefined,
    fontError: activeFont?.error || (isPersonal && !selected && libraryReady && cloudReady
      ? "The selected handwriting font is unavailable. Open Handwriting to choose a saved profile." : undefined),
    fontLoading: Boolean(selected ? !activeFont : isPersonal && (!libraryReady || !cloudReady)),
  };
}
