import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(request: Request) {
  const { username, password } = await request.json();

  try {
    const client = await pool.connect();

    // Check if user exists in DB
    const userResult = await client.query(
      'SELECT id, username, password_hash, role FROM admin_users WHERE username = $1',
      [username]
    );

    // If no user found AND env vars exist → auto-seed first admin
    if (userResult.rows.length === 0) {
      const envUser = process.env.ADMIN_USERNAME;
      const envPass = process.env.ADMIN_PASSWORD;

      if (username === envUser && envPass) {
        const hash = await bcrypt.hash(envPass, 10);
        await client.query(
          'INSERT INTO admin_users (username, password_hash, role) VALUES ($1, $2, $3)',
          [username, hash, 'admin']
        );
        await client.query(
          'INSERT INTO admin_activity (username, action, details) VALUES ($1, $2, $3)',
          [username, 'first_admin_seeded', JSON.stringify({ source: 'env_auto_seed' })]
        );
      } else {
        client.release();
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
    }

    // Verify password (either existing user or just seeded)
    const user = userResult.rows[0];
    const verifyResult = user
      ? await client.query(
          'SELECT password_hash FROM admin_users WHERE username = $1',
          [username]
        )
      : await client.query(
          'SELECT password_hash FROM admin_users WHERE username = $1',
          [username]
        );

    const valid = await bcrypt.compare(password, verifyResult.rows[0].password_hash);
    if (!valid) {
      client.release();
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Log login activity
    await client.query(
      'INSERT INTO admin_activity (username, action, details) VALUES ($1, $2, $3)',
      [username, 'login', JSON.stringify({ ip: request.headers.get('x-forwarded-for') || null })]
    );

    client.release();

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('admin_session', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/admin',
      maxAge: 60 * 60 * 4,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
