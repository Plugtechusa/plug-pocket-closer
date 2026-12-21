-- Private review queue. No browser role and no application runtime UPDATE privilege.
CREATE TABLE IF NOT EXISTS commercial.dealer_applications (
 id uuid PRIMARY KEY,
 user_id uuid UNIQUE NOT NULL,
 email text NOT NULL CHECK(length(email) BETWEEN 3 AND 254),
 details jsonb NOT NULL CHECK(jsonb_typeof(details)='object' AND octet_length(details::text)<=12000),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 location_id uuid UNIQUE REFERENCES dealership.locations(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 reviewed_at timestamptz,
 review_note text,
 CHECK((status='approved')=(location_id IS NOT NULL)),
 CHECK((status='pending')=(reviewed_at IS NULL))
);
ALTER TABLE commercial.dealer_applications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON commercial.dealer_applications FROM PUBLIC;
-- Existing restricted staging backend can only INSERT pending applications
-- and SELECT them through the authenticated server's owner-scoped queries.
DO $migration$
BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON commercial.dealer_applications FROM anon; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON commercial.dealer_applications FROM authenticated; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='pocket_closer_runtime') THEN
  REVOKE ALL ON commercial.dealer_applications FROM pocket_closer_runtime;
  GRANT SELECT(id,user_id,email,details,status,location_id,created_at,reviewed_at), INSERT(id,user_id,email,details) ON commercial.dealer_applications TO pocket_closer_runtime;
  CREATE POLICY dealer_app_runtime_read ON commercial.dealer_applications FOR SELECT TO pocket_closer_runtime USING (true);
  CREATE POLICY dealer_app_runtime_insert ON commercial.dealer_applications FOR INSERT TO pocket_closer_runtime WITH CHECK (status='pending' AND location_id IS NULL AND reviewed_at IS NULL);
 END IF;
END $migration$;
