'use client';

import Link from 'next/link';
import Icon from '@/lib/icons';

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-xl font-heading text-foreground mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-base bg-main border-2 border-border flex items-center justify-center">
              <Icon name="megaphone" className="text-main-foreground text-lg" />
            </div>
            <div>
              <p className="text-2xl font-heading text-foreground m-0">--</p>
              <p className="text-xs font-base text-foreground/60 m-0">Notifications Sent</p>
            </div>
          </div>
          <Link
            href="/admin/notifications"
            className="text-xs font-base text-main no-underline hover:underline"
          >
            Send a notification →
          </Link>
        </div>
      </div>
    </div>
  );
}
