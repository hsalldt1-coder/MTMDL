import type { SavedHistoryEntry, UnitProfile } from "../types/directive";
import { DEFAULT_UNIT_PROFILE } from "../data/sampleGuidance";

const PROFILE_STORAGE_KEY = "mtmdl_unit_profile_v1";
const HISTORY_STORAGE_KEY = "mtmdl_history_v1";

export function loadSavedUnitProfile(): UnitProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_UNIT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UnitProfile>;
    return {
      ...DEFAULT_UNIT_PROFILE,
      ...parsed,
    };
  } catch {
    return DEFAULT_UNIT_PROFILE;
  }
}

export function saveUnitProfile(profile: UnitProfile): void {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedHistory(): SavedHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: SavedHistoryEntry): SavedHistoryEntry[] {
  const existing = loadSavedHistory().filter((item) => item.id !== entry.id);
  const updated = [entry, ...existing].slice(0, 25);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function deleteHistoryEntry(id: string): SavedHistoryEntry[] {
  const updated = loadSavedHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllLocalStorageData(): void {
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
