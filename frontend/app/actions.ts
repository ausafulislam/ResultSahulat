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

// ───────── Push subscription ─────────

export async function subscribeUser(sub: PushSubscriptionJSON) {
  try {
    const client = await getPool().connect();
    await client.query(
      `INSERT INTO push_subscriptions (endpoint, keys_auth, keys_p256dh, status, created_at)
       VALUES ($1, $2, $3, 'active', NOW())
       ON CONFLICT (endpoint) DO UPDATE SET status = 'active', last_failed_at = NULL`,
      [sub.endpoint, sub.keys?.auth || '', sub.keys?.p256dh || '']
    );
    client.release();
    return { success: true };
  } catch (error) {
    console.error('Failed to subscribe user:', error);
    return { success: false, error: 'Failed to save subscription' };
  }
}

export async function checkSubscription(endpoint: string) {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      'SELECT status FROM push_subscriptions WHERE endpoint = $1',
      [endpoint]
    );
    client.release();
    if (result.rows.length === 0) return { active: false };
    return { active: result.rows[0].status === 'active' };
  } catch (error) {
    console.error('Failed to check subscription:', error);
    return { active: false, error: 'Failed to check subscription' };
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

// ───────── Send notification ─────────

export async function sendNotification(opts: {
  title: string;
  body: string;
  icon?: string;
  image?: string;
  badge?: string;
  clickUrl?: string;
  actionViewIcon?: string;
  actionDismissIcon?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
}) {
  const { title, body, icon, image, badge, clickUrl, actionViewIcon, actionDismissIcon, tag, requireInteraction, silent } = opts;
  const apiKey = process.env.ADMIN_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'Server not configured for push' };
  }

  try {
    const client = await getPool().connect();
    const result = await client.query(
      'SELECT endpoint, keys_auth, keys_p256dh FROM push_subscriptions WHERE status = $1',
      ['active']
    );
    client.release();

    let sent = 0;
    let failed = 0;
    const payload: Record<string, unknown> = {
      title,
      body,
      icon: icon || '/favicon/web-app-manifest-192x192.png',
      badge: badge || '/favicon/badge-72x72.png',
      vibrate: [200, 100, 200, 100, 200],
      data: {
        url: clickUrl || '/',
        dateOfArrival: Date.now(),
      },
      actions: [
        { action: 'view', title: 'View Details', icon: actionViewIcon || '/favicon/action-view.png' },
        { action: 'dismiss', title: 'Dismiss', icon: actionDismissIcon || '/favicon/action-close.png' },
      ],
      renotify: true,
      timestamp: Date.now(),
    };
    if (image) payload.image = image;
    if (tag) payload.tag = tag;
    payload.requireInteraction = requireInteraction ?? true;
    payload.silent = silent ?? false;

    const payloadStr = JSON.stringify(payload);
    const deadEndpoints: string[] = [];

    for (const row of result.rows) {
      try {
        await webpush.sendNotification(
          {
            endpoint: row.endpoint,
            keys: { p256dh: row.keys_p256dh, auth: row.keys_auth },
          },
          payloadStr,
          {
            headers: { Urgency: 'high' },
            TTL: 0,
          }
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
        `UPDATE push_subscriptions SET status = 'expired', last_failed_at = NOW() WHERE endpoint = ANY($1)`,
        [deadEndpoints]
      );
      cleanup.release();
    }

    // Log to notification_log
    const logClient = await getPool().connect();
    await logClient.query(
      `INSERT INTO notification_log (title, body, sent_count, failed_count, cleaned_count, sent_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [title, body, sent, failed, deadEndpoints.length, 'admin']
    );
    logClient.release();

    // Log to admin_activity
    const actClient = await getPool().connect();
    await actClient.query(
      `INSERT INTO admin_activity (username, action, details)
       VALUES ($1, $2, $3)`,
      ['admin', 'send_notification', JSON.stringify({ title, sent, failed, cleaned: deadEndpoints.length })]
    );
    actClient.release();

    return { success: true, sent, failed, cleaned: deadEndpoints.length };
  } catch (error) {
    console.error('Failed to send notifications:', error);
    return { success: false, error: 'Failed to send notifications' };
  }
}

// ───────── Dashboard stats ─────────

export async function getDashboardStats() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM push_subscriptions) AS total_subscribers,
        (SELECT COUNT(*) FROM push_subscriptions WHERE status = 'active') AS active_subscribers,
        (SELECT COUNT(*) FROM push_subscriptions WHERE status = 'expired') AS expired_subscribers,
        (SELECT COUNT(*) FROM notification_log) AS total_notifications_sent
    `);
    client.release();
    return result.rows[0];
  } catch (error) {
    console.error('Failed to get dashboard stats:', error);
    return null;
  }
}

