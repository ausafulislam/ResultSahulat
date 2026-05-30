'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  getSubscribers,
  deleteSubscriber,
  cleanExpiredSubscribers,
} from '@/app/actions';
import Icon from '@/lib/icons';

type SubscriberRow = {
  endpoint: string;
  status: string;
  created_at: string | null;
  last_failed_at: string | null;
};

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await getSubscribers();
      if (cancelled) return;
      setSubscribers(data);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  async function handleDelete(endpoint: string) {
    const res = await deleteSubscriber(endpoint);
    if (res.success) {
      toast.success('Subscriber deleted');
      const data = await getSubscribers();
      setSubscribers(data);
    } else {
      toast.error('Failed to delete subscriber');
    }
  }

  async function handleCleanExpired() {
    const res = await cleanExpiredSubscribers();
    if (res.success) {
      toast.success(`Cleaned ${res.deleted} expired subscribers`);
      const data = await getSubscribers();
      setSubscribers(data);
    } else {
      toast.error('Failed to clean expired subscribers');
    }
  }

  const filtered = subscribers.filter((s) =>
    s.endpoint.toLowerCase().includes(search.toLowerCase())
  );

  const expiredCount = subscribers.filter((s) => s.status === 'expired').length;

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <h1 className="text-lg sm:text-xl font-heading text-foreground">Subscribers ({subscribers.length})</h1>
        {expiredCount > 0 && (
          <button
            onClick={handleCleanExpired}
            className="flex items-center gap-2 px-4 py-2 text-sm font-heading text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow cursor-pointer hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
          >
            <Icon name="trash" className="text-sm" />
            Clean {expiredCount} Expired
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground/40" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by endpoint..."
          className="w-full h-10 pl-9 pr-3 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
          autoComplete="off"
        />
      </div>

      {/* Table */}
      <div className="bg-background border-2 border-border rounded-base shadow-shadow">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Icon name="loader" className="text-xl animate-spin text-foreground/50" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="smartphone" className="text-3xl text-foreground/20 mx-auto mb-3" />
            <p className="text-sm font-base text-foreground/50">
              {search ? 'No subscribers match your search' : 'No subscribers yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm font-base">
              <thead>
                <tr className="border-b-2 border-border text-foreground/50 text-[10px] sm:text-xs uppercase tracking-wide">
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4">Endpoint</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4">Status</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 hidden sm:table-cell">Since</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 hidden sm:table-cell">Last Failed</th>
                  <th className="text-right py-2 sm:py-3 px-2 sm:px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => (
                  <tr key={sub.endpoint} className="border-b border-border/30 last:border-0 hover:bg-secondary-background/50 transition-colors">
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-foreground/70 max-w-[120px] sm:max-w-[250px] truncate text-[10px] sm:text-xs" title={sub.endpoint}>
                      {sub.endpoint.replace(/^https?:\/\//, '').slice(0, 30)}…
                    </td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4">
                      <span className={`inline-block px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-heading leading-none ${sub.status === 'active' ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-red-100 text-red-700 border border-red-300'}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-foreground/50 text-[10px] sm:text-xs hidden sm:table-cell">{formatDate(sub.created_at)}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-foreground/50 text-[10px] sm:text-xs hidden sm:table-cell">{formatDate(sub.last_failed_at)}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                      <button
                        onClick={() => handleDelete(sub.endpoint)}
                        className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-base text-red-500 bg-red-50 border border-red-200 rounded-base cursor-pointer hover:bg-red-100 transition-colors"
                      >
                        <Icon name="trash" className="text-[10px] sm:text-xs" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
