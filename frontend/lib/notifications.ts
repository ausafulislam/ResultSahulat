'use client';

import { subscribeUser } from '@/app/actions';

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

export async function ensurePushSubscription(): Promise<boolean> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return false;
  }

  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) return true;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return false;

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) return false;

    const newSub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidKey),
    });

    const serializedSub = JSON.parse(JSON.stringify(newSub));
    await subscribeUser(serializedSub);
    return true;
  } catch {
    return false;
  }
}
