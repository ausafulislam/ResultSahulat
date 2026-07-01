'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getMarqueeTexts, updateMarqueeTexts } from '@/app/actions';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import Icon from '@/lib/icons';

const TEMPLATES = [
  { id: 'new-results', label: 'New Results', texts: ['✅ Class 10 (Gen Sci) 2026 Results Available!', 'Check your result now on ResultSahulat'] },
  { id: 'subscribe', label: 'Subscribe Reminder', texts: ['🔔 Subscribe for instant result alerts', 'Get notified when your result is announced'] },
  { id: 'maintenance', label: 'Maintenance', texts: ['🛠️ Site under maintenance', "We'll be back shortly"] },
  { id: 'holiday', label: 'Holiday', texts: ['🎉 Holiday Announcement', 'Offices will remain closed'] },
  { id: 'custom', label: 'Custom', texts: [''] },
];

export default function AdminAnnouncements() {
  const [texts, setTexts] = useState<string[]>(['']);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMarqueeTexts().then((t) => {
      setTexts(t && t.length > 0 ? t : ['']);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  function applyTemplate(id: string) {
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      setSelectedTemplate(id);
      setTexts(tpl.texts.length > 0 ? [...tpl.texts] : ['']);
    }
  }

  function updateText(index: number, value: string) {
    const next = [...texts];
    next[index] = value;
    setTexts(next);
  }

  function addLine() {
    setTexts([...texts, '']);
  }

  function removeLine(index: number) {
    if (texts.length <= 1) return;
    setTexts(texts.filter((_, i) => i !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const filtered = texts.map((t) => t.trim()).filter(Boolean);
    if (filtered.length === 0) {
      toast.error('Add at least one announcement');
      return;
    }
    setSaving(true);
    const res = await updateMarqueeTexts(filtered);
    setSaving(false);
    if (res.success) {
      toast.success('Marquee saved');
    } else {
      toast.error(res.error || 'Failed to save');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Icon name="loader" className="text-xl animate-spin text-foreground/50" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-lg sm:text-xl font-heading text-foreground">Marquee Announcements</h1>

      <form onSubmit={handleSave} className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6 space-y-4">
        <p className="text-xs font-heading text-foreground/70 mb-1 uppercase tracking-wide">Content</p>

        {/* Template selector */}
        <div className="mb-4">
          <label htmlFor="template-select" className="text-[10px] font-heading text-foreground/50 mb-1 block uppercase tracking-wide">Quick Template</label>
          <Select
            value={selectedTemplate ?? ''}
            onValueChange={(value) => {
              if (!value) { setSelectedTemplate(null); return; }
              applyTemplate(value);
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

        {texts.map((text, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => updateText(i, e.target.value)}
              placeholder="e.g. ✅ Class 10 (Gen Sci) 2026 Results Available!"
              className="flex-1 h-10 px-3 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => removeLine(i)}
              disabled={texts.length <= 1}
              className="flex items-center justify-center w-10 h-10 text-red-500 bg-red-50 border-2 border-border rounded-base cursor-pointer hover:bg-red-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              title="Remove"
            >
              <Icon name="x" className="text-sm" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addLine}
          className="flex items-center justify-center gap-2 w-full h-10 text-sm font-heading text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow cursor-pointer hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
        >
          <Icon name="plus" className="text-sm" /> Add Line
        </button>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 h-10 text-sm font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-shadow"
        >
          {saving ? (
            <><Icon name="loader" className="text-sm animate-spin" /> Saving...</>
          ) : (
            <><Icon name="megaphone" className="text-sm" /> Save Announcements</>
          )}
        </button>
      </form>
    </div>
  );
}
