// ============================================================
// NoteAI — localStorage Storage Layer
// ============================================================

import { NotebookPage } from "@/types/notebook";
import { createSeedPages } from "@/lib/storage/seedPages";
import type { NotebookStorage } from "@/lib/storage/storage";

const STORAGE_KEY = "noteai_pages";
const CURRENT_PAGE_KEY = "noteai_current_page";
const SEEDED_KEY = "noteai_seeded";
const EMPTY_PAGES: NotebookPage[] = [];
let cachedPages: NotebookPage[] | null = null;
let cachedPagesRaw: string | null = null;

export function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("noteai-storage", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("noteai-storage", callback);
    window.removeEventListener("storage", callback);
  };
}

function emitStorageChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("noteai-storage"));
}

export function savePages(pages: NotebookPage[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    const serialized = JSON.stringify(pages);
    localStorage.setItem(STORAGE_KEY, serialized);
    cachedPages = pages.slice();
    cachedPagesRaw = serialized;
    emitStorageChange();
    return true;
  } catch (error) {
    console.error("Failed to save pages:", error);
    return false;
  }
}

export function loadPages(): NotebookPage[] {
  if (typeof window === "undefined") return [];
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      if (!localStorage.getItem(SEEDED_KEY)) {
        const seeds = createSeedPages();
        const serialized = JSON.stringify(seeds);
        localStorage.setItem(STORAGE_KEY, serialized);
        localStorage.setItem(SEEDED_KEY, "1");
        cachedPages = seeds;
        cachedPagesRaw = serialized;
        emitStorageChange();
        return seeds;
      }
      cachedPages = EMPTY_PAGES;
      cachedPagesRaw = null;
      return cachedPages;
    }
    if (raw === cachedPagesRaw && cachedPages) return cachedPages;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedPages = EMPTY_PAGES;
      cachedPagesRaw = raw;
      return cachedPages;
    }
    cachedPages = parsed as NotebookPage[];
    cachedPagesRaw = raw;
    return cachedPages;
  } catch {
    cachedPages = EMPTY_PAGES;
    cachedPagesRaw = raw;
    return cachedPages;
  }
}

export function savePage(page: NotebookPage): boolean {
  const pages = loadPages().slice();
  const idx = pages.findIndex((p) => p.id === page.id);
  if (idx >= 0) {
    pages[idx] = { ...page, updatedAt: new Date().toISOString() };
  } else {
    pages.unshift(page);
  }
  return savePages(pages);
}

export function deletePage(pageId: string): void {
  const pages = loadPages().filter((p) => p.id !== pageId);
  savePages(pages);
}

export function duplicatePage(pageId: string): NotebookPage | null {
  const pages = loadPages().slice();
  const page = pages.find((p) => p.id === pageId);
  if (!page) return null;

  const newPage: NotebookPage = {
    ...page,
    id: crypto.randomUUID(),
    title: `${page.title} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  pages.unshift(newPage);
  savePages(pages);
  return newPage;
}

export function saveCurrentPageId(pageId: string | null): void {
  if (typeof window === "undefined") return;
  if (pageId) {
    localStorage.setItem(CURRENT_PAGE_KEY, pageId);
  } else {
    localStorage.removeItem(CURRENT_PAGE_KEY);
  }
  emitStorageChange();
}

export function loadCurrentPageId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CURRENT_PAGE_KEY);
}

export const localNotebookStorage: NotebookStorage = {
  loadPages,
  savePage,
  savePages,
  deletePage,
  duplicatePage,
  loadCurrentPageId,
  saveCurrentPageId,
  subscribe: subscribeStorage,
};
