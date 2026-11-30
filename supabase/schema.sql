-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
create table if not exists site_content (
  id   int primary key,
  data jsonb not null
);

create table if not exists enquiries (
  id      bigint generated always as identity primary key,
  name    text not null,
  email   text not null,
  company text not null default '',
  service text not null default '',
  message text not null,
  at      text not null
);

create table if not exists sessions (
  id         text primary key,
  expires_at bigint not null
);

-- Lock the tables: with RLS on and no policies, the public (anon) key can read
-- nothing. The website's server uses the secret service key, which bypasses RLS.
alter table site_content enable row level security;
alter table enquiries    enable row level security;
alter table sessions     enable row level security;

-- Let the server's secret key (service_role) use the tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.site_content, public.enquiries, public.sessions to service_role;
grant usage, select on all sequences in schema public to service_role;
