import type { SearchResult } from './types';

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

function getClassCacheKey(classNum: number): string {
  return `${CACHE_PREFIX}${classNum}`;
}

function getQueryCacheKey(classNum: number): string {
  return `${QUERY_CACHE_PREFIX}${classNum}`;
}

function makeQueryKey(searchType: string, query: string, year: string, faculty?: string, resultType?: string): string {
  return `${searchType}:${query.toLowerCase().trim()}:${year}:${faculty || ''}:${resultType || ''}`;
}

export function getCachedResult(classNum: number, rollNo: string): SearchResult | null {
  try {
    const data = localStorage.getItem(getClassCacheKey(classNum));
    if (!data) return null;
    const cache = JSON.parse(data);
    return cache[String(rollNo)] || null;
  } catch { return null; }
}

export function getCachedResultsByRange(classNum: number, startRoll: string, endRoll: string): SearchResult[] {
  try {
    const data = localStorage.getItem(getClassCacheKey(classNum));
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
    const qKey = makeQueryKey(searchType, query, year, faculty, resultType);
    const data = localStorage.getItem(getQueryCacheKey(classNum));
    if (!data) return null;
    const qCache = JSON.parse(data);
    const rollNos: string[] | undefined = qCache[qKey];
    if (!rollNos || rollNos.length === 0) return null;

    const rData = localStorage.getItem(getClassCacheKey(classNum));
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

export function saveResultsToCache(classNum: number, results: SearchResult[]): number {
  try {
    const key = getClassCacheKey(classNum);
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

export function getCacheStats(classNum: number): { total: number; sizeBytes: number; queries: number } {
  try {
    const rData = localStorage.getItem(getClassCacheKey(classNum));
    const qData = localStorage.getItem(getQueryCacheKey(classNum));
    const rCache = rData ? JSON.parse(rData) : {};
    const qCache = qData ? JSON.parse(qData) : {};
    return {
      total: Object.keys(rCache).length,
      sizeBytes: (rData ? new Blob([rData]).size : 0) + (qData ? new Blob([qData]).size : 0),
      queries: Object.keys(qCache).length,
    };
  } catch { return { total: 0, sizeBytes: 0, queries: 0 }; }
}

export function getAllCacheStats(): Record<number, { total: number; sizeBytes: number; queries: number }> {
  const stats: Record<number, { total: number; sizeBytes: number; queries: number }> = {};
  for (const c of [9, 10, 11, 12]) {
    stats[c] = getCacheStats(c);
  }
  return stats;
}

export function clearCache(classNum?: number): void {
  if (classNum) {
    localStorage.removeItem(getClassCacheKey(classNum));
    localStorage.removeItem(getQueryCacheKey(classNum));
  } else {
    for (const c of [9, 10, 11, 12]) {
      localStorage.removeItem(getClassCacheKey(c));
      localStorage.removeItem(getQueryCacheKey(c));
    }
  }
}

export function clearAllData(): void {
  for (const c of [9, 10, 11, 12]) {
    localStorage.removeItem(getClassCacheKey(c));
    localStorage.removeItem(getQueryCacheKey(c));
  }
  localStorage.removeItem(HISTORY_KEY);
}
