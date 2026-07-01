'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { getResultPdfs, saveResultPdfs, type GazetteEntry } from '@/app/actions';
import Icon from '@/lib/icons';

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const emptyEntry = (): GazetteEntry => ({ id: '', classNum: 10, year: String(new Date().getFullYear()), title: '', pdfUrl: '' });

export default function AdminGazettes() {
  const [entries, setEntries] = useState<GazetteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<GazetteEntry | null>(null);

  const load = useCallback(() => {
    getResultPdfs().then((data) => {
      setEntries(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function persistToDb(updated: GazetteEntry[]) {
    setSaving(true);
    const res = await saveResultPdfs(updated);
    setSaving(false);
    if (res.success) {
      toast.success('Gazettes saved');
    } else {
      toast.error('Failed to save', { description: res.error });
    }
  }

  async function handleEditSave() {
    if (!editing) return;
    if (!editing.title.trim() || !editing.pdfUrl.trim()) {
      toast.error('Title and PDF URL are required');
      return;
    }
    const updated: GazetteEntry[] = !editing.id
      ? [...entries, { ...editing, id: genId() }]
      : entries.map(e => e.id === editing.id ? { ...editing } : e);
    setEntries(updated);
    setEditing(null);
    await persistToDb(updated);
  }

  function handleAdd() {
    setEditing(emptyEntry());
  }

  function handleEdit(entry: GazetteEntry) {
    setEditing({ ...entry });
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this gazette entry?')) return;
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    await persistToDb(updated);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Icon name="loader" className="animate-spin text-2xl text-main" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Gazettes</h1>
          <p className="text-sm text-foreground/60 font-base mt-1">Manage official gazette PDF links for each class and year</p>
        </div>
        <button onClick={handleAdd} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none cursor-pointer">
          <Icon name="plus" /> Add Entry
        </button>
      </div>

      {entries.length === 0 && !editing ? (
        <div className="text-center py-16 text-foreground/60 font-base">
          <Icon name="fileText" className="text-4xl mx-auto mb-3 opacity-40" />
          <p>No gazette entries yet. Click &quot;Add Entry&quot; to create one.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry) => (
            <div key={entry.id} className="bg-background rounded-base p-4 border-2 border-border flex items-start sm:items-center gap-3 sm:gap-5">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-heading text-foreground">
                  Class {entry.classNum} &middot; {entry.year} &middot; {entry.title}
                </div>
                <div className="text-xs text-foreground/50 font-base mt-0.5 truncate">{entry.pdfUrl}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => handleEdit(entry)} className="p-2 rounded-base bg-background border-2 border-border cursor-pointer hover:bg-secondary-background transition-colors" title="Edit">
                  <Icon name="pencil" className="text-sm" />
                </button>
                <button onClick={() => handleDelete(entry.id)} disabled={saving} className="p-2 rounded-base bg-background border-2 border-border cursor-pointer hover:bg-secondary-background transition-colors" title="Delete">
                  <Icon name="trash" className="text-sm" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4" onClick={() => setEditing(null)}>
          <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-heading text-foreground mb-4">{editing.id ? 'Edit Entry' : 'Add Entry'}</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-heading text-foreground mb-1.5 block">Class</label>
                <div className="flex gap-2">
                {[9, 10, 11, 12].map(c => (
                  <button key={c} onClick={() => setEditing({ ...editing, classNum: c })}
                    className={`px-4 py-2 text-sm font-base rounded-base border-2 border-border cursor-pointer transition-colors ${editing.classNum === c ? 'bg-main text-main-foreground' : 'bg-background text-foreground'}`}
                  >{c}</button>
                ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-heading text-foreground mb-1.5 block">Year</label>
                <input type="number" value={editing.year} onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="w-full px-3 py-2 bg-background border-2 border-border rounded-base text-sm font-base text-foreground outline-none" />
              </div>
              <div>
                <label className="text-xs font-heading text-foreground mb-1.5 block">Title</label>
                <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. SSC-II Annual Examination 2026"
                  className="w-full px-3 py-2 bg-background border-2 border-border rounded-base text-sm font-base text-foreground outline-none" />
              </div>
              <div>
                <label className="text-xs font-heading text-foreground mb-1.5 block">PDF URL</label>
                <input type="url" value={editing.pdfUrl} onChange={(e) => setEditing({ ...editing, pdfUrl: e.target.value })}
                  placeholder="https://www.bsek.edu.pk/gazette/2026/ssc2.pdf"
                  className="w-full px-3 py-2 bg-background border-2 border-border rounded-base text-sm font-base text-foreground outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setEditing(null)} disabled={saving} className="px-4 py-2 text-sm font-base bg-background border-2 border-border rounded-base cursor-pointer disabled:opacity-50">Cancel</button>
              <button onClick={handleEditSave} disabled={saving} className="px-4 py-2 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base cursor-pointer disabled:opacity-50">
                {saving ? <Icon name="loader" className="animate-spin" /> : null}
                {saving ? ' Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
