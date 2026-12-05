#!/usr/bin/env bash
set -euo pipefail

# Restore is destructive to the target database. Use a separate staging DB first.
: "${DATABASE_URL:?Set DATABASE_URL to the TARGET database}"
: "${BACKUP_ENCRYPTION_PASSPHRASE:?Set BACKUP_ENCRYPTION_PASSPHRASE in the environment}"
FILE="${1:?Usage: scripts/restore.sh path/to/backup.dump.enc}"
[ -f "$FILE" ] || { echo "Backup file not found" >&2; exit 1; }
if [ "${CONFIRM_RESTORE:-}" != "YES_REPLACE_TARGET_DATABASE" ]; then
  echo "Refusing restore. Set CONFIRM_RESTORE=YES_REPLACE_TARGET_DATABASE after verifying the target." >&2
  exit 2
fi
CHECKSUM="$(dirname "$FILE")/$(basename "$FILE").sha256"
[ -f "$CHECKSUM" ] || { echo "Backup checksum file missing" >&2; exit 1; }
(cd "$(dirname "$FILE")" && sha256sum -c "$(basename "$CHECKSUM")")
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
openssl enc -d -aes-256-cbc -pbkdf2 -iter 250000 -in "$FILE" -out "$TMP" -pass env:BACKUP_ENCRYPTION_PASSPHRASE
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$DATABASE_URL" "$TMP"
echo "Restore command completed. Verify schema, row counts, and application smoke tests."
