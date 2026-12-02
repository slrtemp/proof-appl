const { PGlite } = require("@electric-sql/pglite");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const { test } = require("node:test");

test("community access, moderation and project collaboration", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to anon, authenticated;
      create table public.profiles(id uuid primary key, username text not null, full_name text not null, is_public boolean not null);
      create table public.subscriptions(user_id uuid primary key, plan text, founder_access boolean, status text, current_period_end timestamptz);
      alter table public.profiles enable row level security;
      create policy visibility on public.profiles for select using (is_public or id = auth.uid());
      create policy profile_owner_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
      grant select on public.profiles to anon, authenticated;
      grant update (username) on public.profiles to authenticated;
      insert into public.profiles values
        ('00000000-0000-0000-0000-000000000001', 'owner', 'Owner', true),
        ('00000000-0000-0000-0000-000000000002', 'privateperson', 'Private Person', false),
        ('00000000-0000-0000-0000-000000000003', 'other', 'Other', true);
    `);
    const migration = name => readFileSync(join(__dirname, "..", "supabase", "migrations", name), "utf8");
    await db.exec(migration("20261128_project_stories.sql"));
    await db.exec("insert into public.profiles values ('00000000-0000-0000-0000-000000000004', 'community', 'Community', true)");
    await assert.rejects(() => db.exec(migration("20261201_community.sql")), /reserved community route/);
    await db.exec("delete from public.profiles where username = 'community'");
    await db.exec(migration("20261201_community.sql"));
    const a = "00000000-0000-0000-0000-000000000001";
    const b = "00000000-0000-0000-0000-000000000002";
    const c = "00000000-0000-0000-0000-000000000003";
    const project = "10000000-0000-0000-0000-000000000001";
    const identity = async (role, id = "") => db.exec(`reset role; set role ${role}; select set_config('request.jwt.claim.sub', '${id}', false);`);
    const rows = async sql => (await db.query(sql)).rows;
    await identity("authenticated", a);
    await assert.rejects(() => db.exec(`update profiles set username='community' where id='${a}'`), /profiles_community_route_names/);
    assert.deepEqual((await rows("select username, full_name from community_search_people('private')"))[0], { username: "privateperson", full_name: null });
    await db.exec(`insert into projects(id,user_id,title) values ('${project}','${a}','private project')`);
    await assert.rejects(() => db.exec(`select community_invite_collaborator('${project}','${b}')`), /Connect/);
    await db.exec(`select community_request_connection('${b}')`);
    await assert.rejects(() => db.exec(`select community_request_connection('${b}')`), /unique/);
    const connection = (await rows("select id from community_connections"))[0].id;
    await assert.rejects(() => db.exec(`select community_respond_connection('${connection}',true)`), /not found/);
    await identity("authenticated", b);
    await assert.rejects(() => db.exec(`select community_request_connection('${a}')`), /unique/);
    await db.exec(`select community_respond_connection('${connection}',true)`);
    await identity("authenticated", a);
    await db.exec(`select community_invite_collaborator('${project}','${b}')`);
    await identity("authenticated", b);
    assert.equal((await rows(`select * from projects where id='${project}'`)).length, 0);
    assert.equal((await rows("select * from community_pending_project_invites()")).length, 1);
    await db.exec(`select community_respond_project_invite('${project}',true)`);
    assert.equal((await rows(`select * from projects where id='${project}'`)).length, 1);
    await db.exec(`update projects set title='edited' where id='${project}'`);
    await assert.rejects(() => db.exec(`update projects set is_public=true where id='${project}'`), /Only the project owner/);
    await db.exec(`insert into project_updates(project_id,body) values ('${project}','collaborator update')`);
    await assert.rejects(() => db.exec(`update project_updates set created_at=now() where project_id='${project}'`), /identity/);
    assert.equal((await rows(`delete from projects where id='${project}' returning id`)).length, 0);
    assert.equal((await rows(`delete from project_updates where project_id='${project}' returning id`)).length, 0);
    await identity("authenticated", c);
    assert.equal((await rows(`select * from projects where id='${project}'`)).length, 0);
    await assert.rejects(() => db.exec(`insert into project_updates(project_id,body) values ('${project}','intrusion')`));
    const group = (await rows("select id from community_groups limit 1"))[0].id;
    await assert.rejects(() => db.exec(`select community_add_post('${group}','intrusion')`), /Join/);
    await db.exec(`select community_join_group('${group}'); select community_add_post('${group}','hello')`);
    const post = (await rows("select id from community_posts"))[0].id;
    await db.exec(`select community_leave_group('${group}')`);
    assert.equal((await rows("select * from community_posts")).length, 0);
    const ownExport = (await rows("select community_export_own_data() as data"))[0].data;
    assert.equal(ownExport.posts.length, 1);
    await identity("authenticated", a);
    assert.equal((await rows("select * from community_posts")).length, 0);
    await assert.rejects(() => db.exec(`select community_report_post('${post}','Something is wrong')`), /unavailable/);
    await db.exec(`select community_join_group('${group}')`);
    for (let i = 0; i < 10; i++) await db.exec(`select community_report_post('${post}','Something is wrong')`);
    await assert.rejects(() => db.exec(`select community_report_post('${post}','Something is wrong')`), /wait/);
    await assert.rejects(() => db.exec("select * from community_reports"), /permission denied/);
    await assert.rejects(() => db.exec("select community_create_group('My group','Hello')"), /Pro/);
    await db.exec(`reset role; insert into subscriptions values ('${a}','pro',true,'active',now()+interval '1 day')`);
    await identity("authenticated", a);
    const custom = (await rows("select community_create_group('My group','Hello') as id"))[0].id;
    await identity("authenticated", b);
    await db.exec(`select community_join_group('${custom}'); select community_add_post('${custom}','hello')`);
    const customPost = (await rows(`select id from community_posts where group_id='${custom}'`))[0].id;
    await assert.rejects(() => db.exec(`select community_remove_member('${custom}','${a}')`), /Only/);
    await identity("authenticated", a);
    await db.exec(`select community_remove_post('${customPost}'); select community_remove_member('${custom}','${b}')`);
    await identity("authenticated", b);
    assert.equal((await rows(`select * from community_posts where group_id='${custom}'`)).length, 0);
    await identity("authenticated", a);
    await db.exec(`select community_remove_collaborator('${project}','${b}')`);
    await identity("authenticated", b);
    assert.equal((await rows(`select * from projects where id='${project}'`)).length, 0);
    await identity("anon");
    await assert.rejects(() => db.exec("select * from community_groups"), /permission denied/);
    assert.equal((await rows(`select * from projects where id='${project}'`)).length, 0);
  } finally {
    await db.close();
  }
});
