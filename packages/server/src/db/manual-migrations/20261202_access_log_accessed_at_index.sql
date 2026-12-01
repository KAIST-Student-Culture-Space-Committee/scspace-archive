-- Apply once to the target database before deploying the updated server.
-- Speeds up the access log list (ORDER BY accessed_at DESC) and the daily
-- purge of records older than the retention period (WHERE accessed_at < ...).
CREATE INDEX `access_log_accessed_at_idx` ON `access_log` (`accessed_at`);
