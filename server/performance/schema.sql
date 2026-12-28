-- Apply dealership_entitlements.sql first. Run as DB admin in staging.
CREATE SCHEMA IF NOT EXISTS performance;
REVOKE ALL ON SCHEMA performance FROM PUBLIC;
CREATE TABLE IF NOT EXISTS performance.workspaces(
  location_id uuid PRIMARY KEY REFERENCES dealership.locations(id),
  state jsonb NOT NULL CHECK(jsonb_typeof(state)='object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS performance.invites(
  hash text PRIMARY KEY,
  location_id uuid NOT NULL REFERENCES performance.workspaces(location_id),
  invitation_id uuid NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS performance.rate_limits(
  user_id uuid NOT NULL,
  minute timestamptz NOT NULL,
  count int NOT NULL CHECK(count>=1),
  PRIMARY KEY(user_id,minute)
);
CREATE TABLE IF NOT EXISTS performance.ai_sessions(
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  location_id uuid NOT NULL REFERENCES performance.workspaces(location_id),
  module_id int NOT NULL,
  task_id uuid,
  difficulty text NOT NULL CHECK(difficulty IN ('standard','challenge')),
  scenario jsonb NOT NULL,
  context jsonb NOT NULL,
  messages jsonb NOT NULL DEFAULT '[]',
  status text NOT NULL CHECK(status IN ('open','scored','expired')),
  outcome text NOT NULL DEFAULT 'ongoing' CHECK(outcome IN ('ongoing','closed','walked_away','next_step','turn_limit')),
  report jsonb,
  pending uuid,
  pending_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now()+interval '24 hours'
);
CREATE TABLE IF NOT EXISTS performance.ai_requests(
  user_id uuid NOT NULL,
  id uuid NOT NULL,
  location_id uuid NOT NULL,
  session_id uuid NOT NULL,
  action text NOT NULL CHECK(action IN ('start','turn','grade','script','objection','personal')),
  request_hash text NOT NULL,
  status text NOT NULL CHECK(status IN ('pending','done','failed')),
  cost_micro bigint NOT NULL CHECK(cost_micro>=0),
  actual_input int,
  actual_output int,
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,id)
);
CREATE INDEX IF NOT EXISTS perf_ai_requests_period ON performance.ai_requests(created_at);
CREATE INDEX IF NOT EXISTS perf_ai_requests_owner ON performance.ai_requests(user_id,created_at);
REVOKE ALL ON ALL TABLES IN SCHEMA performance FROM PUBLIC;
-- No browser grants. Use a separate restricted runtime role, with SELECT on
-- dealership.locations, performance_licenses, members, performance_seats,
-- academy_enrollments and required invite assignment mutation privileges.
-- Grant EXECUTE on selected dealership functions only to trusted server.
-- Runtime role needs SELECT/INSERT/UPDATE/DELETE on performance tables.
