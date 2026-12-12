-- SecretCircle PostgreSQL Schema for Supabase
-- Paste this entire file into the Supabase SQL Editor and run it.

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enum for party lifecycle
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'party_status') THEN
    CREATE TYPE party_status AS ENUM ('lobby', 'drawn');
  END IF;
END $$;

-- 1. Parties table
CREATE TABLE IF NOT EXISTS public.parties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  max_participants integer NOT NULL DEFAULT 4 CHECK (max_participants >= 3 AND max_participants <= 500),
  budget_text text CHECK (budget_text IS NULL OR char_length(budget_text) <= 60),
  exchange_date date,
  status party_status NOT NULL DEFAULT 'lobby',
  host_participant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Participants table
CREATE TABLE IF NOT EXISTS public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id uuid NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 40),
  pin_hash text NOT NULL,
  pin_salt text NOT NULL,
  is_host boolean NOT NULL DEFAULT false,
  has_revealed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add FK from parties.host_participant_id -> participants.id after both tables exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_parties_host_participant'
  ) THEN
    ALTER TABLE public.parties
      ADD CONSTRAINT fk_parties_host_participant
      FOREIGN KEY (host_participant_id)
      REFERENCES public.participants(id)
      ON DELETE SET NULL;
  END IF;
END $$;

-- 3. Wishlist items table (max 20 per participant)
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 120),
  category text NOT NULL DEFAULT 'Surprise Me' CHECK (
    category IN (
      'Tech',
      'Wearables',
      'Snacks/Food',
      'Room Decor',
      'Books/Games',
      'Hobby',
      'Surprise Me'
    )
  ),
  url text CHECK (url IS NULL OR char_length(url) <= 500),
  note text CHECK (note IS NULL OR char_length(note) <= 240),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Assignments table (UUID-only for Zero-Peek confidentiality)
CREATE TABLE IF NOT EXISTS public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id uuid NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
  giver_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  shortlisted_item_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_assignments_party_giver UNIQUE (party_id, giver_id),
  CONSTRAINT uq_assignments_party_receiver UNIQUE (party_id, receiver_id),
  CONSTRAINT chk_assignments_no_self CHECK (giver_id <> receiver_id),
  CONSTRAINT chk_shortlisted_is_array CHECK (jsonb_typeof(shortlisted_item_ids) = 'array')
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_parties_code ON public.parties (code);
CREATE INDEX IF NOT EXISTS idx_participants_party_id ON public.participants (party_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_party_name_ci
  ON public.participants (party_id, lower(trim(name)));
CREATE INDEX IF NOT EXISTS idx_wishlist_items_participant_sort
  ON public.wishlist_items (participant_id, sort_order, created_at);
CREATE INDEX IF NOT EXISTS idx_assignments_party_id ON public.assignments (party_id);
CREATE INDEX IF NOT EXISTS idx_assignments_giver_id ON public.assignments (giver_id);

-- DB-level enforcement: max 20 wishlist items per participant (concurrency-safe)
CREATE OR REPLACE FUNCTION public.enforce_max_wishlist_items()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  item_count integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('wishlist:' || NEW.participant_id::text));

  SELECT count(*) INTO item_count
  FROM public.wishlist_items
  WHERE participant_id = NEW.participant_id;

  IF item_count >= 20 THEN
    RAISE EXCEPTION 'Wishlist limit reached (maximum 20 items per participant)'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_max_wishlist_items ON public.wishlist_items;
CREATE TRIGGER trg_enforce_max_wishlist_items
  BEFORE INSERT ON public.wishlist_items
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_max_wishlist_items();

-- DB-level enforcement: party capacity & lobby state on participant join (concurrency-safe)
CREATE OR REPLACE FUNCTION public.enforce_party_join_rules()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  p_max integer;
  p_status party_status;
  current_count integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('party_join:' || NEW.party_id::text));

  SELECT max_participants, status
  INTO p_max, p_status
  FROM public.parties
  WHERE id = NEW.party_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Party not found'
      USING ERRCODE = 'foreign_key_violation';
  END IF;

  IF p_status <> 'lobby' THEN
    RAISE EXCEPTION 'Party draw has already completed; joins are locked'
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT count(*) INTO current_count
  FROM public.participants
  WHERE party_id = NEW.party_id;

  IF current_count >= p_max THEN
    RAISE EXCEPTION 'Party is full'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_party_join_rules ON public.participants;
CREATE TRIGGER trg_enforce_party_join_rules
  BEFORE INSERT ON public.participants
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_party_join_rules();

-- Lock down all tables with Row Level Security (only service_role bypasses RLS)
ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.parties FROM anon, authenticated;
REVOKE ALL ON public.participants FROM anon, authenticated;
REVOKE ALL ON public.wishlist_items FROM anon, authenticated;
REVOKE ALL ON public.assignments FROM anon, authenticated;
