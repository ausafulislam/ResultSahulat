'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

export default function UpdatePrompt() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let registration: ServiceWorkerRegistration | null = null;

    async function register() {
      try {
        registration = await navigator.serviceWorker.register('/sw.js', {
          updateViaCache: 'none',
        });

        registration.addEventListener('updatefound', () => {
          const installing = registration?.installing;
          if (!installing) return;

          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              toast('New update available', {
                description: 'Tap Refresh to get the latest version',
                action: {
                  label: 'Refresh',
                  onClick: () => {
                    installing.postMessage({ type: 'SKIP_WAITING' });
                    navigator.serviceWorker.addEventListener('controllerchange', () => {
                      window.location.reload();
                    }, { once: true });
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
