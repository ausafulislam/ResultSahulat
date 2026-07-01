import type { SearchResult } from './types';

const CACHE_VERSION = 3;
const CACHE_VERSION_KEY = 'cache_version';
const CACHE_TTL = 30 * 24 * 60 * 60 * 1000; // 30 days
const EXPIRY_KEY = '_expiresAt';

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

function _isExpired(cache: Record<string, unknown>): boolean {
  const expiresAt = cache[EXPIRY_KEY];
  if (!expiresAt) return true;
  const ts = Number(expiresAt);
  return isNaN(ts) || Date.now() > ts;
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

function makeQueryKey(searchType: string, query: string, year: string, startRoll: string, endRoll: string, faculty?: string, resultType?: string): string {
  return `${searchType}:${query.toLowerCase().trim()}:${year}:${startRoll}:${endRoll}:${faculty || ''}:${resultType || ''}`;
}

function _loadAndCheckTTL(key: string): Record<string, unknown> | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (_isExpired(parsed)) {
    localStorage.removeItem(key);
    return null;
  }
  return parsed;
}

export function getCachedResult(classNum: number, rollNo: string, year?: string): SearchResult | null {
  try {
    ensureCacheVersion();
    const cache = _loadAndCheckTTL(getClassCacheKey(classNum, year));
    if (!cache) return null;
    return (cache[String(rollNo)] as SearchResult) || null;
  } catch { return null; }
}

export function getCachedResultsByRange(classNum: number, startRoll: string, endRoll: string, year?: string): SearchResult[] {
  try {
    ensureCacheVersion();
    const cache = _loadAndCheckTTL(getClassCacheKey(classNum, year));
    if (!cache) return [];
    const start = parseInt(startRoll);
    const end = parseInt(endRoll);
    const results: SearchResult[] = [];
    for (let roll = start; roll <= end; roll++) {
      const r = cache[String(roll)] as SearchResult | undefined;
      if (r) results.push(r);
    }
    return results;
  } catch { return []; }
}

export function getCachedResultsByQuery(classNum: number, searchType: string, query: string, year: string, startRoll: string, endRoll: string, faculty?: string, resultType?: string): SearchResult[] | null {
  try {
    ensureCacheVersion();
    const qKey = makeQueryKey(searchType, query, year, startRoll, endRoll, faculty, resultType);
    const data = localStorage.getItem(getQueryCacheKey(classNum));
    if (!data) return null;
    const qCache = JSON.parse(data);
    const rollNos: string[] | undefined = qCache[qKey];
    if (!rollNos || rollNos.length === 0) return null;

    const rCache = _loadAndCheckTTL(getClassCacheKey(classNum, year));
    if (!rCache) return null;

    const results: SearchResult[] = [];
    for (const roll of rollNos) {
      const r = rCache[roll] as SearchResult | undefined;
      if (r) results.push(r);
    }
    return results.length > 0 ? results : null;
  } catch { return null; }
}

export function saveQueryCache(classNum: number, searchType: string, query: string, year: string, rollNos: string[], startRoll: string, endRoll: string, faculty?: string, resultType?: string): void {
  try {
    const qKey = makeQueryKey(searchType, query, year, startRoll, endRoll, faculty, resultType);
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
      cache[EXPIRY_KEY] = Date.now() + CACHE_TTL;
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

export function pruneExpiredCache(): void {
  try {
    for (const c of [9, 10, 11, 12]) {
      for (const k of getYearCacheKeys(c)) {
        const d = localStorage.getItem(k);
        if (!d) continue;
        try {
          const parsed = JSON.parse(d);
          if (_isExpired(parsed)) {
            localStorage.removeItem(k);
          }
        } catch {
          localStorage.removeItem(k);
        }
      }
    }
  } catch { /* ignore */ }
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
        const parsed = JSON.parse(d);
        total += Object.keys(parsed).filter(key => key !== EXPIRY_KEY).length;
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
