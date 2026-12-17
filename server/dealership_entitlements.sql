-- Staging design for the two dealership products. Apply only after review.
-- These tables are NOT browser accessible. Supabase verified user IDs, not
-- the current mock email/localStorage, are the identities.
CREATE SCHEMA IF NOT EXISTS dealership;
REVOKE ALL ON SCHEMA dealership FROM PUBLIC;

CREATE TABLE IF NOT EXISTS dealership.locations (
  id uuid PRIMARY KEY,
  name text NOT NULL CHECK(length(name) BETWEEN 1 AND 200)
);
CREATE TABLE IF NOT EXISTS dealership.members (
  location_id uuid NOT NULL REFERENCES dealership.locations(id),
  user_id uuid NOT NULL,
  role text NOT NULL CHECK(role IN ('salesperson','manager')),
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY(location_id,user_id)
);
-- One currently effective recurring license per rooftop; do not create
-- extra subscriptions on Academy graduation. Only verified billing writes it.
CREATE TABLE IF NOT EXISTS dealership.performance_licenses (
  location_id uuid PRIMARY KEY REFERENCES dealership.locations(id),
  tier_id text NOT NULL CHECK(tier_id IN ('independent','dealership','premier','elite','custom')),
  capacity int NOT NULL CHECK(capacity>0 AND capacity<=10000),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK(ends_at>starts_at),
  status text NOT NULL CHECK(status IN ('active','inactive')),
  billing_subscription_ref text UNIQUE NOT NULL,
  CHECK((tier_id='independent' AND capacity=10)
    OR(tier_id='dealership' AND capacity=20)
    OR(tier_id='premier' AND capacity=40)
    OR(tier_id='elite' AND capacity=75)
    OR(tier_id='custom' AND capacity>0))
);
CREATE TABLE IF NOT EXISTS dealership.performance_seats (
  location_id uuid NOT NULL,
  user_id uuid NOT NULL,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(location_id,user_id),
  FOREIGN KEY(location_id,user_id) REFERENCES dealership.members(location_id,user_id)
);
-- One paid Academy enrollment is consumed by one named verified trainee.
-- Assigning a purchaser's unused enrollment starts its 90-day access clock.
-- Graduation preserves the historical credential; it never cancels a license.
CREATE TABLE IF NOT EXISTS dealership.academy_enrollments (
  id uuid PRIMARY KEY,
  location_id uuid NOT NULL REFERENCES dealership.locations(id),
  user_id uuid,
  paid_cents int NOT NULL CHECK(paid_cents>=0),
  billing_line_ref text NOT NULL UNIQUE,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  assigned_at timestamptz,
  expires_at timestamptz,
  graduated_at timestamptz,
  revoked_at timestamptz,
  FOREIGN KEY(location_id,user_id) REFERENCES dealership.members(location_id,user_id),
  CHECK((user_id IS NULL AND assigned_at IS NULL AND expires_at IS NULL AND graduated_at IS NULL)
    OR (user_id IS NOT NULL AND assigned_at IS NOT NULL AND expires_at IS NOT NULL AND expires_at>assigned_at)),
  CHECK(graduated_at IS NULL OR (graduated_at>=assigned_at AND graduated_at<=expires_at))
);
CREATE INDEX IF NOT EXISTS academy_by_member ON dealership.academy_enrollments(location_id,user_id,expires_at);
-- No security-definer elevation or public grants. Only authenticated backend
-- service roles allowed to query or execute, with verified payment/manager role.
CREATE OR REPLACE FUNCTION dealership.assign_performance_seat(p_location uuid,p_user uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE cap int;
BEGIN
  -- Serialize seat assignment per rooftop including concurrent additions.
  PERFORM 1 FROM dealership.locations WHERE id=p_location FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown location'; END IF;
  SELECT capacity INTO cap FROM dealership.performance_licenses WHERE location_id=p_location
    AND status='active' AND now()>=starts_at AND now()<ends_at;
  IF cap IS NULL THEN RAISE EXCEPTION 'No active Performance license'; END IF;
  IF NOT EXISTS(SELECT 1 FROM dealership.members WHERE location_id=p_location AND user_id=p_user AND active AND role='salesperson')
    THEN RAISE EXCEPTION 'Not an active salesperson'; END IF;
  IF EXISTS(SELECT 1 FROM dealership.performance_seats WHERE location_id=p_location AND user_id=p_user) THEN RETURN; END IF;
  IF (SELECT count(*) FROM dealership.performance_seats WHERE location_id=p_location)>=cap
    THEN RAISE EXCEPTION 'Licensed capacity reached'; END IF;
  INSERT INTO dealership.performance_seats(location_id,user_id) VALUES(p_location,p_user);
END;
$$;
CREATE OR REPLACE FUNCTION dealership.release_performance_seat(p_location uuid,p_user uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM 1 FROM dealership.locations WHERE id=p_location FOR UPDATE;
  DELETE FROM dealership.performance_seats WHERE location_id=p_location AND user_id=p_user;
END;
$$;
CREATE OR REPLACE FUNCTION dealership.assign_academy_enrollment(p_location uuid,p_enrollment uuid,p_user uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM 1 FROM dealership.locations WHERE id=p_location FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM dealership.members WHERE location_id=p_location AND user_id=p_user AND active AND role='salesperson')
    THEN RAISE EXCEPTION 'Not an active salesperson'; END IF;
  UPDATE dealership.academy_enrollments SET user_id=p_user,assigned_at=now(),expires_at=now()+interval '90 days'
    WHERE id=p_enrollment AND location_id=p_location AND user_id IS NULL AND revoked_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Enrollment unavailable or already assigned'; END IF;
END;
$$;
CREATE OR REPLACE FUNCTION dealership.coach_access(p_location uuid,p_user uuid)
RETURNS TABLE(academy boolean,performance boolean) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
 SELECT EXISTS(SELECT 1 FROM dealership.members m JOIN dealership.academy_enrollments a USING(location_id,user_id)
     WHERE m.location_id=p_location AND m.user_id=p_user AND m.active AND m.role='salesperson' AND a.revoked_at IS NULL
       AND a.graduated_at IS NULL AND a.assigned_at<=now() AND a.expires_at>now()),
 EXISTS(SELECT 1 FROM dealership.members m JOIN dealership.performance_seats s USING(location_id,user_id)
     JOIN dealership.performance_licenses l USING(location_id)
     WHERE m.location_id=p_location AND m.user_id=p_user AND m.active AND m.role='salesperson' AND l.status='active'
       AND l.starts_at<=now() AND l.ends_at>now());
$$;
REVOKE ALL ON ALL TABLES IN SCHEMA dealership FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA dealership FROM PUBLIC;
-- Explicitly grant the limited server roles required by later integration only.
-- For license downgrade, backend must lock location and release excess seats
-- before reducing capacity. Deactivation must release the seat in the same
-- transaction. No client-supplied discount, identity, graduation or price.
-- Do not grant direct table mutation to browser roles.
