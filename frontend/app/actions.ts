'use server';

import webpush from 'web-push';
import { Pool } from 'pg';

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT || 'mailto:ausafdev@gmail.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

export async function subscribeUser(sub: PushSubscriptionJSON) {
  try {
    const client = await getPool().connect();
    await client.query(
      `INSERT INTO push_subscriptions (endpoint, keys_auth, keys_p256dh)
       VALUES ($1, $2, $3)
       ON CONFLICT (endpoint) DO NOTHING`,
      [sub.endpoint, sub.keys?.auth || '', sub.keys?.p256dh || '']
    );
    client.release();
    return { success: true };
  } catch (error) {
    console.error('Failed to subscribe user:', error);
    return { success: false, error: 'Failed to save subscription' };
  }
}

export async function unsubscribeUser(endpoint: string) {
  try {
    const client = await getPool().connect();
    await client.query(
      'DELETE FROM push_subscriptions WHERE endpoint = $1',
      [endpoint]
    );
    client.release();
    return { success: true };
  } catch (error) {
    console.error('Failed to unsubscribe user:', error);
    return { success: false, error: 'Failed to remove subscription' };
  }
}

export async function sendNotification(
  title: string,
  body: string,
  icon?: string
) {
  const apiKey = process.env.ADMIN_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'Server not configured for push' };
  }

  try {
    const client = await getPool().connect();
    const result = await client.query(
      'SELECT endpoint, keys_auth, keys_p256dh FROM push_subscriptions'
    );
    client.release();

    let sent = 0;
    let failed = 0;
    const payload = JSON.stringify({
      title,
      body,
      icon: icon || '/favicon/web-app-manifest-192x192.png',
      badge: '/favicon/web-app-manifest-192x192.png',
      vibrate: [100, 50, 100],
    });

    const deadEndpoints: string[] = [];

    for (const row of result.rows) {
      try {
        await webpush.sendNotification(
          {
            endpoint: row.endpoint,
            keys: { p256dh: row.keys_p256dh, auth: row.keys_auth },
          },
          payload
        );
        sent++;
      } catch (err) {
        const webpushErr = err as { statusCode?: number };
        if (webpushErr.statusCode === 410 || webpushErr.statusCode === 404) {
          deadEndpoints.push(row.endpoint);
        }
        failed++;
      }
    }

    if (deadEndpoints.length > 0) {
      const cleanup = await getPool().connect();
      await cleanup.query(
        'DELETE FROM push_subscriptions WHERE endpoint = ANY($1)',
        [deadEndpoints]
      );
      cleanup.release();
    }

    return { success: true, sent, failed, cleaned: deadEndpoints.length };
  } catch (error) {
    console.error('Failed to send notifications:', error);
    return { success: false, error: 'Failed to send notifications' };
  }
}
