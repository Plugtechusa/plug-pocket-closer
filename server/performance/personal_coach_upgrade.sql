-- Apply once to the staging database before deploying the new service.
-- No data deletion or additional grants. All prior ledger actions stay valid.
BEGIN;
ALTER TABLE performance.ai_requests DROP CONSTRAINT IF EXISTS ai_requests_action_check;
ALTER TABLE performance.ai_requests ADD CONSTRAINT ai_requests_action_check CHECK(action IN ('start','turn','grade','script','objection','personal'));
COMMIT;
