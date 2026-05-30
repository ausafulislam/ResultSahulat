'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import Icon from '@/lib/icons';
import { sendNotification, getNotificationHistory } from '@/app/actions';

type HistoryItem = {
  id: number;
  title: string;
  body: string;
  sent_count: number;
  failed_count: number;
  cleaned_count: number;
  sent_by: string;
  sent_at: string;
};

type Template = {
  id: string;
  icon: string;
  label: string;
  title: string;
  body: string;
};

const TEMPLATES: Template[] = [
  {
    id: 'general',
    icon: 'megaphone',
    label: 'New Results',
    title: 'New Results Announced',
    body: 'Latest examination results have been announced! Check your results now on ResultSahulat.',
  },
  {
    id: 'class9',
    icon: 'graduation',
    label: 'Class 9 (SSC I)',
    title: 'Class 9 Results Published',
    body: 'SSC Part I (Class 9) annual examination results are now available. Check your complete result card on ResultSahulat.',
  },
  {
    id: 'class10',
    icon: 'graduation',
    label: 'Class 10 (SSC II)',
    title: 'Class 10 Results Published',
    body: 'SSC Part II (Class 10) annual examination results are now available. Check your complete result card on ResultSahulat.',
  },
  {
    id: 'class11',
    icon: 'school',
    label: 'Class 11 (HSC I)',
    title: 'Class 11 Results Published',
    body: 'HSC Part I (Class 11) annual examination results are now available. Check your complete result card on ResultSahulat.',
  },
  {
    id: 'class12',
    icon: 'school',
    label: 'Class 12 (HSC II)',
    title: 'Class 12 Results Published',
    body: 'HSC Part II (Class 12) annual examination results are now available. Check your complete result card on ResultSahulat.',
  },
  {
    id: 'reminder',
    icon: 'bell',
    label: 'Reminder',
    title: 'Check Your Result Now!',
    body: 'Have you checked your result yet? Visit ResultSahulat now to view your complete result card with marks, grades, and more.',
  },
  {
    id: 'update',
    icon: 'zap',
    label: 'System Update',
    title: 'ResultSahulat Has Been Updated',
    body: 'We have improved your experience with new features. Visit ResultSahulat to explore the latest updates and enhancements.',
  },
];

