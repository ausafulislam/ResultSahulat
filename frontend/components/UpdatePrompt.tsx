'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

export default function UpdatePrompt() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    async function register() {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', {
          updateViaCache: 'none',
        });

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;

          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              const worker = reg.waiting || installing;

              toast('New update available', {
                description: 'Tap Refresh to get the latest version',
                action: {
                  label: 'Refresh',
                  onClick: () => {
                    navigator.serviceWorker.addEventListener('controllerchange', () => {
                      window.location.reload();
                    }, { once: true });
                    worker.postMessage({ type: 'SKIP_WAITING' });
                  },
                },
                duration: Infinity,
              });
            }
          });
        });
      } catch {
        /* SW registration failed — no update prompt */
      }
    }

    register();
  }, []);

  return null;
}
