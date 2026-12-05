# Run in PowerShell on a trusted backup host with PostgreSQL tools and OpenSSL installed.
$ErrorActionPreference = 'Stop'
if (-not $env:DATABASE_URL) { throw 'Set DATABASE_URL first.' }
if (-not $env:BACKUP_ENCRYPTION_PASSPHRASE) { throw 'Set BACKUP_ENCRYPTION_PASSPHRASE first.' }
$dir = if ($env:BACKUP_DIR) { $env:BACKUP_DIR } else { '.\backups' }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$stamp = (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ')
$raw = Join-Path $dir "nursecare-$stamp.dump"
$out = "$raw.enc"
try {
  & pg_dump $env:DATABASE_URL --format=custom --no-owner --no-acl --file=$raw
  if ($LASTEXITCODE -ne 0) { throw 'pg_dump failed' }
  $env:BACKUP_PASS_TEMP = $env:BACKUP_ENCRYPTION_PASSPHRASE
  & openssl enc -aes-256-cbc -salt -pbkdf2 -iter 250000 -in $raw -out $out -pass env:BACKUP_PASS_TEMP
  if ($LASTEXITCODE -ne 0) { throw 'OpenSSL encryption failed' }
  Get-FileHash $out -Algorithm SHA256 | ForEach-Object { "$($_.Hash)  $([IO.Path]::GetFileName($out))" } | Set-Content "$out.sha256"
  Write-Host "Encrypted backup created: $out"
} finally {
  Remove-Item $raw -ErrorAction SilentlyContinue
  Remove-Item Env:\BACKUP_PASS_TEMP -ErrorAction SilentlyContinue
}
