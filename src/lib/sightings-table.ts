import { pool } from "@/db";

// The sightings table is new. Create it on first use so the live database gets it
// without a manual migration. Additive only: nothing existing is changed.
let ready: Promise<void> | null = null;

export function ensureSightingsTable(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.sightings (
          id serial PRIMARY KEY,
          person_id integer NOT NULL REFERENCES public.lost_persons(id) ON DELETE CASCADE,
          seen_at varchar(40),
          location varchar(240) NOT NULL,
          details text NOT NULL,
          reporter_name varchar(160),
          reporter_contact varchar(255),
          created_at timestamptz NOT NULL DEFAULT now()
        )`);
      await pool.query(
        "CREATE INDEX IF NOT EXISTS sightings_person_idx ON public.sightings (person_id)"
      );
      await pool.query("ALTER TABLE public.sightings ENABLE ROW LEVEL SECURITY");
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}
