-- ─────────────────────────────────────────────────────────────────────────────
-- Roster — Initial Schema
-- Migration: 001_initial_schema.sql
-- Run via: supabase db push  OR  paste into Supabase SQL editor
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "citext";

-- ─── ENUMS ───────────────────────────────────────────────────────────────────

create type instructor_theme as enum ('cream', 'bone', 'paper', 'smoke', 'noir');
create type instructor_plan as enum ('free', 'pro');
create type class_status as enum ('draft', 'published', 'cancelled');
create type class_level as enum ('all', 'beginner', 'intermediate', 'advanced', 'open');
create type booking_status as enum ('booked', 'cancelled', 'no_show', 'attended', 'walkin');
create type payment_status as enum ('paid_card', 'paid_cash', 'paid_zelle', 'paid_venmo', 'comp', 'unpaid', 'pack');
create type payment_method as enum ('stripe', 'cash', 'zelle', 'venmo', 'comp');
create type payment_record_status as enum ('pending', 'succeeded', 'refunded', 'failed');
create type pack_kind as enum ('pack', 'unlimited_month', 'workshop');
create type promo_kind as enum ('percent', 'amount');
create type promo_applies_to as enum ('all', 'class', 'tagged');
create type refund_policy as enum ('refund', 'credit', 'none');

-- ─── INSTRUCTORS ─────────────────────────────────────────────────────────────

create table instructors (
  id                        uuid primary key references auth.users(id) on delete cascade,
  handle                    citext unique not null,
  display_name              text not null,
  bio                       text,
  avatar_url                text,
  banner_url                text,
  theme                     instructor_theme not null default 'cream',
  social                    jsonb default '{}',
  timezone                  text not null default 'America/Los_Angeles',
  default_currency          text not null default 'usd',
  stripe_account_id         text,
  stripe_charges_enabled    boolean not null default false,
  cancellation_policy_hours int not null default 12,
  refund_policy             refund_policy not null default 'credit',
  plan                      instructor_plan not null default 'free',
  plan_period_end           timestamptz,
  stripe_customer_id        text,
  stripe_subscription_id    text,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),

  constraint handle_format check (handle ~ '^[a-z0-9_-]{3,30}$')
);

-- Reserved handles that cannot be claimed
create table reserved_handles (
  handle citext primary key
);

insert into reserved_handles (handle) values
  ('admin'), ('api'), ('dashboard'), ('login'), ('signup'), ('logout'),
  ('pricing'), ('about'), ('legal'), ('blog'), ('help'), ('support'),
  ('roster'), ('app'), ('www'), ('mail'), ('static'), ('assets'),
  ('my'), ('settings'), ('billing'), ('payouts'), ('classes'), ('students'),
  ('payments'), ('packs'), ('promos'), ('notifications'), ('cron');

-- ─── CLASSES ─────────────────────────────────────────────────────────────────

create table classes (
  id                  uuid primary key default uuid_generate_v4(),
  instructor_id       uuid not null references instructors(id) on delete cascade,
  title               text not null,
  slug                text not null,
  description         text,
  level               class_level not null default 'all',
  location_name       text,
  location_address    text,
  location_url        text,
  starts_at           timestamptz not null,
  ends_at             timestamptz,
  timezone            text not null default 'America/Los_Angeles',
  capacity            int not null default 20,
  cover_image_url     text,
  tags                text[] not null default '{}',
  recurrence_group_id uuid,
  status              class_status not null default 'draft',
  waitlist_enabled    boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint capacity_positive check (capacity > 0),
  unique (instructor_id, slug, starts_at)
);

create index idx_classes_instructor_starts on classes(instructor_id, starts_at);
create index idx_classes_status on classes(status);
create index idx_classes_recurrence on classes(recurrence_group_id) where recurrence_group_id is not null;

-- ─── TICKET TYPES ────────────────────────────────────────────────────────────

create table ticket_types (
  id                    uuid primary key default uuid_generate_v4(),
  class_id              uuid not null references classes(id) on delete cascade,
  name                  text not null,
  price_cents           int not null default 0,
  capacity_per_purchase int not null default 1,
  sort_order            int not null default 0,
  created_at            timestamptz not null default now(),

  constraint price_non_negative check (price_cents >= 0),
  constraint capacity_per_purchase_positive check (capacity_per_purchase > 0)
);

create index idx_ticket_types_class on ticket_types(class_id);

-- ─── PACKS ───────────────────────────────────────────────────────────────────

