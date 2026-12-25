import { pool } from "@/db";
import { SIGHTINGS_DDL } from "./sightings-ddl";

// The sightings table is new. Create it on first use so the live database gets it
// without a manual migration. Additive only: nothing existing is changed.
let ready: Promise<void> | null = null;

export function ensureSightingsTable(): Promise<void> {
  if (!ready) {
    ready = pool
      .query(SIGHTINGS_DDL)
      .then(() => undefined)
      .catch((err) => {
        ready = null;
        throw err;
      });
  }
  return ready;
}
