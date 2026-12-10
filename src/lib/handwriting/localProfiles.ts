import type { FontProfile } from "./fonts";

function openProfiles() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("Local font storage is unavailable in this browser."));
    const request = indexedDB.open("nexnote-handwriting", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("profiles", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Could not open browser font storage. Check your browser storage settings."));
  });
}

async function run<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openProfiles();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction("profiles", mode);
      const request = operation(transaction.objectStore("profiles"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(new Error("Could not update browser font storage. Check available space and try again."));
    });
  } finally {
    database.close();
  }
}

export const listLocalProfiles = () => run<FontProfile[]>("readonly", (store) => store.getAll());
export const saveLocalProfile = (profile: FontProfile) => run("readwrite", (store) => store.add(profile));
export const deleteLocalProfile = (id: string) => run("readwrite", (store) => store.delete(id));
