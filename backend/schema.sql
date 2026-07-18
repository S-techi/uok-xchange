 -- Enable UUID generation (gives every row a unique random ID)
create extension if not exists "pgcrypto";

-- USERS
create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  university_email text unique not null,
  reg_number text,
  campus text not null check (campus in ('main', 'kericho_town', 'kapkatet')),
  verified boolean default false,
  verification_code text,
  profile_photo_url text,
  rating_avg numeric default 0,
  role text default 'comrade' check (role in ('comrade', 'campus_lead', 'admin')),
  created_at timestamptz default now()
);

-- LISTINGS
create table listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  campus text not null,
  wants_in_return text,
  photo_url text,
  photos text[],
  phone_number text,
  listing_type text default 'barter' check (listing_type in ('barter', 'sale')),
  price numeric,
  status text default 'active' check (status in ('active', 'traded', 'removed')),
  created_at timestamptz default now()
);

-- CONVERSATIONS
create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete set null,
  participant_one uuid references users(id) on delete cascade,
  participant_two uuid references users(id) on delete cascade,
  created_at timestamptz default now()
);

-- MESSAGES
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  text text not null,
  read_status boolean default false,
  created_at timestamptz default now()
);

-- RATINGS
create table ratings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  rater_id uuid references users(id) on delete cascade,
  rated_id uuid references users(id) on delete cascade,
  score int not null check (score between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

-- REPORTS
create table reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  reporter_id uuid references users(id) on delete cascade,
  reason text,
  status text default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz default now()
);