-- Imtihon Battle: Realtime authorization for private battle channels.
-- Run once in the Supabase SQL editor (Realtime → Settings: turn OFF "Allow public access").
-- Browsers join `battle:<code>` with a JWT from /api/battle/<code>/realtime, signed with the
-- project's JWT secret (SUPABASE_JWT_SECRET) and carrying the claim {"battle": "<code>"}.
-- Only the server (service role) broadcasts; browsers may receive and track presence.

alter table realtime.messages enable row level security;

drop policy if exists "battle members receive" on realtime.messages;
create policy "battle members receive"
  on realtime.messages for select
  to authenticated
  using (
    realtime.topic() = 'battle:' || (auth.jwt() ->> 'battle')
    and realtime.messages.extension in ('broadcast', 'presence')
  );

drop policy if exists "battle members track presence" on realtime.messages;
create policy "battle members track presence"
  on realtime.messages for insert
  to authenticated
  with check (
    realtime.topic() = 'battle:' || (auth.jwt() ->> 'battle')
    and realtime.messages.extension = 'presence'
  );
