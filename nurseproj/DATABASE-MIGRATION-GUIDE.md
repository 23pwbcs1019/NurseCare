# Database Migration Guide

## Current state
The project supplies one cumulative PostgreSQL schema at `database/schema.sql`. It uses `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, and drop/recreate trigger patterns intended to make repeated application safe for the included schema. There is no versioned migration runner, migration ledger, or downgrade script in v1.3.0.

## Fresh installation
```sh
createdb nursecare
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/schema.sql
```
The schema enables `pgcrypto` for UUID generation and seeds the four application roles. Review required extension privileges with the database administrator.

## Existing installation
1. Take and verify a database backup.
2. Test the schema against a restored staging copy first.
3. Review the SQL diff and expected locking/DDL behavior for your PostgreSQL version.
4. Apply the full schema with `psql ... -v ON_ERROR_STOP=1` during a controlled maintenance window.
5. Verify tables, indexes, triggers, and application health.

## Repeatability and safety
The included DDL is largely idempotent, but that is not equivalent to a fully managed migration system. It does not record migration versions, guarantee zero downtime, or provide automatic rollback. Unique-index creation can fail if existing data violates uniqueness. Resolve duplicates deliberately; never delete clinical records simply to force a migration. Use transactions where PostgreSQL permits and maintain tested backups.

## Backup and restore
Use `scripts/backup.sh` / `scripts/backup.ps1` and `scripts/restore.sh` / `scripts/restore.ps1`. Protect backup files and the backup passphrase separately. A successful dump command is not a verified restore: periodically restore into an isolated database and validate row counts and application health. See `KNOWN-LIMITATIONS.md`.

## Upgrade to v1.4.0
For an existing v1.3.x database, apply the additive migration while connected to the NurseCare database:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/001_v1_4_account_workflows.sql
```

The migration creates the staff-registration approval queue and one-time password-reset token table. Back up the database before applying migrations. The base `database/schema.sql` also includes these objects for fresh installations.
