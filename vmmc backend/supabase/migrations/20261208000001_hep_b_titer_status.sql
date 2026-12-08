alter table immunizations
  add column if not exists titer_status text;

alter table immunizations
  drop constraint if exists immunizations_titer_status_check;

alter table immunizations
  add constraint immunizations_titer_status_check
  check (titer_status is null or titer_status in ('REACTIVE','NON_REACTIVE'));
