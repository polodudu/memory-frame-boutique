import { useEffect, useState, useSyncExternalStore } from "react";
import type { PhotoOrientation } from "@/lib/photo-orientation";

/**
 * One cart line = one independent personalised frame (no quantity, ever).
 * Prices here are display snapshots only; checkout re-quotes every line server-side
 * from the product source (see quoteCart / getCheckoutPrice).
 */
export type CartLine = {
  lineId: string;
  modelId: string;
  modelName: string;
  /** CMS frame size; null on lines created before sizes existed (must be re-chosen). */
  sizeId?: string | null;
  sizeLabel?: string | null;
  priceCentsSnapshot: number;
  currency: string;
  /** Key of the photo blob in browser storage; null = demo photo / to personalise later. */
  photoId: string | null;
  photoName: string | null;
  orientation: PhotoOrientation;
  createdAt: string;
  updatedAt: string;
};

const KEY = "mf-cart-v1";
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;
const EMPTY: CartLine[] = [];

function read(): CartLine[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[]; } catch { cache = []; }
  return cache;
}
function write(lines: CartLine[]) {
  cache = lines;
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach(l => l());
}
if (typeof window !== "undefined") window.addEventListener("storage", e => { if (e.key === KEY) { cache = null; listeners.forEach(l => l()); } });

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export const getCartLine = (lineId: string) => read().find(l => l.lineId === lineId);

export function saveCartLine(input: Omit<CartLine, "lineId" | "createdAt" | "updatedAt">, lineId?: string): CartLine {
  const now = new Date().toISOString();
  const lines = read();
  const existing = lineId ? lines.find(l => l.lineId === lineId) : undefined;
  if (existing) {
    if (existing.photoId && existing.photoId !== input.photoId) void deletePhoto(existing.photoId);
    const updated = { ...existing, ...input, updatedAt: now };
    write(lines.map(l => l.lineId === lineId ? updated : l));
    return updated;
  }
  const line: CartLine = { ...input, lineId: crypto.randomUUID(), createdAt: now, updatedAt: now };
  write([...lines, line]);
  return line;
}

export function removeCartLine(lineId: string) {
  const line = read().find(l => l.lineId === lineId);
  if (line?.photoId) void deletePhoto(line.photoId);
  write(read().filter(l => l.lineId !== lineId));
}

/* Photo blobs live in IndexedDB so they survive reloads (too large for localStorage). */
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("mf-cart-photos", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("photos");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = run(d.transaction("photos", mode).objectStore("photos"));
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}
export async function storePhoto(blob: Blob) { const id = crypto.randomUUID(); await tx("readwrite", s => s.put(blob, id)); return id; }
export const loadPhoto = (id: string) => tx<Blob | undefined>("readonly", s => s.get(id));
export const deletePhoto = (id: string) => tx("readwrite", s => s.delete(id)).catch(() => undefined);

/** Object URL for a stored photo, revoked on change/unmount. */
export function usePhotoUrl(photoId: string | null) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!photoId) { setUrl(undefined); return; }
    let objectUrl: string | undefined; let alive = true;
    loadPhoto(photoId).then(blob => { if (alive && blob) { objectUrl = URL.createObjectURL(blob); setUrl(objectUrl); } }).catch(() => undefined);
    return () => { alive = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [photoId]);
  return url;
}