function formatDate(d: string) {
  return new Date(d).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function absoluteUrl(path: string) {
  if (typeof window === 'undefined') return path;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${window.location.origin}${path}`;
}

export default function AdminNotifications() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [iconUrl, setIconUrl] = useState('/favicon/web-app-manifest-192x192.png');
  const [badgeUrl, setBadgeUrl] = useState('/favicon/badge-128x128.png');
  const [imageUrl, setImageUrl] = useState('/og-image.png');
  const [clickUrl, setClickUrl] = useState('/');
  const [tag, setTag] = useState('');
  const [requireInteraction, setRequireInteraction] = useState(false);
  const [silent, setSilent] = useState(false);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  function applyTemplate(tpl: Template) {
    setSelectedTemplate(tpl.id);
    setTitle(tpl.title);
    setBody(tpl.body);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const res = await sendNotification({
      title,
      body,
      icon: iconUrl ? absoluteUrl(iconUrl) : undefined,
      image: imageUrl ? absoluteUrl(imageUrl) : undefined,
      badge: badgeUrl ? absoluteUrl(badgeUrl) : undefined,
      clickUrl: absoluteUrl(clickUrl),
      actionViewIcon: absoluteUrl('/favicon/action-view.png'),
      actionDismissIcon: absoluteUrl('/favicon/action-close.png'),
      tag: tag || undefined,
      requireInteraction,
      silent,
    });
    setSending(false);
    if (res.success) {
      toast.success(`Sent to ${res.sent} devices`, {
        description: `${res.failed} failed, ${res.cleaned} expired subscriptions cleaned`,
      });
      setTitle('');
      setBody('');
      setClickUrl('/');
      setBadgeUrl('/favicon/badge-128x128.png');
      setTag('');
      setRequireInteraction(false);
      setSilent(false);
      setSelectedTemplate(null);
      loadHistory();
    } else {
      toast.error(res.error || 'Failed to send notification');
    }
  }

  async function loadHistory() {
    setLoadingHistory(true);
    const data = await getNotificationHistory();
    setHistory(data);
    setLoadingHistory(false);
  }

  useEffect(() => { loadHistory(); }, []);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-0">
      <h1 className="text-lg sm:text-xl font-heading text-foreground mb-4 sm:mb-6">Notifications</h1>

      <Tabs defaultValue="send" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="send">
            <Icon name="megaphone" className="text-sm" />
            Send
          </TabsTrigger>
          <TabsTrigger value="history">
            <Icon name="history" className="text-sm" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="send">
          {/* Templates */}
          <div className="mb-4">
            <label htmlFor="template-select" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">Quick Template</label>
            <Select
              value={selectedTemplate ?? ''}
              onValueChange={(value) => {
                if (!value) {
                  setSelectedTemplate(null);
                  setTitle('');
                  setBody('');
                } else {
                  const tpl = TEMPLATES.find((t) => t.id === value);
                  if (tpl) applyTemplate(tpl);
                }
              }}
            >
              <SelectTrigger id="template-select" className="w-full h-10 px-3 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors [&_svg]:text-foreground/50">
                <SelectValue placeholder="— Select a template —" />
              </SelectTrigger>
              <SelectContent className="bg-secondary-background text-foreground border-border">
                {TEMPLATES.map((tpl) => (
                  <SelectItem key={tpl.id} value={tpl.id} className="text-foreground">{tpl.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
            <form onSubmit={handleSend} className="flex flex-col gap-4">
              <div>
                <label htmlFor="title" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                  Notification Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. New Results Announced!"
                  className="w-full h-10 px-3 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                  autoComplete="off"
                  required
                />
              </div>

              <div>
                <label htmlFor="body" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                  Message Body
                </label>
                <textarea
                  id="body"
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Describe what's new..."
                  className="w-full px-3 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors resize-none"
                  autoComplete="off"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="iconUrl" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                    Icon URL
                  </label>
                  <input
                    id="iconUrl"
                    type="text"
                    value={iconUrl}
                    onChange={(e) => setIconUrl(e.target.value)}
                    placeholder="/favicon/web-app-manifest-192x192.png"
                    className="w-full h-10 px-3 text-xs font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                    autoComplete="off"
                  />
                  <p className="text-[10px] text-foreground/40 mt-1">192×192 PNG. Left of notification.</p>
                </div>

                <div>
                  <label htmlFor="badgeUrl" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                    Badge URL
                  </label>
                  <input
                    id="badgeUrl"
                    type="text"
                    value={badgeUrl}
                    onChange={(e) => setBadgeUrl(e.target.value)}
                    placeholder="/favicon/badge-128x128.png"
                    className="w-full h-10 px-3 text-xs font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                    autoComplete="off"
                  />
                  <p className="text-[10px] text-foreground/40 mt-1">128×128 transparent PNG. Android status bar icon.</p>
                </div>

                <div>
                  <label htmlFor="imageUrl" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                    Banner Image <span className="text-foreground/30">(optional)</span>
                  </label>
                  <input
                    id="imageUrl"
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/og-image.png"
                    className="w-full h-10 px-3 text-xs font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                    autoComplete="off"
                  />
                  <p className="text-[10px] text-foreground/40 mt-1">Large banner on expanded notification.</p>
                </div>
              </div>

              {/* Advanced settings */}
              <details className="bg-secondary-background border-2 border-border rounded-base group">
                <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer list-none text-xs font-heading text-foreground/70 uppercase tracking-wide">
                  <Icon name="chevronDown" className="text-sm text-foreground/30 transition-transform group-open:rotate-180" />
                  Advanced Settings
                </summary>
                <div className="px-4 pb-4 space-y-4 border-t border-border pt-3 max-h-64 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="clickUrl" className="text-[10px] font-heading text-foreground/60 mb-1 block uppercase tracking-wide">
                        Click Target URL
                      </label>
                      <input
                        id="clickUrl"
                        type="text"
                        value={clickUrl}
                        onChange={(e) => setClickUrl(e.target.value)}
                        placeholder="/"
                        className="w-full h-9 px-3 text-xs font-base text-foreground bg-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                        autoComplete="off"
                      />
                      <p className="text-[10px] text-foreground/40 mt-1">Page to open when user clicks the notification.</p>
                    </div>
                    <div>
                      <label htmlFor="tag" className="text-[10px] font-heading text-foreground/60 mb-1 block uppercase tracking-wide">
                        Tag <span className="text-foreground/30">(optional)</span>
                      </label>
                      <input
                        id="tag"
                        type="text"
                        value={tag}
                        onChange={(e) => setTag(e.target.value)}
                        placeholder="e.g. result-announcement"
                        className="w-full h-9 px-3 text-xs font-base text-foreground bg-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                        autoComplete="off"
                      />
                      <p className="text-[10px] text-foreground/40 mt-1">Replaces previous notification with same tag (prevents spam).</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requireInteraction}
                        onChange={(e) => setRequireInteraction(e.target.checked)}
                        className="w-4 h-4 accent-main"
                      />
                      <span className="text-xs font-base text-foreground/70">Require interaction (stays on screen)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={silent}
                        onChange={(e) => setSilent(e.target.checked)}
                        className="w-4 h-4 accent-main"
                      />
                      <span className="text-xs font-base text-foreground/70">Silent (no sound)</span>
                    </label>
                  </div>
                </div>
              </details>

              <div className="bg-secondary-background border-2 border-border rounded-base p-4">
                <p className="text-xs font-heading text-foreground/50 mb-2 uppercase tracking-wide">Preview</p>
                <div className="bg-background border-2 border-border rounded-base p-3 space-y-2">
                  {imageUrl && (
                    <div className="w-full h-24 rounded-base overflow-hidden border border-border bg-secondary-background">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl} alt="banner" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={iconUrl} alt="" className="w-7 h-7 rounded-base border border-border object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    <p className="text-sm font-heading text-foreground">{title || 'Notification Title'}</p>
                  </div>
                  <p className="text-xs font-base text-foreground/70">{body || 'Message body will appear here'}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] font-base bg-main/10 text-main px-2 py-0.5 rounded-base">View Details</span>
                    <span className="text-[10px] font-base bg-foreground/10 text-foreground/60 px-2 py-0.5 rounded-base">Dismiss</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-foreground/40 pt-0.5">
                    <span>Opens: {clickUrl || '/'}</span>
                    {tag && <span>Tag: {tag}</span>}
                    {requireInteraction && <span>Persistent</span>}
                    {silent && <span>Silent</span>}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full flex items-center justify-center gap-2 h-10 text-sm font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <><Icon name="loader" className="text-sm animate-spin" /> Sending...</>
                ) : (
                  <><Icon name="megaphone" className="text-sm" /> Send to All Subscribers</>
                )}
              </button>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <div className="bg-background border-2 border-border rounded-base shadow-shadow">
            {loadingHistory ? (
              <div className="flex items-center justify-center py-12">
                <Icon name="loader" className="text-xl animate-spin text-foreground/50" />
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12">
                <Icon name="history" className="text-2xl text-foreground/20 mx-auto mb-2" />
                <p className="text-xs font-base text-foreground/50">No notifications sent yet</p>
              </div>
            ) : (
              <div className="divide-y-2 divide-border">
                {history.map((item) => (
                  <details key={item.id} className="group p-4 cursor-pointer">
                    <summary className="flex items-center justify-between gap-4 list-none">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-heading text-foreground truncate">{item.title}</p>
                        <p className="text-xs text-foreground/50 mt-0.5">{formatDate(item.sent_at)}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-base text-green-600">{item.sent_count} sent</span>
                        {item.failed_count > 0 && (
                          <span className="text-xs font-base text-red-500">{item.failed_count} failed</span>
                        )}
                        <Icon name="chevronDown" className="text-sm text-foreground/30 transition-transform group-open:rotate-180" />
                      </div>
                    </summary>
                    <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
                      <p className="text-xs font-base text-foreground/70">{item.body}</p>
                      <div className="flex gap-4 text-[10px] text-foreground/40">
                        <span>Cleaned: {item.cleaned_count}</span>
                        <span>Sent by: {item.sent_by}</span>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
