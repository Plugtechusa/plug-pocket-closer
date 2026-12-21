-- Apply after dealership_entitlements and performance/schema.sql.
-- Private backend only, never expose through Supabase PostgREST.
CREATE SCHEMA IF NOT EXISTS commercial;
REVOKE ALL ON SCHEMA commercial FROM PUBLIC;

CREATE TABLE IF NOT EXISTS commercial.customers (
 location_id uuid PRIMARY KEY REFERENCES dealership.locations(id),
 stripe_customer_id text UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS commercial.orders (
 id uuid PRIMARY KEY, request_id uuid UNIQUE NOT NULL,
 location_id uuid NOT NULL REFERENCES dealership.locations(id),
 user_id uuid NOT NULL,
 item text NOT NULL, mode text NOT NULL CHECK(mode IN ('payment','subscription')),
 price_id text NOT NULL, unit_cents int NOT NULL CHECK(unit_cents>0),
 quantity int NOT NULL CHECK(quantity BETWEEN 1 AND 500),
 tier_id text, capacity int,
 stripe_customer_id text,
 session_ref text UNIQUE, session_url text, subscription_ref text UNIQUE, payment_intent_ref text UNIQUE,
 state text NOT NULL CHECK(state IN ('pending','fulfilled','expired','review','refunded')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS commercial_pending_subscription ON commercial.orders(location_id)
 WHERE mode='subscription' AND state IN ('pending','review');
CREATE TABLE IF NOT EXISTS commercial.events (
 id text PRIMARY KEY, type text NOT NULL, received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS commercial.academy_invites (
 id uuid PRIMARY KEY, location_id uuid NOT NULL REFERENCES dealership.locations(id),
 enrollment_id uuid UNIQUE NOT NULL REFERENCES dealership.academy_enrollments(id),
 name text NOT NULL, email text NOT NULL, hash text UNIQUE NOT NULL,
 created_by uuid NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS commercial.academy_progress (
 enrollment_id uuid NOT NULL REFERENCES dealership.academy_enrollments(id),
 module_id int NOT NULL CHECK(module_id BETWEEN 0 AND 18),
 best_score int NOT NULL CHECK(best_score BETWEEN 0 AND 100),
 attempts int NOT NULL DEFAULT 1,
 completed_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(enrollment_id,module_id)
);
CREATE TABLE IF NOT EXISTS commercial.academy_challenges (
 id uuid PRIMARY KEY, enrollment_id uuid NOT NULL REFERENCES dealership.academy_enrollments(id),
 module_id int NOT NULL CHECK(module_id BETWEEN 1 AND 18), choice_orders jsonb NOT NULL,
 expires_at timestamptz NOT NULL, used_at timestamptz
);
REVOKE ALL ON ALL TABLES IN SCHEMA commercial FROM PUBLIC;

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
