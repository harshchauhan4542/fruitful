"use client";
/**
 * Tiny localStorage-backed stores. Nothing leaves the browser: no accounts, no tracking.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { RegionCode } from "./types";

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw != null) value = JSON.parse(raw) as T;
  } catch {
    value = fallback;
  }
  cache.set(key, value);
  return value;
}

function write<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep the in-memory value */
  }
  listeners.get(key)?.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || !listeners.has(e.key)) return;
    cache.delete(e.key);
    listeners.get(e.key)?.forEach((l) => l());
  });
}

export function useStored<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (l: Listener) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key)!.add(l);
      return () => listeners.get(key)!.delete(l);
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback);
      write(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
    },
    // fallback is a literal at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set];
}

export interface Prefs {
  region: RegionCode;
  units: "metric" | "imperial";
  chosen: boolean;
}

const DEFAULT_PREFS: Prefs = { region: "IN", units: "metric", chosen: false };
const EMPTY: string[] = [];
const EMPTY_LIST: ShoppingItem[] = [];
const EMPTY_PRICES: Record<string, number> = {};

export function usePrefs() {
  return useStored<Prefs>("fa:prefs", DEFAULT_PREFS);
}

export function useFavourites() {
  const [favs, setFavs] = useStored<string[]>("fa:favourites", EMPTY);
  const toggle = useCallback(
    (slug: string) => setFavs((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [slug, ...p])),
    [setFavs],
  );
  return { favs, toggle, setFavs };
}

export function useRecent() {
  const [recent, setRecent] = useStored<string[]>("fa:recent", EMPTY);
  const push = useCallback(
    (slug: string) => setRecent((p) => [slug, ...p.filter((s) => s !== slug)].slice(0, 12)),
    [setRecent],
  );
  return { recent, push, clear: () => setRecent([]) };
}

export interface ShoppingItem {
  id: string;
  slug?: string;
  text: string;
  done: boolean;
}

export function useShoppingList() {
  const [items, setItems] = useStored<ShoppingItem[]>("fa:list", EMPTY_LIST);
  const add = useCallback(
    (text: string, slug?: string) =>
      setItems((p) => (slug && p.some((i) => i.slug === slug && !i.done) ? p : [...p, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, slug, text, done: false }])),
    [setItems],
  );
  const toggle = useCallback((id: string) => setItems((p) => p.map((i) => (i.id === id ? { ...i, done: !i.done } : i))), [setItems]);
  const remove = useCallback((id: string) => setItems((p) => p.filter((i) => i.id !== id)), [setItems]);
  const clearDone = useCallback(() => setItems((p) => p.filter((i) => !i.done)), [setItems]);
  return { items, add, toggle, remove, clearDone, setItems };
}

/** User-entered local prices, per kg, keyed by `${currency}:${foodId}`. We never invent prices. */
export function usePrices() {
  return useStored<Record<string, number>>("fa:prices", EMPTY_PRICES);
}
