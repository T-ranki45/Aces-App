alter table public.profiles
  add column if not exists title text not null default '',
  add column if not exists website text not null default '',
  add column if not exists location text not null default '',
  add column if not exists pronouns text not null default '',
  add column if not exists status_message text not null default '',
  add column if not exists theme_color text not null default 'purple',
  add column if not exists github text not null default '',
  add column if not exists twitter text not null default '',
  add column if not exists discord text not null default '';

alter table public.profiles
  add constraint profiles_theme_color_allowed
  check (theme_color in ('cyan','purple','emerald','amber','rose'));
