import { useState, useEffect } from "react";

export interface HistoryEntry {
  id: string;               // crypto.randomUUID()
  content: string;
  contentType: string;
  topic: string;
  tone: string;
  createdAt: string;        // ISO string
}

const STORAGE_KEY = "scribe-history";
const MAX_ENTRIES = 20;

export function useContentHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to parse history", e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  }, [entries]);

  const addEntry = (entry: Omit<HistoryEntry, "id" | "createdAt">) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    
    setEntries((prev) => {
      const updated = [newEntry, ...prev];
      return updated.slice(0, MAX_ENTRIES);
    });
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearAll = () => {
    setEntries([]);
  };

  return {
    entries,
    addEntry,
    removeEntry,
    clearAll,
  };
}