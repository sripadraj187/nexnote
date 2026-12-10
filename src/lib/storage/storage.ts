// ============================================================
// NoteAI — Storage abstraction (localStorage MVP; Supabase later)
// ============================================================

import { NotebookPage } from "@/types/notebook";

export interface NotebookStorage {
  loadPages(): NotebookPage[];
  savePage(page: NotebookPage): void;
  savePages(pages: NotebookPage[]): void;
  deletePage(pageId: string): void;
  duplicatePage(pageId: string): NotebookPage | null;
  loadCurrentPageId(): string | null;
  saveCurrentPageId(pageId: string | null): void;
  subscribe(callback: () => void): () => void;
}
