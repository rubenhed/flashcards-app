-- Add email column
alter table profiles add column email text;

-- Update trigger to include email
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Backfill existing profiles with email from auth.users
update profiles
set email = auth.users.email
from auth.users
where profiles.id = auth.users.id;
