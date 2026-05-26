'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/lib/icons';
import { sendNotification } from '@/app/actions';

export default function AdminNotifications() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    sent?: number;
    failed?: number;
    cleaned?: number;
    error?: string;
  } | null>(null);
  const router = useRouter();

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setResult(null);

    const res = await sendNotification(title, body);
    setResult(res);
    setSending(false);
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-heading text-foreground">Send Notification</h1>
        <button
          onClick={async () => {
            await fetch('/admin/api/logout', { method: 'POST' });
            router.push('/admin');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-base text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
        >
          <Icon name="x" className="text-xs" />
          Sign Out
        </button>
      </div>

      <form onSubmit={handleSend} className="flex flex-col gap-4">
        <div>
          <label htmlFor="title" className="text-sm font-base text-foreground/70 mb-1 block">
            Notification Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Site Updated!"
            className="w-full px-3 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
            required
          />
        </div>

        <div>
          <label htmlFor="body" className="text-sm font-base text-foreground/70 mb-1 block">
            Message Body
          </label>
          <textarea
            id="body"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe what's new..."
            className="w-full px-3 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors resize-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sending ? (
            <>
              <Icon name="loader" className="text-sm animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Icon name="megaphone" className="text-sm" />
              Send to All Subscribers
            </>
          )}
        </button>
      </form>

      {result && (
        <div className={`mt-6 p-4 border-2 border-border rounded-base shadow-shadow ${result.error ? 'bg-red-50' : 'bg-background'}`}>
          {result.error ? (
            <p className="text-sm font-base text-red-600 flex items-center gap-1.5">
              <Icon name="xCircle" className="text-sm" />
              {result.error}
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-heading text-foreground flex items-center gap-1.5">
                <Icon name="checkCircle" className="text-sm text-green-600" />
                Notification sent successfully
              </p>
              <div className="text-xs font-base text-foreground/60 space-y-0.5">
                <p>✅ Sent to: <strong>{result.sent}</strong> devices</p>
                <p>❌ Failed: <strong>{result.failed}</strong></p>
                {result.cleaned && result.cleaned > 0 ? (
                  <p>🧹 Expired subscriptions cleaned: <strong>{result.cleaned}</strong></p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
