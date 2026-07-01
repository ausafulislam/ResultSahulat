'use client';

import { useState, useEffect, startTransition } from 'react';
import Link from 'next/link';
import { toast } from "sonner";
import Icon from '@/lib/icons';
import { Button } from '@/components/ui/button';
import ResultsTable from '@/components/ResultsTable';
import { getSearchHistory, getCachedResultsByRange, getCachedResultsByQuery, clearCache, clearAllData, getAllCacheStats, pruneExpiredCache, type SearchHistoryEntry } from '@/lib/cache';
import type { SearchResult } from '@/lib/types';

export default function HistoryPage() {
  const [entries, setEntries] = useState<SearchHistoryEntry[]>([]);
  const [cacheStats, setCacheStats] = useState<Record<number, { total: number; sizeBytes: number; queries: number }>>({});
  const [selectedEntry, setSelectedEntry] = useState<SearchHistoryEntry | null>(null);
  const [selectedResults, setSelectedResults] = useState<SearchResult[] | null>(null);

  const loadData = () => {
    pruneExpiredCache();
    setEntries(getSearchHistory());
    setCacheStats(getAllCacheStats());
  };

  useEffect(() => { startTransition(() => { loadData(); }); }, []);

  const handleViewResults = (entry: SearchHistoryEntry) => {
    const yr = entry.year || String(new Date().getFullYear());
    if (entry.searchType === 'range' || entry.searchType === 'individual') {
      const sr = entry.startRoll;
      const er = entry.searchType === 'individual' ? entry.startRoll : entry.endRoll;
      const results = getCachedResultsByRange(entry.classNum, sr, er, yr);
      setSelectedResults(results);
      setSelectedEntry(entry);
    } else if (entry.searchType === 'name' || entry.searchType === 'institute') {
      const results = getCachedResultsByQuery(entry.classNum, entry.searchType, entry.query, yr, entry.startRoll, entry.endRoll, entry.faculty, entry.resultType);
      setSelectedResults(results || []);
      setSelectedEntry(entry);
    }
  };

  const totalCacheSize = Object.values(cacheStats).reduce((sum, s) => sum + s.sizeBytes, 0);
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const typeLabels: Record<string, string> = {
    range: 'Range', name: 'Name', institute: 'Institute', individual: 'Individual',
  };

  return (
    <div className="min-h-screen pt-[98px] sm:pt-[108px] bg-background">
      <div className="max-w-[1100px] mx-auto px-3 sm:px-5 py-6 sm:py-8 lg:py-10">
        <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow overflow-hidden">
          <div className="bg-main px-5 sm:px-7 lg:px-[35px] py-5 sm:py-6 border-b-2 border-border">
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="w-12 h-12 sm:w-[56px] sm:h-[56px] bg-secondary-background rounded-base flex items-center justify-center text-main text-lg sm:text-2xl border-2 border-border flex-shrink-0">
                <Icon name="history" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-main-foreground text-xl sm:text-2xl lg:text-3xl font-heading leading-tight">Search History</h1>
                <p className="text-main-foreground/80 text-sm sm:text-base font-base">Previously searched results stored in your browser</p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7 lg:p-[35px]">
            {!selectedEntry ? (
              <>
                {/* Cache stats */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6 pb-6 border-b-2 border-border">
                  <div className="flex flex-wrap gap-2 sm:gap-3 flex-1">
                    {[9, 10, 11, 12].filter(c => cacheStats[c]?.total > 0).length > 0
                      ? [9, 10, 11, 12].filter(c => cacheStats[c]?.total > 0).map(c => (
                        <span key={c} className="flex-1 min-w-0 flex items-center gap-1.5 px-3 py-1.5 bg-background rounded-base text-xs font-base border-2 border-border truncate whitespace-nowrap">
                          <Icon name="database" className="text-main shrink-0" /> Class {c}: <strong className="truncate">{cacheStats[c].total}</strong> results
                        </span>
                      ))
                      : [9, 10, 11, 12].map(c => (
                        <span key={c} className="flex-1 min-w-0 flex items-center gap-1.5 px-3 py-1.5 bg-background rounded-base text-xs font-base border-2 border-border truncate whitespace-nowrap">
                          <Icon name="database" className="text-main shrink-0" /> Class {c}: <strong>0</strong> results
                        </span>
                      ))
                    }
                  </div>
                  <span className="text-xs font-base text-foreground/60 px-3 py-1.5 bg-background rounded-base border-2 border-border">
                    Total cache: {formatSize(totalCacheSize)}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="neutral" size="sm" onClick={() => { clearCache(); loadData(); toast('Cache cleared'); }}>
                      <Icon name="trash" /> Clear Cache
                    </Button>
                    <Button variant="neutral" size="sm" onClick={() => { clearAllData(); loadData(); toast('All data cleared'); }}>
                      <Icon name="trashAll" /> Clear All
                    </Button>
                  </div>
                </div>

                {/* Entries list */}
                {entries.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 mx-auto mb-4 bg-background rounded-base flex items-center justify-center text-3xl text-foreground/40 border-2 border-border">
                      <Icon name="history" />
                    </div>
                    <h2 className="text-xl font-heading text-foreground mb-2">No search history yet</h2>
                    <p className="text-foreground/60 font-base text-sm mb-6">Your searched results will appear here automatically</p>
                    <Link href="/"><Button><Icon name="search" /> Start Searching</Button></Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {entries.map((entry) => (
                      <div key={`${entry.id}_${entry.timestamp}`} className="bg-background rounded-base p-4 sm:p-5 border-2 border-border flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-base bg-main flex items-center justify-center text-main-foreground text-base sm:text-lg border-2 border-border flex-shrink-0">
                            <Icon name={entry.searchType === 'range' ? 'sortNumAsc' : entry.searchType === 'individual' ? 'hash' : entry.searchType === 'name' ? 'user' : 'building'} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-heading text-foreground truncate">
                              Class {entry.classNum} &middot; {typeLabels[entry.searchType] || entry.searchType}
                              {entry.searchType === 'range' && <> &middot; {entry.startRoll} &ndash; {entry.endRoll}</>}
                              {entry.searchType === 'individual' && <> &middot; Roll #{entry.startRoll}</>}
                              {(entry.searchType === 'name' || entry.searchType === 'institute') && <> &middot; &quot;{entry.query}&quot;</>}
                            </div>
                            <div className="text-xs font-base text-foreground/60 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="inline-flex items-center gap-1"><Icon name="calendar" className="text-[10px]" /> {entry.date}</span>
                              <span className="inline-flex items-center gap-1"><Icon name="fileList" className="text-[10px]" /> {entry.totalResults} results</span>
                              <span className="inline-flex items-center gap-1"><Icon name="graduation" className="text-[10px]" /> Year {entry.year}</span>
                              {entry.faculty && <span className="inline-flex items-center gap-1"><Icon name="book" className="text-[10px]" /> {entry.faculty}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0 flex-nowrap min-w-0 max-w-full">
                          {(entry.searchType === 'range' || entry.searchType === 'individual' || entry.searchType === 'name' || entry.searchType === 'institute') && (
                            <Button variant="neutral" size="sm" onClick={() => handleViewResults(entry)}>
                              <Icon name="eye" /> View
                            </Button>
                          )}
                          <Link href={`/class${entry.classNum}`}>
                            <Button variant="neutral" size="sm" className="min-w-0">
                              <Icon name="search" /> <span className="truncate max-w-[80px] sm:max-w-none inline-block align-middle">Search Again</span>
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-5 pb-5 border-b-2 border-border">
                  <Button variant="neutral" size="sm" onClick={() => { setSelectedEntry(null); setSelectedResults(null); }}>
                    <Icon name="arrowLeft" /> Back
                  </Button>
                  <div className="text-sm font-heading text-foreground">
                    Class {selectedEntry.classNum} &middot; {typeLabels[selectedEntry.searchType]}
                    {selectedEntry.searchType === 'range' && <> &middot; {selectedEntry.startRoll} &ndash; {selectedEntry.endRoll}</>}
                    {selectedEntry.searchType === 'individual' && <> &middot; Roll #{selectedEntry.startRoll}</>}
                    {(selectedEntry.searchType === 'name' || selectedEntry.searchType === 'institute') && <> &middot; &quot;{selectedEntry.query}&quot;</>}
                    &middot; {selectedEntry.date}
                  </div>
                </div>
                {selectedResults && selectedResults.length > 0 ? (
                  <ResultsTable
                    results={selectedResults}
                    hasInstitute={selectedEntry.classNum <= 10}
                    searchDetailsHtml={`<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:0.85rem"><span style="font-weight:600">${selectedResults.length} cached results</span><span style="color:var(--foreground)">${selectedEntry.searchType === 'name' || selectedEntry.searchType === 'institute' ? `&quot;${selectedEntry.query}&quot;` : selectedEntry.searchType === 'individual' ? `Roll #${selectedEntry.startRoll}` : `${selectedEntry.startRoll} &ndash; ${selectedEntry.endRoll}`} &middot; ${selectedEntry.year}</span></div>`}
                    classNum={selectedEntry.classNum}
                    totalResults={selectedResults.length}
                    showPdfBtn={true}
                  />
                ) : (
                  <div className="text-center py-12 text-foreground/60 font-base">
                    No cached results found for this search.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
