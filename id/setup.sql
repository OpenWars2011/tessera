-- Tessera ID – Datenbank für die Apps
-- In Supabase: SQL Editor → New query → alles einfügen → Run.
-- Die Konten selbst (E-Mail, Passwort, Name) verwaltet Supabase Auth, dafür braucht es kein SQL.

-- ---------- Zugzwang: eine Tabelle "docs" für alle Online-Daten ----------
create table if not exists public.docs (
  coll       text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  owner      uuid default auth.uid() references auth.users on delete cascade,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);
create index if not exists docs_coll_idx on public.docs (coll);

alter table public.docs enable row level security;

-- Private Daten unter "data/users/<id>" sieht und ändert nur die Person selbst.
-- Alles andere (Partien, Spieler, Clubs, Beiträge) ist für angemeldete Personen gemeinsam.
create or replace function public.docs_allowed(c text) returns boolean
language sql stable as $$
  select c not like 'data/users/%' or c = 'data/users/' || auth.uid()::text
$$;

drop policy if exists docs_read   on public.docs;
drop policy if exists docs_insert on public.docs;
drop policy if exists docs_update on public.docs;
drop policy if exists docs_delete on public.docs;
create policy docs_read   on public.docs for select to authenticated using (public.docs_allowed(coll));
create policy docs_insert on public.docs for insert to authenticated with check (public.docs_allowed(coll));
create policy docs_update on public.docs for update to authenticated using (public.docs_allowed(coll)) with check (public.docs_allowed(coll));
create policy docs_delete on public.docs for delete to authenticated
  using (public.docs_allowed(coll) and (owner = auth.uid() or coll in ('seeks', 'friendreq', '_locks', 'gamechat')));

-- Teil-Updates: neue Felder werden in das bestehende Dokument gemischt.
create or replace function public.doc_merge(p_coll text, p_id text, p_patch jsonb)
returns void language sql security invoker as $$
  insert into public.docs (coll, id, data) values (p_coll, p_id, p_patch)
  on conflict (coll, id) do update set data = public.docs.data || excluded.data, updated_at = now();
$$;
grant execute on function public.doc_merge(text, text, jsonb) to authenticated;

-- Live-Updates für Online-Partien
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
