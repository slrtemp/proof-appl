const { PGlite } = require("@electric-sql/pglite");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const { test } = require("node:test");

test("demo imports are idempotent and do not overwrite existing ships or rest days", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated;
      create table public.profiles(id uuid primary key, timezone text not null);
      create table public.ships(id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id), body text not null, category text not null, shipped_on date not null, unique(user_id, shipped_on));
      create table public.rest_days(user_id uuid not null, rest_on date not null);
      insert into public.profiles values ('00000000-0000-0000-0000-000000000001','UTC'), ('00000000-0000-0000-0000-000000000002','UTC');
    `);
    const migration = readFileSync(join(__dirname, "..", "supabase", "migrations", "20261223_weekly_recap_demo_import.sql"), "utf8");
    await db.exec(migration);
    await db.exec(migration);
    await db.exec("set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false)");
    const sql = "select (public.import_demo_ship('10000000-0000-4000-8000-000000000001', 'My demo', 'Design')).*";
    const first = (await db.query(sql)).rows[0];
    const second = (await db.query(sql)).rows[0];
    assert.equal(first.id, second.id);
    assert.equal(first.body, "My demo");
    assert.equal(first.category, "Design");
    await assert.rejects(() => db.query("select public.import_demo_ship('10000000-0000-4000-8000-000000000002', 'Other', 'Code')"), /already logged/);
    await db.exec("reset role; insert into public.rest_days values ('00000000-0000-0000-0000-000000000002', current_date); set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false)");
    await assert.rejects(() => db.query(sql), /rest day/);
  } finally {
    await db.close();
  }
});
