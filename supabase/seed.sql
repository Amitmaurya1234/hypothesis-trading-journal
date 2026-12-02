-- Seed standard enums/reference data
insert into public.workspaces (name, timezone, base_currency)
values ('Sandbox', 'UTC', 'USD')
on conflict do nothing;

-- Ensure auth trigger is active
create or replace function public.handle_new_user()
returns trigger
security definer
set search_path = public
as $$
begin
    insert into public.profiles (user_id, full_name)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
    on conflict (user_id) do nothing;
    return new;
end;
$$ language plpgsql;
