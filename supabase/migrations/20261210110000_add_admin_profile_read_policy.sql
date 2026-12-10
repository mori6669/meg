create policy profiles_admin_select
on public.profiles
for select
to authenticated
using ((select coalesce(auth.jwt()->'app_metadata'->>'meg_role','')) = 'admin');
