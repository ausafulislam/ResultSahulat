'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getMarqueeTexts, updateMarqueeTexts } from '@/app/actions';
import Icon from '@/lib/icons';

export default function AdminAnnouncements() {
  const [texts, setTexts] = useState<string[]>(['']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMarqueeTexts().then((data) => {
      setTexts(data.length > 0 ? data : ['']);
      setLoading(false);
    });
  }, []);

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
      toast.success('Marquee updated');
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
    <div className="max-w-2xl mx-auto">
      <h1 className="text-lg sm:text-xl font-heading text-foreground mb-6">Marquee Announcements</h1>

      <form onSubmit={handleSave} className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6 space-y-4">
        <p className="text-xs font-base text-foreground/50 mb-1">
          Each line is a separate scrolling announcement in the &quot;Latest&quot; marquee.
        </p>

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
