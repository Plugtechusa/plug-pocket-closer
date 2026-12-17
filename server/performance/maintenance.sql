-- Daily staging task. Score summaries are retained in workspace; transcript
-- replay/result payload and session transcript expire after 24 hours.
BEGIN;
SELECT pg_advisory_xact_lock(71284399);
UPDATE performance.ai_requests SET status='failed' WHERE status='pending' AND created_at<now()-interval '2 minutes';
UPDATE performance.ai_requests SET response=NULL WHERE created_at<now()-interval '24 hours' AND response IS NOT NULL;
DELETE FROM performance.ai_sessions WHERE expires_at<now();
DELETE FROM performance.ai_requests WHERE created_at<now()-interval '90 days';
DELETE FROM performance.invites WHERE expires_at<now();
DELETE FROM performance.rate_limits WHERE minute<now()-interval '1 day';
-- Full workspace score, message and playbook retention/deletion policies must
-- be applied separately based on owner-approved retention and backup policy.
COMMIT;
