create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique,
  role text not null default 'player' check (role in ('player', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  mode text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  category text not null,
  prompt text not null,
  answer_type text not null check (answer_type in ('choice', 'numeric', 'text')),
  choices jsonb not null default '[]',
  correct_answer text not null,
  explanation text not null,
  ai_correct_answer text,
  ai_wrong_variations jsonb not null default '[]',
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  mode text not null,
  difficulty text not null,
  total_questions int not null,
  duration_seconds int not null,
  score int not null default 0,
  accuracy numeric(5,2) not null default 0,
  hallucinations_caught int not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists answers (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  question_id uuid not null references questions(id),
  ai_answer text not null,
  ai_confidence numeric(5,2) not null,
  ai_was_correct boolean not null,
  player_decision text not null check (player_decision in ('trust', 'challenge')),
  player_answer text,
  is_correct boolean not null,
  points_awarded int not null default 0,
  answered_at timestamptz not null default now()
);

create table if not exists achievements (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null,
  threshold int not null,
  metric text not null
);

create table if not exists user_achievements (
  user_id uuid not null references users(id) on delete cascade,
  achievement_id uuid not null references achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  game_id uuid references games(id) on delete cascade,
  period text not null check (period in ('daily', 'weekly', 'all_time', 'event')),
  score int not null,
  accuracy numeric(5,2) not null,
  hallucinations_caught int not null,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  access_code text unique not null,
  duration_seconds int not null default 180,
  no_signup_required boolean not null default true,
  created_at timestamptz not null default now()
);
