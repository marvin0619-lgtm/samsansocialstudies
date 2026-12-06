begin;

create table public.student_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  student_number text not null check (student_number ~ '^[0-9]{1,12}$'),
  checkpoint jsonb not null check (
    jsonb_typeof(checkpoint) = 'object'
    and checkpoint ?& array['clues','solved','escaped']
    and jsonb_typeof(checkpoint->'clues') = 'array'
    and jsonb_typeof(checkpoint->'solved') = 'array'
    and jsonb_typeof(checkpoint->'escaped') = 'boolean'
  )
);

alter table public.student_progress enable row level security;
revoke all on public.student_progress from anon, authenticated;
grant select, insert, update on public.student_progress to authenticated;

create policy "Students read their own checkpoint"
  on public.student_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Students create their own checkpoint"
  on public.student_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students update their own checkpoint"
  on public.student_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
