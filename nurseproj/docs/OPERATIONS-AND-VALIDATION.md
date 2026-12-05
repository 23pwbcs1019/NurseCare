# Operations, recovery, clinical validation and security

## Deployment / configuration
- Keep all secrets in the hosting provider's secret store, not GitHub.
- Use a unique 32-byte `JWT_SECRET` and 32-byte `FIELD_ENCRYPTION_KEY` (64 hex characters); keep encryption keys separately backed up. Losing the field key makes encrypted patient contact/address values unrecoverable.
- Set exact frontend origins in `CORS_ORIGIN`. Production startup fails if required secrets/origins are missing.
- PostgreSQL TLS certificate verification is enabled when `PGSSL=true`.
- This code is intended for a single hospital installation. Do not share one deployment across multiple hospitals.

## Access controls
- Charge/staff nurses must have active `nurse_ward_assignments` or an explicit assigned-patient relationship for core clinical access. Admin/reviewer roles are installation-wide.
- Review every API route, export and auxiliary workflow before deployment. The current implementation is not a complete multi-tenant isolation framework.
- Provision temporary staff passwords privately; staff accounts are blocked from other API use until their password is changed. Disable accounts promptly when staff leave.
- Enable MFA for all privileged users. Recovery codes and per-device server-side session revocation are not implemented; password changes invalidate tokens issued before the change.

## Encrypted PostgreSQL backup
Requirements: PostgreSQL client tools (`pg_dump`), OpenSSL, trusted backup host and secure storage.

```bash
export DATABASE_URL='postgresql://...'
export BACKUP_ENCRYPTION_PASSPHRASE='long-random-secret-from-secret-manager'
./scripts/backup.sh
```

Store passphrase separately from encrypted backups. Copy backups off-site, monitor backup age and verify checksums. Configure an external scheduler; the app does not run a background scheduler on Render/Vercel.

## Restore drill (staging only)

```bash
export DATABASE_URL='postgresql://...staging...'
export BACKUP_ENCRYPTION_PASSPHRASE='same-secret-from-secret-manager'
CONFIRM_RESTORE=YES_REPLACE_TARGET_DATABASE ./scripts/restore.sh ./backups/backup.dump.enc
```

Verify schema, row counts, keys, login, and representative workflows. Record achieved RPO/RTO. Never test restore against production.

## Clinical validation sign-off
Hospital must appoint a clinical owner, nursing lead, pharmacy lead, health-informatics lead and privacy/security reviewer. Use synthetic data. Record scenario, expected/actual result, pass/fail, evidence, tester, date and corrective action. Include patient identity/duplicate prevention, admission/transfer/discharge, SBAR, eMAR/allergy/omission, vital-sign units and escalation, note finalization/addenda, care plans/tasks, shift handover, discharge education/reconciliation/follow-up, access restrictions, downtime and audit review. Clinical thresholds, medication rules, legal forms, retention and protocols must be institution-approved.

## Independent security assessment
- Threat model and data-flow review; secrets and PHI logging review.
- SAST, dependency audit, container scan and SBOM.
- DAST and authorized penetration test of auth, authorization, exports, session handling and rate limits.
- Verify ward isolation using multiple roles and multiple wards.
- Validate TLS, encryption, key custody/rotation, backups, restore and incident response.
- Fix and retest all findings; obtain written security approval.

## Remaining non-code / external prerequisites
- Email verification/password reset provider, MFA recovery and session revocation.
- SMS/email/push provider, WebSocket/event dispatch, alert escalation and monitoring.
- Full signed PDF reports, e-signatures and retention policy.
- Pharmacy-authorized medication order integration and clinical decision support.
- Native Android/iOS apps.
- Automated off-site backup scheduling and monitoring.
- Independent clinical validation, penetration testing, privacy/legal approval and hospital sign-off.

Do not use real patient data or replace approved hospital systems until these prerequisites are completed.
