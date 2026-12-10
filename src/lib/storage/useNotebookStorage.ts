"use client";

import { useSyncExternalStore } from "react";
import {
  loadPages,
  loadCurrentPageId,
  subscribeStorage,
} from "@/lib/storage/localStorage";
import type { NotebookPage } from "@/types/notebook";

const EMPTY_PAGES: NotebookPage[] = [];

export function useStoredPages() {
  return useSyncExternalStore(subscribeStorage, loadPages, () => EMPTY_PAGES);
}

export function useStoredCurrentPageId() {
  return useSyncExternalStore(subscribeStorage, loadCurrentPageId, () => null);
}
