import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.set('admin_session', '', { maxAge: 0, path: '/admin' });

    const client = await pool.connect();
    await client.query(
      'INSERT INTO admin_activity (username, action) VALUES ($1, $2)',
      ['admin', 'logout']
    );
    client.release();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
