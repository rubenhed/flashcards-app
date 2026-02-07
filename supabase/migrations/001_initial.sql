-- Profiles table (extends auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Decks table
create table decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Cards table
create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid references decks(id) on delete cascade not null,
  front text not null,
  back text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Card progress table (spaced repetition)
create table card_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  card_id uuid references cards(id) on delete cascade not null,
  ease_factor real default 2.5,
  interval integer default 0,
  next_review_at timestamptz default now(),
  last_reviewed_at timestamptz,
  review_count integer default 0,
  unique(user_id, card_id)
);

-- Indexes
create index decks_user_id_idx on decks(user_id);
create index cards_deck_id_idx on cards(deck_id);
create index card_progress_user_id_idx on card_progress(user_id);
create index card_progress_next_review_idx on card_progress(user_id, next_review_at);

-- Enable RLS
alter table profiles enable row level security;
alter table decks enable row level security;
alter table cards enable row level security;
alter table card_progress enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- Decks policies
create policy "Users can view own decks"
  on decks for select
  using (auth.uid() = user_id);

create policy "Users can create own decks"
  on decks for insert
  with check (auth.uid() = user_id);

create policy "Users can update own decks"
  on decks for update
  using (auth.uid() = user_id);

create policy "Users can delete own decks"
  on decks for delete
  using (auth.uid() = user_id);

-- Cards policies (through deck ownership)
create policy "Users can view cards in own decks"
  on cards for select
  using (exists (
    select 1 from decks where decks.id = cards.deck_id and decks.user_id = auth.uid()
  ));

create policy "Users can create cards in own decks"
  on cards for insert
  with check (exists (
    select 1 from decks where decks.id = cards.deck_id and decks.user_id = auth.uid()
  ));

create policy "Users can update cards in own decks"
  on cards for update
  using (exists (
    select 1 from decks where decks.id = cards.deck_id and decks.user_id = auth.uid()
  ));

create policy "Users can delete cards in own decks"
  on cards for delete
  using (exists (
    select 1 from decks where decks.id = cards.deck_id and decks.user_id = auth.uid()
  ));

-- Card progress policies
create policy "Users can view own progress"
  on card_progress for select
  using (auth.uid() = user_id);

create policy "Users can create own progress"
  on card_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on card_progress for update
  using (auth.uid() = user_id);

create policy "Users can delete own progress"
  on card_progress for delete
  using (auth.uid() = user_id);
