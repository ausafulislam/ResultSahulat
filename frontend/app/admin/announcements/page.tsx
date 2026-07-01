'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  getMarqueeTexts, updateMarqueeTexts,
  getMarqueeStyle, updateMarqueeStyle,
  getMarqueeTemplates, updateMarqueeTemplates,
} from '@/app/actions';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import Icon from '@/lib/icons';

const DEFAULT_TEMPLATES = [
  { id: 'new-results', label: 'New Results', texts: ['✅ Class 10 (Gen Sci) 2026 Results Available!', 'Check your result now on ResultSahulat'] },
  { id: 'subscribe', label: 'Subscribe Reminder', texts: ['🔔 Subscribe for instant result alerts', 'Get notified when your result is announced'] },
  { id: 'maintenance', label: 'Maintenance', texts: ['🛠️ Site under maintenance', "We'll be back shortly"] },
  { id: 'holiday', label: 'Holiday', texts: ['🎉 Holiday Announcement', 'Offices will remain closed'] },
  { id: 'custom', label: 'Custom', texts: [''] },
];

const STYLES = [
  { id: 'scroll', label: 'Scroll', icon: 'arrowRight' },
  { id: 'fade', label: 'Fade', icon: 'zap' },
  { id: 'blink', label: 'Blink', icon: 'eye' },
  { id: 'typewriter', label: 'Typewriter', icon: 'settings' },
  { id: 'slide', label: 'Slide', icon: 'arrowRight' },
  { id: 'glow', label: 'Glow', icon: 'zap' },
  { id: 'static', label: 'Static', icon: 'hash' },
];

export default function AdminAnnouncements() {
  const [texts, setTexts] = useState<string[]>(['']);
  const [style, setStyle] = useState('scroll');
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      getMarqueeTexts(),
      getMarqueeStyle(),
      getMarqueeTemplates(),
    ]).then(([t, s, tmpls]) => {
      setTexts(t.length > 0 ? t : ['']);
      if (s) setStyle(s);
      if (tmpls) setTemplates(tmpls);
      setLoading(false);
    });
  }, []);

  function applyTemplate(id: string) {
    const tpl = templates.find((t: { id: string }) => t.id === id);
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

    const [r1, r2] = await Promise.all([
      updateMarqueeTexts(filtered),
      updateMarqueeStyle(style),
    ]);

    setSaving(false);
    if (r1.success && r2.success) {
      toast.success('Marquee saved');
    } else {
      toast.error(r1.error || r2.error || 'Failed to save');
    }
  }

  async function handleSaveTemplates() {
    const res = await updateMarqueeTemplates(templates);
    if (res.success) {
      toast.success('Templates saved');
    } else {
      toast.error(res.error || 'Failed to save templates');
    }
  }

  function updateTemplate(id: string, field: string, value: string | string[]) {
    setTemplates((prev: typeof DEFAULT_TEMPLATES) =>
      prev.map((t: { id: string; label: string; texts: string[] }) =>
        t.id === id ? { ...t, [field]: value } : t
      )
    );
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

      {/* Animation Style Picker */}
      <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
        <p className="text-xs font-heading text-foreground/70 mb-3 uppercase tracking-wide">Animation Style</p>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStyle(s.id)}
              className={`flex flex-col items-center gap-1 px-2 py-3 rounded-base text-xs font-base border-2 cursor-pointer transition-all ${
                style === s.id
                  ? 'bg-main text-main-foreground border-border shadow-shadow'
                  : 'bg-secondary-background text-foreground border-border hover:shadow-shadow'
              }`}
            >
              <Icon name={s.icon} className="text-base" />
              {s.label}
            </button>
          ))}
        </div>
        {/* Live preview */}
        <div className="mt-4 bg-main text-main-foreground rounded-base border-2 border-border overflow-hidden px-4 py-2.5 text-sm">
          <div className={`marquee-${style} ${style === 'scroll' || style === 'static' ? '' : 'justify-center'}`}>
            {style === 'scroll' ? (
              <>
                {texts.filter(Boolean).map((t, i) => (
                  <span key={i} className="flex items-center gap-4 shrink-0 px-2">{t}<span className="opacity-50">&bull;</span></span>
                ))}
                {texts.filter(Boolean).map((t, i) => (
                  <span key={`dup-${i}`} className="flex items-center gap-4 shrink-0 px-2">{t}<span className="opacity-50">&bull;</span></span>
                ))}
              </>
            ) : style === 'static' ? (
              texts.filter(Boolean).map((t, i) => (
                <span key={i} className="flex items-center gap-4 shrink-0 px-2">{t}{i < texts.filter(Boolean).length - 1 ? <span className="opacity-50">&bull;</span> : null}</span>
              ))
            ) : (
              <span>{texts.filter(Boolean)[0] || 'Preview'}</span>
            )}
          </div>
        </div>
      </div>

      {/* Content + Templates */}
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
              {templates.map((tpl: { id: string; label: string }) => (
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

      {/* Edit Templates */}
      <div className="bg-background border-2 border-border rounded-base shadow-shadow p-4 sm:p-6">
        <details className="group">
          <summary className="flex items-center gap-2 cursor-pointer list-none text-xs font-heading text-foreground/70 uppercase tracking-wide">
            <Icon name="chevronDown" className="text-sm text-foreground/30 transition-transform group-open:rotate-180" />
            Edit Templates
          </summary>
          <div className="mt-4 space-y-4">
            {templates.map((tpl: { id: string; label: string; texts: string[] }) => (
              <div key={tpl.id} className="bg-secondary-background border-2 border-border rounded-base p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tpl.label}
                    onChange={(e) => updateTemplate(tpl.id, 'label', e.target.value)}
                    className="flex-1 h-8 px-2 text-xs font-base text-foreground bg-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                    placeholder="Template label"
                  />
                </div>
                {tpl.texts.map((t: string, ti: number) => (
                  <input
                    key={ti}
                    type="text"
                    value={t}
                    onChange={(e) => {
                      const next = [...tpl.texts];
                      next[ti] = e.target.value;
                      updateTemplate(tpl.id, 'texts', next);
                    }}
                    className="w-full h-8 px-2 text-xs font-base text-foreground bg-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                    placeholder={`Text ${ti + 1}`}
                  />
                ))}
              </div>
            ))}
            <button
              type="button"
              onClick={handleSaveTemplates}
              className="flex items-center justify-center gap-2 w-full h-9 text-xs font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
            >
              <Icon name="download" className="text-xs" /> Save Templates
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}
