'use client';

import { useEffect, useState } from 'react';
import { getResultPdfs, type GazetteEntry } from '@/app/actions';
import Icon from '@/lib/icons';

export default function GazettesPage() {
  const [entries, setEntries] = useState<GazetteEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getResultPdfs().then((data) => {
      setEntries(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const grouped = entries.reduce<Record<number, GazetteEntry[]>>((acc, e) => {
    (acc[e.classNum] ??= []).push(e);
    return acc;
  }, {});

  if (loading) {
    return (
      <section className="pt-[98px] min-h-[60vh] flex items-center justify-center">
        <Icon name="loader" className="animate-spin text-2xl text-main" />
      </section>
    );
  }

  return (
    <section className="pt-[150px] px-5 sm:px-8 py-10 sm:py-16 max-w-[1200px] mx-auto min-h-[60vh]">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading text-foreground mb-2">Official Gazettes</h1>
      <p className="text-sm sm:text-base font-base text-foreground/60 mb-8">
        Download official gazette PDFs published by the respective boards.
      </p>

      {entries.length === 0 ? (
        <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow p-8 sm:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-base bg-background border-2 border-border flex items-center justify-center">
            <Icon name="fileText" className="text-3xl text-foreground/40" />
          </div>
          <h2 className="text-lg font-heading text-foreground mb-2">No Gazettes Available</h2>
          <p className="text-sm font-base text-foreground/60 max-w-md mx-auto">
            Official gazette PDFs have not been uploaded yet. Check back later or visit your respective board&apos;s website directly.
          </p>
          <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
            <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all no-underline cursor-pointer">
              <Icon name="arrowLeft" /> Go back
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {[9, 10, 11, 12].map((cls) => {
            const classEntries = grouped[cls];
            if (!classEntries) return null;
            const label = cls <= 10 ? `Class ${cls} (SSC)` : `Class ${cls} (HSC)`;
            return (
              <div key={cls}>
                <h2 className="text-lg sm:text-xl font-heading text-foreground mb-4 flex items-center gap-2">
                  <Icon name="graduation" className="text-main" /> {label}
                </h2>
                <div className="flex flex-col gap-3">
                  {classEntries.map((entry) => (
                    <div key={entry.id} className="bg-secondary-background rounded-base border-2 border-border shadow-shadow p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-heading text-foreground">
                          {entry.year} &middot; {entry.title}
                        </div>
                      </div>
                      <a
                        href={entry.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all shrink-0 no-underline"
                      >
                        <Icon name="download" />
                        Download Gazette
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