create table packs (
  id               uuid primary key default uuid_generate_v4(),
  instructor_id    uuid not null references instructors(id) on delete cascade,
  name             text not null,
  kind             pack_kind not null default 'pack',
  credits          int,  -- null = unlimited
  price_cents      int not null,
  applies_to       text not null default 'all' check (applies_to in ('all', 'tagged')),
  applicable_tags  text[] not null default '{}',
  active           boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),

  constraint price_positive check (price_cents > 0)
);

create index idx_packs_instructor on packs(instructor_id, active);

-- ─── STUDENTS ────────────────────────────────────────────────────────────────

create table students (
  id           uuid primary key default uuid_generate_v4(),
  email        citext unique not null,
  name         text not null,
  phone        text,
  auth_user_id uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_students_email on students(email);
create index idx_students_auth_user on students(auth_user_id) where auth_user_id is not null;

-- ─── STUDENT CREDITS ─────────────────────────────────────────────────────────

create table student_credits (
  id                 uuid primary key default uuid_generate_v4(),
  student_id         uuid not null references students(id) on delete cascade,
  instructor_id      uuid not null references instructors(id) on delete cascade,
  pack_id            uuid not null references packs(id),
  credits_remaining  int,  -- null = unlimited
  unlimited_until    timestamptz,
  purchased_at       timestamptz not null default now(),
  source_payment_id  uuid
);

create index idx_student_credits_student on student_credits(student_id, instructor_id);

-- ─── BOOKINGS ────────────────────────────────────────────────────────────────

create table bookings (
  id                   uuid primary key default uuid_generate_v4(),
  class_id             uuid not null references classes(id) on delete cascade,
  ticket_type_id       uuid not null references ticket_types(id),
  student_id           uuid not null references students(id),
  guest_of_booking_id  uuid references bookings(id) on delete cascade,
  status               booking_status not null default 'booked',
  checked_in_at        timestamptz,
  amount_cents         int not null default 0,
  currency             text not null default 'usd',
  payment_status       payment_status not null default 'unpaid',
  payment_id           uuid,
  promo_code_id        uuid,
  created_at           timestamptz not null default now(),
  cancelled_at         timestamptz,
  cancellation_reason  text,

  -- Prevent double-booking (one booking per student per class, excluding guests)
  unique (class_id, student_id)
);

create index idx_bookings_class on bookings(class_id, status);
create index idx_bookings_student on bookings(student_id);
create index idx_bookings_payment on bookings(payment_id) where payment_id is not null;

-- ─── PAYMENTS ────────────────────────────────────────────────────────────────

create table payments (
  id                        uuid primary key default uuid_generate_v4(),
  instructor_id             uuid not null references instructors(id),
  student_id                uuid not null references students(id),
  class_id                  uuid references classes(id) on delete set null,
  amount_cents              int not null,
  currency                  text not null default 'usd',
  method                    payment_method not null,
  stripe_payment_intent_id  text,
  stripe_charge_id          text,
  application_fee_cents     int not null default 0,
  status                    payment_record_status not null default 'pending',
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index idx_payments_instructor on payments(instructor_id, created_at desc);
create index idx_payments_student on payments(student_id);
create index idx_payments_stripe_pi on payments(stripe_payment_intent_id) where stripe_payment_intent_id is not null;

-- ─── PROMO CODES ─────────────────────────────────────────────────────────────

create table promo_codes (
  id            uuid primary key default uuid_generate_v4(),
  instructor_id uuid not null references instructors(id) on delete cascade,
  code          citext not null,
  kind          promo_kind not null,
  value         int not null,  -- percent (0-100) or cents
  applies_to    promo_applies_to not null default 'all',
  class_id      uuid references classes(id) on delete cascade,
  tags          text[] not null default '{}',
  max_uses      int,
  uses          int not null default 0,
  starts_at     timestamptz,
  expires_at    timestamptz,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),

  unique (instructor_id, code)
);

create index idx_promo_codes_instructor on promo_codes(instructor_id, active);

-- ─── WAITLIST ────────────────────────────────────────────────────────────────

create table waitlist_entries (
  id           uuid primary key default uuid_generate_v4(),
  class_id     uuid not null references classes(id) on delete cascade,
  student_id   uuid not null references students(id) on delete cascade,
  joined_at    timestamptz not null default now(),
  notified_at  timestamptz,

  unique (class_id, student_id)
);

create index idx_waitlist_class on waitlist_entries(class_id, joined_at);

-- ─── NOTIFICATION LOG ────────────────────────────────────────────────────────

create table notification_log (
  id            uuid primary key default uuid_generate_v4(),
  kind          text not null,
  target_email  text,
  target_phone  text,
  booking_id    uuid references bookings(id) on delete set null,
  sent_at       timestamptz not null default now(),
  status        text not null default 'sent'
);

create index idx_notification_log_booking on notification_log(booking_id) where booking_id is not null;

-- ─── USAGE COUNTERS ──────────────────────────────────────────────────────────

create table usage_counters (
  instructor_id  uuid not null references instructors(id) on delete cascade,
  year_month     text not null,  -- 'YYYY-MM'
  classes_count  int not null default 0,

  primary key (instructor_id, year_month)
);

-- ─── UPDATED_AT TRIGGER ──────────────────────────────────────────────────────

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger instructors_updated_at before update on instructors
  for each row execute function update_updated_at();

create trigger classes_updated_at before update on classes
  for each row execute function update_updated_at();

create trigger packs_updated_at before update on packs
  for each row execute function update_updated_at();

create trigger students_updated_at before update on students
  for each row execute function update_updated_at();

create trigger payments_updated_at before update on payments
  for each row execute function update_updated_at();

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────────────────────

alter table instructors enable row level security;
alter table classes enable row level security;
alter table ticket_types enable row level security;
alter table packs enable row level security;
alter table students enable row level security;
alter table student_credits enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table promo_codes enable row level security;
alter table waitlist_entries enable row level security;
alter table notification_log enable row level security;
alter table usage_counters enable row level security;

-- Instructors: public can read limited profile fields; instructor can read/update own row
create policy "Public can read instructor profiles"
  on instructors for select
  using (true);

create policy "Instructor can update own profile"
  on instructors for update
  using (auth.uid() = id);

-- Classes: public can read published classes; instructor manages own
create policy "Public can read published classes"
  on classes for select
  using (status = 'published' or instructor_id = auth.uid());

create policy "Instructor manages own classes"
  on classes for all
  using (instructor_id = auth.uid());

-- Ticket types: public can read (needed for booking page)
create policy "Public can read ticket types"
  on ticket_types for select
  using (true);

create policy "Instructor manages own ticket types"
  on ticket_types for all
  using (
    exists (
      select 1 from classes c
      where c.id = ticket_types.class_id
        and c.instructor_id = auth.uid()
    )
  );

-- Packs: public can read active packs
create policy "Public can read active packs"
  on packs for select
  using (active = true or instructor_id = auth.uid());

create policy "Instructor manages own packs"
  on packs for all
  using (instructor_id = auth.uid());

-- Bookings: instructor sees all bookings for their classes; students see own
create policy "Instructor sees own class bookings"
  on bookings for select
  using (
    exists (
      select 1 from classes c
      where c.id = bookings.class_id
        and c.instructor_id = auth.uid()
    )
  );

create policy "Instructor manages bookings for own classes"
  on bookings for all
  using (
    exists (
      select 1 from classes c
      where c.id = bookings.class_id
        and c.instructor_id = auth.uid()
    )
  );

-- Payments: instructor sees own
create policy "Instructor sees own payments"
  on payments for all
  using (instructor_id = auth.uid());

-- Promo codes: instructor manages own
create policy "Instructor manages own promo codes"
  on promo_codes for all
  using (instructor_id = auth.uid());

-- Waitlist: instructor manages
create policy "Instructor manages waitlist"
  on waitlist_entries for all
  using (
    exists (
      select 1 from classes c
      where c.id = waitlist_entries.class_id
        and c.instructor_id = auth.uid()
    )
  );

-- Usage counters: instructor sees own
create policy "Instructor sees own usage"
  on usage_counters for select
  using (instructor_id = auth.uid());

-- ─── FUNCTION: increment usage counter ───────────────────────────────────────

create or replace function increment_class_usage(p_instructor_id uuid, p_year_month text)
returns void as $$
begin
  insert into usage_counters (instructor_id, year_month, classes_count)
  values (p_instructor_id, p_year_month, 1)
  on conflict (instructor_id, year_month)
  do update set classes_count = usage_counters.classes_count + 1;
end;
$$ language plpgsql security definer;

-- ─── FUNCTION: get available spots ───────────────────────────────────────────

create or replace function get_available_spots(p_class_id uuid)
returns int as $$
declare
  v_capacity int;
  v_booked int;
begin
  select capacity into v_capacity from classes where id = p_class_id;
  
  select coalesce(sum(tt.capacity_per_purchase), 0) into v_booked
  from bookings b
  join ticket_types tt on tt.id = b.ticket_type_id
  where b.class_id = p_class_id
    and b.status not in ('cancelled');
  
  return greatest(0, v_capacity - v_booked);
end;
$$ language plpgsql stable;