export async function getSubscriberGrowth() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT DATE(created_at) AS date, COUNT(*) AS count
      FROM push_subscriptions
      WHERE created_at IS NOT NULL
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    client.release();
    return result.rows;
  } catch (error) {
    console.error('Failed to get subscriber growth:', error);
    return [];
  }
}

export async function getNotificationHistory() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT id, title, body, sent_count, failed_count, cleaned_count, sent_by, sent_at
      FROM notification_log
      ORDER BY sent_at DESC
      LIMIT 50
    `);
    client.release();
    return result.rows;
  } catch (error) {
    console.error('Failed to get notification history:', error);
    return [];
  }
}

export async function getRecentActivity() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT id, username, action, details, created_at
      FROM admin_activity
      ORDER BY created_at DESC
      LIMIT 20
    `);
    client.release();
    return result.rows;
  } catch (error) {
    console.error('Failed to get recent activity:', error);
    return [];
  }
}

export async function getSubscribers() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT endpoint, status, created_at, last_failed_at
      FROM push_subscriptions
      ORDER BY created_at DESC
    `);
    client.release();
    return result.rows;
  } catch (error) {
    console.error('Failed to get subscribers:', error);
    return [];
  }
}

export async function deleteSubscriber(endpoint: string) {
  try {
    const client = await getPool().connect();
    await client.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
    client.release();
    return { success: true };
  } catch (error) {
    console.error('Failed to delete subscriber:', error);
    return { success: false, error: 'Failed to delete subscriber' };
  }
}

// ───────── Activity log ─────────

export async function getAllActivity() {
  try {
    const client = await getPool().connect();
    const result = await client.query(`
      SELECT id, username, action, details, created_at
      FROM admin_activity
      ORDER BY created_at DESC
      LIMIT 1000
    `);
    client.release();
    return result.rows.map((r: { id: number; username: string; action: string; details: string | null; created_at: Date | string }) => ({
      id: r.id,
      username: r.username,
      action: r.action,
      details: r.details,
      created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    }));
  } catch (error) {
    console.error('Failed to get activity:', error);
    return [];
  }
}

export async function deleteActivity(id: number) {
  try {
    const client = await getPool().connect();
    await client.query('DELETE FROM admin_activity WHERE id = $1', [id]);
    client.release();
    return { success: true };
  } catch (error) {
    console.error('Failed to delete activity:', error);
    return { success: false, error: 'Failed to delete activity' };
  }
}

export async function clearAllActivity() {
  try {
    const client = await getPool().connect();
    const result = await client.query('DELETE FROM admin_activity');
    client.release();
    return { success: true, deleted: result.rowCount };
  } catch (error) {
    console.error('Failed to clear activity:', error);
    return { success: false, error: 'Failed to clear activity log' };
  }
}

export async function deleteActivitiesByDate(date: string) {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      'DELETE FROM admin_activity WHERE DATE(created_at) = $1',
      [date]
    );
    client.release();
    return { success: true, deleted: result.rowCount };
  } catch (error) {
    console.error('Failed to delete activities by date:', error);
    return { success: false, error: 'Failed to delete activities' };
  }
}

export async function cleanExpiredSubscribers() {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      "DELETE FROM push_subscriptions WHERE status = 'expired'"
    );
    client.release();
    return { success: true, deleted: result.rowCount };
  } catch (error) {
    console.error('Failed to clean expired subscribers:', error);
    return { success: false, error: 'Failed to clean expired subscribers' };
  }
}

// ───────── Marquee announcements ─────────

export async function getMarqueeTexts(): Promise<string[]> {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      "SELECT value FROM site_config WHERE key = 'marquee_texts'"
    );
    client.release();
    if (result.rows.length === 0) return [];
    return JSON.parse(result.rows[0].value) as string[];
  } catch (error) {
    console.error('Failed to get marquee texts:', error);
    return [];
  }
}

export async function getMarqueeStyle(): Promise<string> {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      "SELECT value FROM site_config WHERE key = 'marquee_style'"
    );
    client.release();
    if (result.rows.length === 0) return 'scroll';
    return result.rows[0].value as string;
  } catch {
    return 'scroll';
  }
}

export async function updateMarqueeTexts(texts: string[]) {
  try {
    const client = await getPool().connect();
    await client.query(
      `INSERT INTO site_config (key, value) VALUES ('marquee_texts', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1`,
      [JSON.stringify(texts)]
    );
    client.release();

    try {
      const actClient = await getPool().connect();
      await actClient.query(
        `INSERT INTO admin_activity (username, action, details) VALUES ($1, $2, $3)`,
        ['admin', 'update_marquee', JSON.stringify({ texts })]
      );
      actClient.release();
    } catch { /* ignore */ }

    if (process.env.VERCEL_DEPLOY_HOOK_URL) {
      fetch(process.env.VERCEL_DEPLOY_HOOK_URL, { method: 'POST' }).catch(() => {});
    }

    return { success: true };
  } catch (error) {
    console.error('Failed to update marquee texts:', error);
    return { success: false, error: 'Failed to update marquee texts' };
  }
}

// ───────── Official Gazette PDFs ─────────

export interface GazetteEntry {
  id: string;
  classNum: number;
  year: string;
  title: string;
  pdfUrl: string;
}

export async function getResultPdfs(): Promise<GazetteEntry[]> {
  try {
    const client = await getPool().connect();
    const result = await client.query(
      "SELECT value FROM site_config WHERE key = 'result_pdfs'"
    );
    client.release();
    if (result.rows.length === 0) return [];
    return JSON.parse(result.rows[0].value) as GazetteEntry[];
  } catch (error) {
    console.error('Failed to get result PDFs:', error);
    return [];
  }
}

export async function saveResultPdfs(pdfs: GazetteEntry[]) {
  try {
    const client = await getPool().connect();
    await client.query(
      `INSERT INTO site_config (key, value) VALUES ('result_pdfs', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1`,
      [JSON.stringify(pdfs)]
    );
    client.release();

    try {
      const actClient = await getPool().connect();
      await actClient.query(
        `INSERT INTO admin_activity (username, action, details) VALUES ($1, $2, $3)`,
        ['admin', 'update_result_pdfs', JSON.stringify({ count: pdfs.length })]
      );
      actClient.release();
    } catch { /* ignore */ }

    if (process.env.VERCEL_DEPLOY_HOOK_URL) {
      fetch(process.env.VERCEL_DEPLOY_HOOK_URL, { method: 'POST' }).catch(() => {});
    }

    return { success: true };
  } catch (error) {
    console.error('Failed to save result PDFs:', error);
    return { success: false, error: 'Failed to save result PDFs' };
  }
}

export async function updateMarqueeStyle(style: string) {
  try {
    const client = await getPool().connect();
    await client.query(
      `INSERT INTO site_config (key, value) VALUES ('marquee_style', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1`,
      [style]
    );
    client.release();

    try {
      const actClient = await getPool().connect();
      await actClient.query(
        `INSERT INTO admin_activity (username, action, details) VALUES ($1, $2, $3)`,
        ['admin', 'update_marquee_style', JSON.stringify({ style })]
      );
      actClient.release();
    } catch { /* ignore */ }

    if (process.env.VERCEL_DEPLOY_HOOK_URL) {
      fetch(process.env.VERCEL_DEPLOY_HOOK_URL, { method: 'POST' }).catch(() => {});
    }

    return { success: true };
  } catch (error) {
    console.error('Failed to update marquee style:', error);

    return { success: false, error: 'Failed to update marquee style' };
  }
}

// ───────── Vercel Deploy Hook ─────────

export async function triggerDeployHook() {
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) {
    return { success: false, error: 'VERCEL_DEPLOY_HOOK_URL not configured' };
  }

  try {
    const res = await fetch(hook, { method: 'POST' });
    if (!res.ok) {
      return { success: false, error: `Hook returned ${res.status}` };
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to trigger deploy hook' };
  }
}
