-- Existing staging database only. Fresh installs already include this constraint.
BEGIN;
ALTER TABLE performance.ai_requests DROP CONSTRAINT ai_requests_action_check;
ALTER TABLE performance.ai_requests ADD CONSTRAINT ai_requests_action_check CHECK(action IN ('start','turn','grade','script','objection'));
COMMIT;
