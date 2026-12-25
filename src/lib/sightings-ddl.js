// One statement, so it runs as a single transaction: all of it lands or none of it.
// The advisory lock stops two cold-starting servers from creating the table at once.
// Supabase grants new tables to anon/authenticated by default; the app reaches the
// table only through its own server, so those roles get nothing.
export const SIGHTINGS_DDL = `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('reunitefind_sightings_ddl'));

  CREATE TABLE IF NOT EXISTS public.sightings (
    id serial PRIMARY KEY,
    person_id integer NOT NULL REFERENCES public.lost_persons(id) ON DELETE CASCADE,
    seen_at varchar(40),
    location varchar(240) NOT NULL,
    details text NOT NULL,
    reporter_name varchar(160),
    reporter_contact varchar(255),
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS sightings_person_idx ON public.sightings (person_id);

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.sightings'::regclass) THEN
    ALTER TABLE public.sightings ENABLE ROW LEVEL SECURITY;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON public.sightings FROM anon;
    REVOKE ALL ON SEQUENCE public.sightings_id_seq FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON public.sightings FROM authenticated;
    REVOKE ALL ON SEQUENCE public.sightings_id_seq FROM authenticated;
  END IF;
END $$;
`;
