'use client';

import { useState, useEffect, useCallback, useRef, useMemo, startTransition } from 'react';
import type { SearchResult, ClassConfig, SearchPayload } from '@/lib/types';
import { getResultTypes } from '@/lib/api';
import { searchResultsStream } from '@/lib/api';
import {
  getCachedResult, getCachedResultsByRange, getCachedResultsByQuery,
  saveResultsToCache, saveQueryCache,
  saveSearchHistory,
} from '@/lib/cache';
import Icon from '@/lib/icons';
import { getSiteConfig, getDefaultYear, getAnnouncedYears } from '@/lib/config';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import ResultsTable from './ResultsTable';
import IndividualResultCard from './IndividualResultCard';

function SelectWrapper({ label, icon, value, onValueChange, options, placeholder }: {
  label: string; icon: string; value: string; onValueChange: (v: string) => void;
  options: Array<[string, string]>; placeholder?: string;
}) {
  return (
    <div className="flex flex-col">
      <label className="text-xs font-heading text-foreground mb-2 flex items-center gap-1.5"><Icon name={icon} className="text-main" /> {label}</label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder || 'Select...'} />
        </SelectTrigger>
        <SelectContent>
          {options.map(([k, v]) => (
            <SelectItem key={k} value={k}>{v}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function ResultFinder(config: ClassConfig) {
  const { classNum, hasFaculty, hasInstitute } = config;

  const [searchType, setSearchType] = useState('range');
  const [query, setQuery] = useState('');
  const [individualRoll, setIndividualRoll] = useState('');
  const [startRoll, setStartRoll] = useState('');
  const [endRoll, setEndRoll] = useState('');
  const currentYear = new Date().getFullYear();
  const initYears = useMemo(() => {
    const cfg = getSiteConfig();
    return getAnnouncedYears(cfg, !hasFaculty).map(String);
  }, [hasFaculty]);

  const [year, setYear] = useState(() => {
    return initYears.includes(String(currentYear)) ? String(currentYear) : String(getDefaultYear(getSiteConfig()));
  });
  const [faculty, setFaculty] = useState(config.defaultFaculty || 'sm');
  const [resultType, setResultType] = useState(() => {
    if (hasFaculty && config.defaultResultType) return config.defaultResultType;
    return '';
  });
  const [resultTypeOptions, setResultTypeOptions] = useState<Record<string, string>>(config.resultTypeOptions || {});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [liveResults, setLiveResults] = useState<SearchResult[]>([]);
  const [streamedCount, setStreamedCount] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [showNotFound, setShowNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [availableYears] = useState<string[]>(initYears);
  const resultsRef = useRef<HTMLDivElement>(null);

  const updateResultTypes = useCallback(async (yr: string) => {
    try {
      const types = await getResultTypes(classNum, yr);
      setResultTypeOptions(types);
      setResultType(prev => prev || Object.keys(types)[0] || '');
    } catch {
      console.error('Failed to load result types from API');
    }
  }, [classNum]);

  useEffect(() => {
    if (!hasFaculty) return;
    if (config.resultTypeOptions && Object.keys(config.resultTypeOptions).length > 0) {
      const derived: Record<string, string> = {};
      for (const [k, v] of Object.entries(config.resultTypeOptions)) {
        derived[k.replace(/-(\d{4})$/, `-${year}`)] = v.replace(/\d{4}/, year);
      }
      startTransition(() => {
        setResultTypeOptions(derived);
        setResultType(prev => prev || Object.keys(derived)[0] || '');
      });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updateResultTypes(year);
  }, [year, hasFaculty, updateResultTypes, config.resultTypeOptions]);

  const getSearchDetailsHtml = useCallback(() => {
    const typeLabels: Record<string, string> = { range: 'Range', name: 'Name', institute: 'Institute', individual: 'Individual' };
    let html = `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;padding-bottom:12px;border-bottom:2px solid #000">`;
    html += `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#fff;border-radius:5px;font-size:0.9rem;color:#000;font-weight:500;border:2px solid #000">${year}</span>`;
    html += `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#fff;border-radius:5px;font-size:0.9rem;color:#000;font-weight:500;border:2px solid #000">${typeLabels[searchType] || searchType}</span>`;
    html += `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#5A7EF2;border-radius:5px;font-size:0.9rem;color:#fff;font-weight:500;border:2px solid #000">${totalResults} Results</span>`;
    html += `</div>`;
    if (hasFaculty) {
      const ft = faculty ? config.facultyOptions?.[faculty] : '-';
      const rt = resultType ? resultTypeOptions[resultType] : '-';
      html += `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px">`;
      html += `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#5A7EF2;border-radius:5px;font-size:0.9rem;color:#fff;font-weight:500;border:2px solid #000">${ft}</span>`;
      html += `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#fff;border-radius:5px;font-size:0.9rem;color:#000;font-weight:500;border:2px solid #000">${rt}</span>`;
      html += `</div>`;
    }
    html += `<div style="display:flex;flex-wrap:wrap;gap:10px">`;
    const sr = startRoll || individualRoll || '-';
    const er = endRoll || individualRoll || '-';
    if (searchType === 'individual') html += `<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;color:#000">Roll: <strong>${sr}</strong></span>`;
    else if (searchType === 'range') html += `<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;color:#000">Rolls: <strong>${sr}</strong> to <strong>${er}</strong></span>`;
    else if (searchType === 'name') html += `<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;color:#000">Name: <strong>${query || '-'}</strong></span>`;
    else if (searchType === 'institute') html += `<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;color:#000">Institute: <strong>${query || '-'}</strong></span>`;
    html += `</div>`;
    return html;
  }, [searchType, year, totalResults, hasFaculty, faculty, resultType, startRoll, endRoll, individualRoll, query, config.facultyOptions, resultTypeOptions]);

  const validate = (): string | null => {
    if (searchType === 'individual') {
      if (!individualRoll) return 'Please enter a roll number';
    } else {
      if (!startRoll || !endRoll) return 'Please enter roll number range';
      if (parseInt(startRoll) > parseInt(endRoll)) return 'Start roll cannot be greater than end roll';
      if (parseInt(endRoll) - parseInt(startRoll) > 10000) return 'Range too large. Maximum 10000 rolls at a time.';
    }
    if (searchType === 'name' || searchType === 'institute') {
      if (!query.trim()) return `Please enter ${searchType === 'institute' ? 'institute code' : 'name'}`;
    }
    return null;
  };

  const handleSearch = async () => {
    if (isSearching) return;
    const err = validate();
    if (err) { setError(err); setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100); return; }
    if (year === String(new Date().getFullYear())) {
      setError('Results for ' + year + ' are not available yet. Please select the previous year.');
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      return;
    }
    setError('');
    setIsSearching(true);
    setIsLoading(true);
    setStreamedCount(0);
    setLiveResults([]);
    setResults(null);
    setSearchPerformed(false);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

    const sr = searchType === 'individual' ? individualRoll : startRoll;
    const er = searchType === 'individual' ? individualRoll : endRoll;
    const payload: SearchPayload = { type: searchType, query: query || '', startRoll: sr, endRoll: er, year: year };
    if (hasFaculty) { payload.faculty = faculty; payload.resultType = resultType; }

    // --- CACHE CHECK ---
    if (searchType === 'individual') {
      const cached = getCachedResult(classNum, individualRoll);
      if (cached) {
        setIsLoading(false);
        setIsSearching(false);
        setResults([cached]);
        setTotalResults(1);
        setSearchPerformed(true);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        return;
      }
    } else if (searchType === 'range') {
      const cached = getCachedResultsByRange(classNum, sr, er);
      const rangeSize = parseInt(er) - parseInt(sr) + 1;
      if (cached.length === rangeSize) {
        setIsLoading(false);
        setIsSearching(false);
        setResults(cached);
        setTotalResults(cached.length);
        setSearchPerformed(true);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        return;
      }
    } else if (searchType === 'name' || searchType === 'institute') {
      const cached = getCachedResultsByQuery(classNum, searchType, query, year, faculty, resultType);
      if (cached && cached.length > 0) {
        setIsLoading(false);
        setIsSearching(false);
        setResults(cached);
        setTotalResults(cached.length);
        setSearchPerformed(true);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        return;
      }
    }
    // --- END CACHE CHECK ---

    await searchResultsStream(
      classNum,
      payload,
      (result) => {
        setLiveResults(prev => [...prev, result]);
        setStreamedCount(prev => prev + 1);
      },
      (finalResults, count) => {
        setIsLoading(false);
        setIsSearching(false);
        if (finalResults.length === 0) {
          setShowNotFound(true);
          return;
        }
        // Cache all individual roll results
        saveResultsToCache(classNum, finalResults);
        // For name/institute, also cache the query → roll numbers mapping
        if (searchType === 'name' || searchType === 'institute') {
          const rollNos = finalResults.map(r => String(r.rollNo));
          saveQueryCache(classNum, searchType, query, year, rollNos, faculty, resultType);
        }
        saveSearchHistory(classNum, searchType, year, sr, er, query, count, faculty, resultType);
        setResults(finalResults);
        setTotalResults(count);
        setSearchPerformed(true);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      },
      (message) => {
        setIsLoading(false);
        setIsSearching(false);
        setError(message || 'Network error. Please check your connection and try again.');
      },
    );
  };

  const showQueryInput = searchType === 'name' || searchType === 'institute';
  const showRollRange = searchType !== 'individual';
  const showIndividualRoll = searchType === 'individual';

  return (
    <div className="min-h-screen pt-[98px] sm:pt-[108px] bg-background">
      <div className="max-w-[1100px] mx-auto px-3 sm:px-5 py-6 sm:py-8 lg:py-10">
        <Card className="border-2 border-border shadow-shadow bg-secondary-background overflow-hidden">
          {/* Header */}
          <div className="bg-main px-5 sm:px-7 lg:px-[35px] py-5 sm:py-6 border-b-2 border-border">
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="w-12 h-12 sm:w-[56px] sm:h-[56px] bg-secondary-background rounded-base flex items-center justify-center text-main text-lg sm:text-2xl border-2 border-border flex-shrink-0">
                <Icon name={hasFaculty ? 'school' : 'graduation'} />
              </div>
              <div>
                <h1 className="text-main-foreground text-xl sm:text-2xl lg:text-3xl font-heading leading-tight">Class {classNum} Result Finder</h1>
                <p className="text-main-foreground/80 text-sm sm:text-base font-base">{hasFaculty ? 'Search with faculty, result type, and year filters' : 'Search by name, roll number, institute code, or range'}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <CardContent className="p-5 sm:p-7 lg:p-[35px] flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <SelectWrapper
                label="Search Type" icon="filter" value={searchType} onValueChange={setSearchType}
                options={[
                  ['range', 'All Results (Range)'],
                  ['name', 'By Name'],
                  ...(!hasFaculty ? [['institute', 'By Institute Code']] : []),
                  ['individual', 'Individual Roll Number'],
                ] as Array<[string, string]>}
              />
              {showQueryInput && (
                <div className="flex flex-col">
                  <label className="text-xs font-heading text-foreground mb-2 flex items-center gap-1.5">
                    {searchType === 'institute' ? <><Icon name="building" className="text-main" /> Institute Code</> : <><Icon name="user" className="text-main" /> Student Name</>}
                  </label>
                  <Input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder={searchType === 'institute' ? 'Enter institute code...' : 'Enter name...'} maxLength={100} />
                </div>
              )}
              {hasFaculty && (
                <>
                  <SelectWrapper label="Faculty" icon="book" value={faculty} onValueChange={setFaculty} options={Object.entries(config.facultyOptions || {})} />
                  <SelectWrapper label="Result Type" icon="fileText" value={resultType} onValueChange={setResultType} options={Object.entries(resultTypeOptions)} />
                </>
              )}
              <SelectWrapper label="Year" icon="calendar" value={year} onValueChange={setYear} options={availableYears.map(y => [y, y])} />
            </div>

            <div className="h-px bg-border" />

            <div className={`grid ${searchType === 'individual' ? 'grid-cols-1 sm:grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-5`}>
              {showIndividualRoll && (
                <div className="flex flex-col">
                  <label className="text-xs font-heading text-foreground mb-2 flex items-center gap-1.5"><Icon name="trophy" className="text-main" /> Roll Number</label>
                  <Input type="number" value={individualRoll} onChange={e => setIndividualRoll(e.target.value)} placeholder="Enter roll number" />
                </div>
              )}
              {showRollRange && (
                <>
                  <div className="flex flex-col">
                    <label className="text-xs font-heading text-foreground mb-2 flex items-center gap-1.5"><Icon name="chevronRight" className="text-main" /> Start Roll</label>
                    <Input type="number" value={startRoll} onChange={e => setStartRoll(e.target.value)} placeholder="Start roll" />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs font-heading text-foreground mb-2 flex items-center gap-1.5"><Icon name="chevronRight" className="text-main" /> End Roll</label>
                    <Input type="number" value={endRoll} onChange={e => setEndRoll(e.target.value)} placeholder="End roll" />
                  </div>
                </>
              )}
            </div>

            <Button onClick={handleSearch} disabled={isSearching} className="w-full h-12 sm:h-14 text-base sm:text-lg">
              <Icon name={isSearching ? 'loader' : 'search'} className={`${isSearching ? 'animate-spin ' : ''}text-lg sm:text-xl`} />
              {isSearching ? 'Searching...' : 'Search Results'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {isLoading && (
        <div ref={streamedCount > 0 ? undefined : resultsRef}>
          <div className="max-w-[1100px] mx-auto my-5 px-3 sm:px-5">
            <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow overflow-hidden">
              <div className="bg-main px-5 sm:px-7 py-4 border-b-2 border-border flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-border border-t-transparent rounded-full animate-spin" />
                <span className="text-main-foreground text-sm sm:text-base font-base">
                  {streamedCount > 0
                    ? <>Fetching results... <strong>{streamedCount}</strong> found so far</>
                    : 'Searching...'}
                </span>
              </div>
              {liveResults.length === 0 && searchType === 'individual' && (
                <div className="p-5 sm:p-7">
                  <div className="max-w-[750px] mx-auto bg-secondary-background rounded-base border-2 border-border shadow-shadow overflow-hidden">
                    <div className="bg-background px-5 sm:px-7 py-4 sm:py-5 border-b-2 border-border flex items-center justify-between">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-background rounded-base animate-pulse border-2 border-border" />
                        <div className="space-y-2">
                          <div className="w-28 h-4 bg-background rounded-base animate-pulse border-2 border-border" />
                          <div className="w-44 h-3 bg-background rounded-base animate-pulse border-2 border-border" />
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="w-20 h-5 bg-background rounded-base animate-pulse border-2 border-border ml-auto" />
                        <div className="w-12 h-5 bg-background rounded-base animate-pulse border-2 border-border ml-auto" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 px-5 sm:px-7 py-4 border-b-2 border-border">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="space-y-2">
                          <div className="w-16 h-2.5 bg-background rounded-base animate-pulse border-2 border-border" />
                          <div className="w-24 h-4 bg-background rounded-base animate-pulse border-2 border-border" />
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-center gap-2 sm:gap-4 px-5 sm:px-7 py-4 bg-background border-b-2 border-border flex-wrap">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="p-2 sm:p-3 bg-secondary-background rounded-base min-w-[70px] sm:min-w-[90px] border-2 border-border">
                          <div className="w-10 h-2.5 bg-background rounded-base animate-pulse border-2 border-border mx-auto mb-1" />
                          <div className="w-12 h-4 bg-background rounded-base animate-pulse border-2 border-border mx-auto" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="max-w-[750px] mx-auto mt-5 flex flex-wrap gap-2 sm:gap-3 justify-center">
                    <div className="w-36 h-10 bg-background rounded-base animate-pulse border-2 border-border" />
                    <div className="w-36 h-10 bg-background rounded-base animate-pulse border-2 border-border" />
                  </div>
                </div>
              )}
              {liveResults.length === 0 && searchType !== 'individual' && (
                <div className="p-5 sm:p-7">
                  <div className="bg-background rounded-base border-2 border-border overflow-hidden">
                    <div className="grid grid-cols-5 gap-4 px-5 py-4 border-b-2 border-border">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-4 bg-secondary-background rounded-base animate-pulse border-2 border-border" />
                      ))}
                    </div>
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="grid grid-cols-5 gap-4 px-5 py-4 border-b-2 border-border">
                        {[...Array(5)].map((_, j) => (
                          <div key={j} className="h-4 bg-secondary-background rounded-base animate-pulse border-2 border-border" />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div className="w-32 h-4 bg-background rounded-base animate-pulse border-2 border-border" />
                    <div className="w-28 h-9 bg-background rounded-base animate-pulse border-2 border-border" />
                  </div>
                </div>
              )}
            </div>
          </div>
          {liveResults.length > 0 && (searchType === 'range' || searchType === 'individual') && (
            <div className="max-w-[1100px] mx-auto mb-5 px-3 sm:px-5">
              <ResultsTable
                results={liveResults}
                hasInstitute={hasInstitute}
                searchDetailsHtml=""
                classNum={classNum}
                totalResults={liveResults.length}
                showPdfBtn={false}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="max-w-[1100px] mx-auto my-5 px-3 sm:px-5">
          <div className="p-4 sm:p-5 bg-danger text-main-foreground rounded-base border-2 border-border shadow-shadow flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-base">
            <Icon name="alertTriangle" className="text-lg sm:text-xl flex-shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      )}

      <div ref={resultsRef}>
        {searchPerformed && results && results.length > 0 && !isLoading && (
          results.length === 1 && searchType === 'individual' ? (
            <IndividualResultCard
              result={results[0]} classNum={classNum} hasInstitute={hasInstitute} hasFaculty={hasFaculty}
              facultyText={faculty ? config.facultyOptions?.[faculty] : undefined}
              resultTypeText={resultType ? resultTypeOptions[resultType] : undefined}
            />
          ) : (
            <ResultsTable
              results={results} hasInstitute={hasInstitute}
              searchDetailsHtml={getSearchDetailsHtml()} classNum={classNum} totalResults={totalResults} showPdfBtn
            />
          )
        )}
      </div>

      <AlertDialog open={showNotFound} onOpenChange={setShowNotFound}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="w-16 h-16 mx-auto mb-2 bg-background rounded-base flex items-center justify-center text-3xl text-foreground border-2 border-border">
              <Icon name="search" />
            </div>
            <AlertDialogTitle className="text-center text-xl">No Results Found</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-foreground/60 font-base">
              We couldn&apos;t find any results matching your criteria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction asChild>
              <Button><Icon name="refresh" /> Try Again</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
