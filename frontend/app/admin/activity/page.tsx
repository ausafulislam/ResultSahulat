'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  getAllActivity,
  deleteActivity,
  deleteActivitiesByDate,
  clearAllActivity,
} from '@/app/actions';
import Icon from '@/lib/icons';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from '@/components/ui/pagination';

type ActivityRow = {
  id: number;
  username: string;
  action: string;
  details: unknown;
  created_at: string;
};

type Grouped = {
  date: string;
  label: string;
  items: ActivityRow[];
};

function formatDateLabel(d: string) {
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function formatTime(d: string) {
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatDetails(details: unknown): string {
  if (!details) return '';
  const obj = typeof details === 'string' ? (() => { try { return JSON.parse(details); } catch { return null; } })() : details;
  if (!obj || typeof obj !== 'object') return String(details).slice(0, 60);
  const parts: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v != null) parts.push(`${k}: ${String(v).slice(0, 40)}`);
  }
  return parts.join(' · ') || String(details).slice(0, 60);
}

function groupByDate(activities: ActivityRow[]): Grouped[] {
  const map = new Map<string, ActivityRow[]>();
  for (const act of activities) {
    if (!act.created_at) continue;
    const d = new Date(act.created_at);
    if (isNaN(d.getTime())) continue;
    const dateKey = d.toISOString().slice(0, 10);
    const list = map.get(dateKey) || [];
    list.push(act);
    map.set(dateKey, list);
  }
  return Array.from(map.entries()).map(([date, items]) => ({
    date,
    label: formatDateLabel(date),
    items,
  }));
}

function ActivityIcon({ action }: { action: string }) {
  const map: Record<string, string> = {
    login: 'user',
    logout: 'x',
    send_notification: 'megaphone',
    first_admin_seeded: 'rocket',
  };
  const icon = map[action] || 'history';
  return <Icon name={icon} className="text-sm text-foreground/50 shrink-0" />;
}

const PER_PAGE = 10;

export default function AdminActivity() {
  const [allActivities, setAllActivities] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(allActivities.length / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const currentPage = allActivities.slice(start, start + PER_PAGE);
  const groups = groupByDate(currentPage);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getAllActivity();
        if (cancelled) return;
        if (!Array.isArray(data)) {
          setError('Server returned invalid data');
          return;
        }
        setAllActivities(data);
        setPage(1);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        toast.error('Failed to load activity log');
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  async function refresh() {
    try {
      const data = await getAllActivity();
      setAllActivities(data);
      setPage(1);
    } catch {
      toast.error('Failed to refresh activity log');
    }
  }

  async function handleDeleteSingle(id: number) {
    try {
      const res = await deleteActivity(id);
      if (res.success) {
        toast.success('Activity deleted');
        refresh();
      } else {
        toast.error('Failed to delete');
      }
    } catch {
      toast.error('Something went wrong');
    }
  }

  async function handleDeleteDay(date: string, label: string) {
    try {
      const res = await deleteActivitiesByDate(date);
      if (res.success) {
        toast.success(`Deleted ${res.deleted} activity entries for ${label}`);
        refresh();
      } else {
        toast.error('Failed to delete activities');
      }
    } catch {
      toast.error('Something went wrong');
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-lg sm:text-xl font-heading text-foreground">Activity Log ({allActivities.length})</h1>
        {allActivities.length > 0 && (
          <button
            onClick={async () => {
              if (!confirm('Delete ALL activity log entries? This cannot be undone.')) return;
              try {
                const res = await clearAllActivity();
                if (res.success) {
                  toast.success(`Deleted ${res.deleted} activity entries`);
                  refresh();
                } else {
                  toast.error('Failed to clear activity log');
                }
              } catch {
                toast.error('Something went wrong');
              }
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-heading text-red-500 bg-red-50 border-2 border-red-200 rounded-base shadow-shadow cursor-pointer hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
          >
            <Icon name="trash" className="text-xs sm:text-sm" />
            Clear All
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Icon name="loader" className="text-xl animate-spin text-foreground/50" />
        </div>
      ) : error ? (
        <div className="bg-background border-2 border-border rounded-base shadow-shadow text-center py-16">
          <Icon name="alertTriangle" className="text-3xl text-red-400 mx-auto mb-3" />
          <p className="text-sm font-base text-red-500/70">Error: {error}</p>
          <button onClick={() => window.location.reload()} className="mt-3 text-xs font-heading text-main-foreground bg-main border-2 border-border rounded-base px-4 py-1.5 cursor-pointer">Retry</button>
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-background border-2 border-border rounded-base shadow-shadow text-center py-16">
          <Icon name="history" className="text-3xl text-foreground/20 mx-auto mb-3" />
          <p className="text-sm font-base text-foreground/50">No activity recorded yet</p>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {groups.map((group) => (
              <div key={group.date} className="bg-background border-2 border-border rounded-base shadow-shadow">
                <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-2 border-border bg-secondary-background/50">
                  <div className="flex items-center gap-2">
                    <Icon name="calendar" className="text-sm text-foreground/40" />
                    <h2 className="text-sm font-heading text-foreground">{group.label}</h2>
                    <span className="text-[10px] sm:text-xs text-foreground/40 font-base">({group.items.length})</span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Delete all ${group.items.length} entries for ${group.label}?`)) {
                        handleDeleteDay(group.date, group.label);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] sm:text-xs font-base text-red-500 bg-red-50 border border-red-200 rounded-base cursor-pointer hover:bg-red-100 transition-colors"
                    title={`Delete all entries for ${group.label}`}
                  >
                    <Icon name="trash" className="text-[10px] sm:text-xs" />
                    Delete Day
                  </button>
                </div>
                <div className="divide-y-2 divide-border">
                  {group.items.map((act) => (
                    <div key={act.id} className="flex items-center justify-between px-4 sm:px-5 py-2.5 hover:bg-secondary-background/30 transition-colors">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <ActivityIcon action={act.action} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-base text-foreground/80 capitalize truncate">
                            {act.action.replace(/_/g, ' ')}
                            {!!act.details && (
                              <span className="text-foreground/40 font-normal ml-1 text-[10px] sm:text-xs">
                                — {formatDetails(act.details)}
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-foreground/40 mt-0.5">
                            {act.username} · {formatTime(act.created_at)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteSingle(act.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] sm:text-xs font-base text-foreground/40 hover:text-red-500 transition-colors cursor-pointer shrink-0 ml-2"
                        title="Delete entry"
                      >
                        <Icon name="x" className="text-xs" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => { e.preventDefault(); setPage(Math.max(1, page - 1)); }}
                    className={page <= 1 ? 'pointer-events-none opacity-40' : ''}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  if (p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1)) {
                    return (
                      <PaginationItem key={p}>
                        <PaginationLink
                          href="#"
                          isActive={p === page}
                          onClick={(e) => { e.preventDefault(); setPage(p); }}
                        >
                          {p}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  }
                  if (p === page - 2 || p === page + 2) {
                    return (
                      <PaginationItem key={p}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  return null;
                })}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => { e.preventDefault(); setPage(Math.min(totalPages, page + 1)); }}
                    className={page >= totalPages ? 'pointer-events-none opacity-40' : ''}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
