import type { SearchResult } from './types';

const CACHE_VERSION = 2;
const CACHE_VERSION_KEY = 'cache_version';

function ensureCacheVersion(): void {
  try {
    const v = localStorage.getItem(CACHE_VERSION_KEY);
    if (v !== String(CACHE_VERSION)) {
      if (v !== null) {
        localStorage.clear();
      }
      localStorage.setItem(CACHE_VERSION_KEY, String(CACHE_VERSION));
    }
  } catch {}
}

export interface SearchHistoryEntry {
  id: string;
  classNum: number;
  searchType: string;
  year: string;
  startRoll: string;
  endRoll: string;
  query: string;
  faculty?: string;
  resultType?: string;
  timestamp: number;
  date: string;
  totalResults: number;
}

const CACHE_PREFIX = 'result_cache_';
const QUERY_CACHE_PREFIX = 'query_cache_';
const HISTORY_KEY = 'search_history_v2';

function getClassCacheKey(classNum: number, year?: string): string {
  return year ? `${CACHE_PREFIX}${classNum}_${year}` : `${CACHE_PREFIX}${classNum}`;
}

function getQueryCacheKey(classNum: number): string {
  return `${QUERY_CACHE_PREFIX}${classNum}`;
}

function makeQueryKey(searchType: string, query: string, year: string, faculty?: string, resultType?: string): string {
  return `${searchType}:${query.toLowerCase().trim()}:${year}:${faculty || ''}:${resultType || ''}`;
}

export function getCachedResult(classNum: number, rollNo: string, year?: string): SearchResult | null {
  try {
    ensureCacheVersion();
    const data = localStorage.getItem(getClassCacheKey(classNum, year));
    if (!data) return null;
    const cache = JSON.parse(data);
    return cache[String(rollNo)] || null;
  } catch { return null; }
}

export function getCachedResultsByRange(classNum: number, startRoll: string, endRoll: string, year?: string): SearchResult[] {
  try {
    ensureCacheVersion();
    const data = localStorage.getItem(getClassCacheKey(classNum, year));
    if (!data) return [];
    const cache = JSON.parse(data);
    const start = parseInt(startRoll);
    const end = parseInt(endRoll);
    const results: SearchResult[] = [];
    for (let roll = start; roll <= end; roll++) {
      const r = cache[String(roll)];
      if (r) results.push(r);
    }
    return results;
  } catch { return []; }
}

export function getCachedResultsByQuery(classNum: number, searchType: string, query: string, year: string, faculty?: string, resultType?: string): SearchResult[] | null {
  try {
    ensureCacheVersion();
    const qKey = makeQueryKey(searchType, query, year, faculty, resultType);
    const data = localStorage.getItem(getQueryCacheKey(classNum));
    if (!data) return null;
    const qCache = JSON.parse(data);
    const rollNos: string[] | undefined = qCache[qKey];
    if (!rollNos || rollNos.length === 0) return null;

    const rData = localStorage.getItem(getClassCacheKey(classNum, year));
    if (!rData) return null;
    const rCache = JSON.parse(rData);

    const results: SearchResult[] = [];
    for (const roll of rollNos) {
      const r = rCache[roll];
      if (r) results.push(r);
    }
    return results.length > 0 ? results : null;
  } catch { return null; }
}

export function saveQueryCache(classNum: number, searchType: string, query: string, year: string, rollNos: string[], faculty?: string, resultType?: string): void {
  try {
    const qKey = makeQueryKey(searchType, query, year, faculty, resultType);
    const key = getQueryCacheKey(classNum);
    const existing = localStorage.getItem(key);
    const qCache = existing ? JSON.parse(existing) : {};
    qCache[qKey] = [...new Set(rollNos)];
    localStorage.setItem(key, JSON.stringify(qCache));
  } catch {}
}

export function saveResultsToCache(classNum: number, results: SearchResult[], year?: string): number {
  try {
    const key = getClassCacheKey(classNum, year);
    const existing = localStorage.getItem(key);
    const cache = existing ? JSON.parse(existing) : {};
    let added = 0;
    for (const r of results) {
      const rollNo = String(r.rollNo || '');
      if (rollNo && !cache[rollNo]) {
        cache[rollNo] = r;
        added++;
      }
    }
    if (added > 0) {
      localStorage.setItem(key, JSON.stringify(cache));
    }
    return added;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded, cache not saved');
    }
    return 0;
  }
}

export function makeSearchId(classNum: number, searchType: string, startRoll: string, endRoll: string, query: string, year: string, faculty?: string, resultType?: string): string {
  return `${classNum}_${searchType}_${startRoll}_${endRoll}_${query}_${year}_${faculty || ''}_${resultType || ''}`;
}

export function saveSearchHistory(classNum: number, searchType: string, year: string, startRoll: string, endRoll: string, query: string, totalResults: number, faculty?: string, resultType?: string): void {
  try {
    const id = makeSearchId(classNum, searchType, startRoll, endRoll, query, year, faculty, resultType);
    const history = getSearchHistory();
    if (history.some(e => e.id === id)) return;
    const entry: SearchHistoryEntry = {
      id, classNum, searchType, year, startRoll, endRoll, query,
      faculty, resultType, totalResults,
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('en-PK'),
    };
    history.unshift(entry);
    if (history.length > 200) history.length = 200;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {}
}

export function getSearchHistory(): SearchHistoryEntry[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

const ALL_CACHE_YEARS = (() => {
  const cur = new Date().getFullYear();
  const years: number[] = [];
  for (let y = 2011; y <= cur; y++) years.push(y);
  return years;
})();

function getYearCacheKeys(classNum: number): string[] {
  const keys: string[] = [getClassCacheKey(classNum)];
  for (const y of ALL_CACHE_YEARS) {
    keys.push(getClassCacheKey(classNum, String(y)));
  }
  return keys;
}

export function getCacheStats(classNum: number): { total: number; sizeBytes: number; queries: number } {
  try {
    const keys = getYearCacheKeys(classNum);
    let total = 0, sizeBytes = 0;
    for (const k of keys) {
      const d = localStorage.getItem(k);
      if (d) {
        sizeBytes += new Blob([d]).size;
        total += Object.keys(JSON.parse(d)).length;
      }
    }
    const qData = localStorage.getItem(getQueryCacheKey(classNum));
    const qCache = qData ? JSON.parse(qData) : {};
    return { total, sizeBytes, queries: Object.keys(qCache).length };
  } catch { return { total: 0, sizeBytes: 0, queries: 0 }; }
}

export function getAllCacheStats(): Record<number, { total: number; sizeBytes: number; queries: number }> {
  const stats: Record<number, { total: number; sizeBytes: number; queries: number }> = {};
  for (const c of [9, 10, 11, 12]) {
    stats[c] = getCacheStats(c);
  }
  return stats;
}

export function clearCache(classNum?: number, year?: string): void {
  const classes = classNum ? [classNum] : [9, 10, 11, 12];
  for (const c of classes) {
    if (year) {
      localStorage.removeItem(getClassCacheKey(c, year));
    } else {
      for (const k of getYearCacheKeys(c)) {
        localStorage.removeItem(k);
      }
    }
    localStorage.removeItem(getQueryCacheKey(c));
  }
}

export function clearAllData(): void {
  for (const c of [9, 10, 11, 12]) {
    for (const k of getYearCacheKeys(c)) {
      localStorage.removeItem(k);
    }
    localStorage.removeItem(getQueryCacheKey(c));
  }
  localStorage.removeItem(HISTORY_KEY);
}
