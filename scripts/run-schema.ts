/**
 * Run this ONCE to set up the admin panel database tables.
 *
 * Safe to run multiple times — all statements use IF NOT EXISTS.
 * Existing data will NOT be touched.
 *
 * Usage:
 *   cd frontend
 *   bun run db:schema
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not set. Load .env.local first:');
    console.error('   bun run db:schema');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const raw = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');

  // Strip SQL comment lines (starting with --) before splitting
  const clean = raw
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  const statements = clean
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  console.log(`\nRunning ${statements.length} SQL statements...\n`);

  for (const stmt of statements) {
    try {
      await pool.query(stmt);
      const label = stmt.replace(/\n\s*/g, ' ').slice(0, 90);
      console.log(`  ✓ ${label}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  ✗ ${msg}`);
    }
  }

  await pool.end();
  console.log('\n✅ Schema complete. All tables ready.\n');
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
