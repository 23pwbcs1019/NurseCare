# Destructive: restore to a staging database first. Never test against production.
param([Parameter(Mandatory=$true)][string]$BackupFile)
$ErrorActionPreference = 'Stop'
if (-not $env:DATABASE_URL) { throw 'Set DATABASE_URL to the TARGET database first.' }
if (-not $env:BACKUP_ENCRYPTION_PASSPHRASE) { throw 'Set BACKUP_ENCRYPTION_PASSPHRASE first.' }
if ($env:CONFIRM_RESTORE -ne 'YES_REPLACE_TARGET_DATABASE') { throw 'Set CONFIRM_RESTORE=YES_REPLACE_TARGET_DATABASE after checking target DB.' }
if (-not (Test-Path $BackupFile)) { throw 'Backup file not found.' }
$checksumFile = "$BackupFile.sha256"
if (-not (Test-Path $checksumFile)) { throw 'Backup checksum file missing.' }
$expected = ((Get-Content $checksumFile -Raw).Trim() -split '\s+')[0]
$actual = (Get-FileHash $BackupFile -Algorithm SHA256).Hash
if ($expected -ne $actual) { throw 'Backup checksum verification failed.' }
$tmp = [IO.Path]::GetTempFileName()
try {
  $env:BACKUP_PASS_TEMP = $env:BACKUP_ENCRYPTION_PASSPHRASE
  & openssl enc -d -aes-256-cbc -pbkdf2 -iter 250000 -in $BackupFile -out $tmp -pass env:BACKUP_PASS_TEMP
  if ($LASTEXITCODE -ne 0) { throw 'Backup decryption failed; check passphrase and file.' }
  & pg_restore --clean --if-exists --no-owner --no-acl --dbname=$env:DATABASE_URL $tmp
  if ($LASTEXITCODE -ne 0) { throw 'pg_restore failed; inspect errors and verify target database.' }
  Write-Host 'Restore command completed. Verify schema, row counts, encryption keys, and application smoke tests.'
} finally {
  Remove-Item $tmp -ErrorAction SilentlyContinue
  Remove-Item Env:\BACKUP_PASS_TEMP -ErrorAction SilentlyContinue
}
