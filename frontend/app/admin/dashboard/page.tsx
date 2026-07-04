'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  getDashboardStats,
  getSubscriberGrowth,
  getRecentActivity,
  triggerDeployHook,
} from '@/app/actions';
import Icon from '@/lib/icons';
import { toast } from "sonner";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

type Stats = {
  total_subscribers: number;
  active_subscribers: number;
  expired_subscribers: number;
  total_notifications_sent: number;
};

type GrowthPoint = { date: string; count: number };
type ActivityRow = { id: number; username: string; action: string; details: string | null; created_at: string };

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const PIE_COLORS = ['#5cb85c', '#d9534f'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [growth, setGrowth] = useState<GrowthPoint[]>([]);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [s, g, a] = await Promise.all([
        getDashboardStats(),
        getSubscriberGrowth(),
        getRecentActivity(),
      ]);
      if (cancelled) return;
      if (s) setStats(s);
      setGrowth(g);
      setActivity(a);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  async function handleDeploy() {
    setDeploying(true);
    const res = await triggerDeployHook();
    setDeploying(false);
    if (res.success) {
      toast.success('Deploy hook triggered', { description: 'Site rebuild started. New static content will be live in ~2 min.' });
    } else {
      toast.error('Failed to trigger deploy hook', { description: res.error });
    }
  }

  const pieData = stats
    ? [
        { name: 'Active', value: stats.active_subscribers },
        { name: 'Expired', value: stats.expired_subscribers },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Icon name="loader" className="text-2xl animate-spin text-foreground/50" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
      <h1 className="text-lg sm:text-xl font-heading text-foreground">Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard icon="smartphone" label="Total Subscribers" value={stats?.total_subscribers ?? 0} color="bg-main" />
        <StatCard icon="badgeCheck" label="Active" value={stats?.active_subscribers ?? 0} color="bg-green-500" />
        <StatCard icon="alertTriangle" label="Expired" value={stats?.expired_subscribers ?? 0} color="bg-red-500" />
        <StatCard icon="megaphone" label="Notifications Sent" value={stats?.total_notifications_sent ?? 0} color="bg-blue-500" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line chart */}
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
          <h2 className="text-xs sm:text-sm font-heading text-foreground mb-4">Subscriber Growth</h2>
          {growth.length === 0 ? (
            <p className="text-xs text-foreground/50 text-center py-12">No data yet</p>
          ) : (
            <div className="w-full min-w-0">
              <ChartContainer config={{ count: { label: 'Subscribers', color: '#3b82f6' } }}>
                <LineChart data={growth} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#80808080" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={30} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </div>
          )}
        </div>

        {/* Pie chart */}
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
          <h2 className="text-xs sm:text-sm font-heading text-foreground mb-4">Active vs Expired</h2>
          {!stats || (stats.total_subscribers === 0 && pieData.every(d => d.value === 0)) ? (
            <p className="text-xs text-foreground/50 text-center py-12">No subscribers yet</p>
          ) : (
            <div className="w-full flex flex-col items-center">
              <div className="w-full max-w-[260px]">
                <ChartContainer config={{ active: { label: 'Active', color: '#5cb85c' }, expired: { label: 'Expired', color: '#d9534f' } }}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={55}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} stroke="var(--color-border)" strokeWidth={2} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
              </div>
              <div className="flex items-center gap-6 mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-[#5cb85c] border border-border" />
                  <span className="text-xs text-foreground/60">Active</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-[#d9534f] border border-border" />
                  <span className="text-xs text-foreground/60">Expired</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
          <h2 className="text-xs sm:text-sm font-heading text-foreground mb-3">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/notifications"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow no-underline hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
            >
              <Icon name="megaphone" className="text-sm" />
              Send Notification
            </Link>
            <Link
              href="/admin/subscribers"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-heading text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow no-underline hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
            >
              <Icon name="smartphone" className="text-sm" />
              Manage Subscribers
            </Link>
            <button
              onClick={handleDeploy}
              disabled={deploying}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-heading text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-shadow cursor-pointer"
            >
              {deploying ? <Icon name="loader" className="text-sm animate-spin" /> : <Icon name="refresh" className="text-sm" />}
              {deploying ? 'Rebuilding...' : 'Rebuild Site'}
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
          <h2 className="text-sm font-heading text-foreground mb-3">Recent Activity</h2>
          {activity.length === 0 ? (
            <p className="text-xs text-foreground/50 text-center py-6">No activity yet</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-auto">
              {activity.slice(0, 8).map((act) => (
                <div key={act.id} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0">
                  <div className="flex items-center gap-2">
                    <ActivityIcon action={act.action} />
                    <span className="text-xs font-base text-foreground/70 capitalize">{act.action.replace(/_/g, ' ')}</span>
                  </div>
                  <span className="text-[10px] text-foreground/40">{formatDate(act.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-base ${color} border-2 border-border flex items-center justify-center shrink-0`}>
          <Icon name={icon} className="text-main-foreground text-base sm:text-xl" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl sm:text-3xl font-heading text-foreground m-0">{value}</p>
          <p className="text-[11px] sm:text-xs font-base text-foreground/60 m-0 truncate">{label}</p>
        </div>
      </div>
    </div>
  );
}

function ActivityIcon({ action }: { action: string }) {
  const map: Record<string, string> = {
    login: 'user',
    logout: 'x',
    send_notification: 'megaphone',
    first_admin_seeded: 'rocket',
  };
  const icon = map[action] || 'history';
  return <Icon name={icon} className="text-sm text-foreground/50" />;
}
