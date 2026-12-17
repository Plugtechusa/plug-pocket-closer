-- Daily, with approved retention policy and operator monitoring. Do not remove
-- order/event identifiers needed for reconciliation and duplicate prevention.
DELETE FROM commercial.academy_invites WHERE expires_at<now();
DELETE FROM commercial.academy_challenges WHERE expires_at<now()-interval '7 days';
