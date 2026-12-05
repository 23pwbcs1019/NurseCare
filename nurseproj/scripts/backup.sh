#!/usr/bin/env bash
set -euo pipefail

# Run from a trusted host with pg_dump + OpenSSL installed.
: "${DATABASE_URL:?Set DATABASE_URL}"
: "${BACKUP_ENCRYPTION_PASSPHRASE:?Set BACKUP_ENCRYPTION_PASSPHRASE in the environment}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
RAW="$BACKUP_DIR/nursecare-$STAMP.dump"
OUT="$BACKUP_DIR/nursecare-$STAMP.dump.enc"
trap 'rm -f "$RAW"' EXIT
pg_dump "$DATABASE_URL" --format=custom --no-owner --no-acl --file="$RAW"
openssl enc -aes-256-cbc -salt -pbkdf2 -iter 250000 -in "$RAW" -out "$OUT" -pass env:BACKUP_ENCRYPTION_PASSPHRASE
chmod 600 "$OUT"
(cd "$(dirname "$OUT")" && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256")
printf 'Encrypted backup created: %s\n' "$OUT"
