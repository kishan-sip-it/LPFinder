// Table for counting requests per visitor (hashed IP) or per case, in fixed windows.
// One locked statement, like the sightings table: RLS on, no rights for Supabase's public roles.
export const RATE_DDL = `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('reunitefind_rate_ddl'));

  CREATE TABLE IF NOT EXISTS public.rate_limits (
    bucket varchar(160) PRIMARY KEY,
    hits integer NOT NULL,
    window_start timestamptz NOT NULL DEFAULT now()
  );

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.rate_limits'::regclass) THEN
    ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON public.rate_limits FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON public.rate_limits FROM authenticated;
  END IF;
END $$;
`;

// Count one hit; a window older than the given length starts over at 1.
export const RATE_HIT = `
INSERT INTO public.rate_limits (bucket, hits, window_start) VALUES ($1, 1, now())
ON CONFLICT (bucket) DO UPDATE SET
  hits = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN 1 ELSE rate_limits.hits + 1 END,
  window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN now() ELSE rate_limits.window_start END
RETURNING hits, extract(epoch FROM (window_start + make_interval(secs => $2) - now()))::int AS retry_after
`;

// Current count in a live window, without adding a hit.
export const RATE_PEEK = `
SELECT hits, extract(epoch FROM (window_start + make_interval(secs => $2) - now()))::int AS retry_after
FROM public.rate_limits
WHERE bucket = $1 AND window_start >= now() - make_interval(secs => $2)
`;
