import { readProject } from "@site-backbone/builder";
import type { Project } from "@site-backbone/builder";

const workspacePath = document.querySelector<HTMLMetaElement>('meta[name="backbone-workspace"]')?.content;
export const hosted = Boolean(workspacePath);

let connection: Promise<IDBDatabase> | undefined;
function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("site-backbone-builder", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("workspaces");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      open.result.onversionchange = () => { open.result.close(); connection = undefined; };
      resolve(open.result);
    };
  });
  return connection;
}

export async function loadProject(): Promise<{ project: Project; revision: number } | null> {
  if (workspacePath) {
    const response = await fetch(workspacePath, { cache: "no-store" });
    if (response.status === 204) return null;
    if (!response.ok) throw new Error("Der Redaktionsspeicher ist nicht erreichbar.");
    const saved = await response.json();
    return { project: readProject(saved.project), revision: saved.revision };
  }
  const db = await database();
  return new Promise<{ project: Project; revision: number } | null>((resolve, reject) => {
    const read = db.transaction("workspaces").objectStore("workspaces").get("studio");
    read.onerror = () => reject(read.error);
    read.onsuccess = () => {
      try {
        resolve(read.result ? { project: readProject(read.result.project), revision: read.result.revision } : null);
      } catch (error) {
        reject(error);
      }
    };
  });
}

export async function persistProject(project: Project, revision: number): Promise<number> {
  if (workspacePath) {
    const response = await fetch(workspacePath, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project, revision }),
    });
    if (!response.ok) throw new Error(response.status === 409
      ? "Ein anderer Tab hat gespeichert. Exportiere deine Änderungen als Sicherung und lade das Studio neu."
      : await response.text() || "Speichern auf dem Server fehlgeschlagen.");
    return (await response.json()).revision;
  }
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workspaces", "readwrite");
    const store = tx.objectStore("workspaces");
    const pending = store.get("studio");
    let conflict = false;
    pending.onsuccess = () => {
      if ((pending.result?.revision ?? 0) !== revision) {
        conflict = true;
        tx.abort();
      } else {
        store.put({ project, revision: revision + 1 }, "studio");
      }
    };
    tx.oncomplete = () => resolve(revision + 1);
    tx.onabort = () => reject(new Error(conflict
      ? "Ein anderer Tab hat gespeichert. Exportiere deine Änderungen als Sicherung und lade das Studio neu."
      : "Speichern im Browser fehlgeschlagen. Exportiere eine Sicherung, bevor du das Studio schließt."));
  });
}
