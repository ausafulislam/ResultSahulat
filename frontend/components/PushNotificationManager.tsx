'use client';

import { useEffect, useState, useCallback } from 'react';
import Icon from '@/lib/icons';
import { subscribeUser, unsubscribeUser } from '@/app/actions';

type PushState = 'loading' | 'unsupported' | 'idle' | 'subscribing' | 'subscribed' | 'denied';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const uint8 = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    uint8[i] = rawData.charCodeAt(i);
  }
  return uint8;
}

export default function PushNotificationManager() {
  const [state, setState] = useState<PushState>('loading');

  useEffect(() => {
    const init = async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setState('unsupported');
        return;
      }

      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
        const sub = await reg.pushManager.getSubscription();
        setState(sub ? 'subscribed' : 'idle');
      } catch {
        setState('unsupported');
      }
    };
    init();
  }, []);

  const handleSubscribe = useCallback(async () => {
    if (Notification.permission === 'denied') {
      setState('denied');
      return;
    }

    setState('subscribing');

    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
        ),
      });

      const serializedSub = JSON.parse(JSON.stringify(sub));
      const result = await subscribeUser(serializedSub);

      if (result.success) {
        setState('subscribed');
      } else {
        setState('idle');
      }
    } catch {
      if (Notification.permission !== 'granted') {
        setState('denied');
      } else {
        setState('idle');
      }
    }
  }, []);

  const handleUnsubscribe = useCallback(async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        await unsubscribeUser(endpoint);
      }
      setState('idle');
    } catch {
      setState('idle');
    }
  }, []);

  if (state === 'loading' || state === 'unsupported') return null;

  return (
    <div className="bg-background border-2 border-border rounded-base shadow-shadow px-4 sm:px-5 py-3 sm:py-3.5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <Icon
            name={state === 'subscribed' ? 'bell' : 'bellOff'}
            className="text-lg shrink-0 text-foreground/70"
          />
          <div>
            <p className="text-sm font-heading text-foreground m-0">
              {state === 'subscribed'
                ? 'Notifications enabled'
                : state === 'denied'
                  ? 'Notifications blocked'
                  : 'Push Notifications'}
            </p>
            <p className="text-xs text-foreground/60 m-0 mt-0.5">
              {state === 'subscribed'
                ? 'You will receive updates from ResultSahulat'
                : state === 'denied'
                  ? 'Enable in your browser settings to receive updates'
                  : state === 'subscribing'
                    ? 'Requesting permission...'
                    : 'Get notified when new results are announced'}
            </p>
          </div>
        </div>

        {state === 'idle' && (
          <button
            onClick={handleSubscribe}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none shrink-0"
          >
            <Icon name="bell" className="text-sm" />
            Subscribe
          </button>
        )}

        {state === 'subscribing' && (
          <button
            disabled
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow opacity-50 cursor-not-allowed shrink-0"
          >
            <Icon name="loader" className="text-sm animate-spin" />
            Subscribing...
          </button>
        )}

        {state === 'subscribed' && (
          <button
            onClick={handleUnsubscribe}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none shrink-0"
          >
            <Icon name="bellOff" className="text-sm" />
            Unsubscribe
          </button>
        )}

        {state === 'denied' && (
          <button
            disabled
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow opacity-50 cursor-not-allowed shrink-0"
          >
            <Icon name="xCircle" className="text-sm" />
            Blocked
          </button>
        )}
      </div>
    </div>
  );
}
