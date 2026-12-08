create table mfa_verified_sessions (
  session_id uuid primary key,
  employee_id uuid not null references employees(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index mfa_verified_sessions_expires_at_idx on mfa_verified_sessions(expires_at);

alter table mfa_verified_sessions enable row level security;
