-- Private owner authorization and append-only administration worklist.
-- No automatic owner assignment; apply separately from granting a verified user.
CREATE SCHEMA IF NOT EXISTS platform;
REVOKE ALL ON SCHEMA platform FROM PUBLIC;
CREATE TABLE IF NOT EXISTS platform.owners(
 user_id uuid PRIMARY KEY, active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS platform.actions(
 id uuid PRIMARY KEY, actor_id uuid NOT NULL REFERENCES platform.owners(user_id),
 kind text NOT NULL CHECK(kind IN ('review','case_open','case_status')),
 target_id uuid NOT NULL, details jsonb NOT NULL CHECK(jsonb_typeof(details)='object' AND octet_length(details::text)<=8000),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS owner_review_once ON platform.actions(target_id) WHERE kind='review';
CREATE INDEX IF NOT EXISTS owner_action_target ON platform.actions(target_id,created_at);
ALTER TABLE platform.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.actions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA platform FROM PUBLIC;
DO $migration$
BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON SCHEMA platform FROM anon; REVOKE ALL ON ALL TABLES IN SCHEMA platform FROM anon; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON SCHEMA platform FROM authenticated; REVOKE ALL ON ALL TABLES IN SCHEMA platform FROM authenticated; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='pocket_closer_runtime') THEN
  GRANT USAGE ON SCHEMA platform TO pocket_closer_runtime;
  REVOKE ALL ON ALL TABLES IN SCHEMA platform FROM pocket_closer_runtime;
  GRANT SELECT(user_id,active) ON platform.owners TO pocket_closer_runtime;
  GRANT SELECT, INSERT(id,actor_id,kind,target_id,details) ON platform.actions TO pocket_closer_runtime;
  CREATE POLICY platform_owner_lookup ON platform.owners FOR SELECT TO pocket_closer_runtime USING(true);
  CREATE POLICY platform_action_read ON platform.actions FOR SELECT TO pocket_closer_runtime USING(true);
  CREATE POLICY platform_action_insert ON platform.actions FOR INSERT TO pocket_closer_runtime
   WITH CHECK(EXISTS(SELECT 1 FROM platform.owners o WHERE o.user_id=actor_id AND o.active));
 END IF;
END $migration$;
