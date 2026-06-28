import { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface LibraryEntry {
  owner: string;
  repo: string;
  path: string;
  name: string;
  extension: string;
}

export interface Setlist {
  id: string;
  name: string;
  entries: LibraryEntry[];
}

export function entryKey(e: { owner: string; repo: string; path: string }): string {
  return `${e.owner}/${e.repo}:${e.path}`;
}

interface LibraryContextValue {
  favorites: LibraryEntry[];
  recent: LibraryEntry[];
  setlists: Setlist[];
  isFavorite: (e: LibraryEntry) => boolean;
  toggleFavorite: (e: LibraryEntry) => void;
  addRecent: (e: LibraryEntry) => void;
  clearRecent: () => void;
  createSetlist: (name: string) => string;
  renameSetlist: (id: string, name: string) => void;
  deleteSetlist: (id: string) => void;
  addToSetlist: (id: string, e: LibraryEntry) => void;
  removeFromSetlist: (id: string, key: string) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const FAV_KEY = "tabviewer.favorites";
const RECENT_KEY = "tabviewer.recent";
const SETLIST_KEY = "tabviewer.setlists";
const MAX_RECENT = 30;

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<LibraryEntry[]>(() => load(FAV_KEY, []));
  const [recent, setRecent] = useState<LibraryEntry[]>(() => load(RECENT_KEY, []));
  const [setlists, setSetlists] = useState<Setlist[]>(() => load(SETLIST_KEY, []));

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent]);
  useEffect(() => {
    localStorage.setItem(SETLIST_KEY, JSON.stringify(setlists));
  }, [setlists]);

  const isFavorite = useCallback(
    (e: LibraryEntry) => favorites.some((f) => entryKey(f) === entryKey(e)),
    [favorites],
  );

  const toggleFavorite = useCallback((e: LibraryEntry) => {
    setFavorites((prev) => {
      const k = entryKey(e);
      if (prev.some((f) => entryKey(f) === k)) {
        return prev.filter((f) => entryKey(f) !== k);
      }
      return [e, ...prev];
    });
  }, []);

  const addRecent = useCallback((e: LibraryEntry) => {
    setRecent((prev) => {
      const k = entryKey(e);
      const filtered = prev.filter((r) => entryKey(r) !== k);
      return [e, ...filtered].slice(0, MAX_RECENT);
    });
  }, []);

  const clearRecent = useCallback(() => setRecent([]), []);

  const createSetlist = useCallback((name: string) => {
    const id = `sl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setSetlists((prev) => [...prev, { id, name, entries: [] }]);
    return id;
  }, []);

  const renameSetlist = useCallback((id: string, name: string) => {
    setSetlists((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }, []);

  const deleteSetlist = useCallback((id: string) => {
    setSetlists((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addToSetlist = useCallback((id: string, e: LibraryEntry) => {
    setSetlists((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (s.entries.some((x) => entryKey(x) === entryKey(e))) return s;
        return { ...s, entries: [...s.entries, e] };
      }),
    );
  }, []);

  const removeFromSetlist = useCallback((id: string, key: string) => {
    setSetlists((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, entries: s.entries.filter((x) => entryKey(x) !== key) }
          : s,
      ),
    );
  }, []);

  return (
    <LibraryContext.Provider
      value={{
        favorites,
        recent,
        setlists,
        isFavorite,
        toggleFavorite,
        addRecent,
        clearRecent,
        createSetlist,
        renameSetlist,
        deleteSetlist,
        addToSetlist,
        removeFromSetlist,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
}
