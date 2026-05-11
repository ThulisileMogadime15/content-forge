import { useState, useEffect } from "react";

export interface HistoryEntry {
  id: string;
  content: string;
  contentType: string;
  topic: string;
  tone: string;
  outputType: "text" | "image" | "code";
  imageData?: string;
  language?: string;
  createdAt: string;
}

const STORAGE_KEY = "quill-history";
const MAX_ENTRIES = 20;

export function useContentHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries]);

  const addEntry = (entry: Omit<HistoryEntry, "id" | "createdAt">) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [newEntry, ...prev].slice(0, MAX_ENTRIES));
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const clearAll = () => setEntries([]);

  return { entries, addEntry, removeEntry, clearAll };
}
