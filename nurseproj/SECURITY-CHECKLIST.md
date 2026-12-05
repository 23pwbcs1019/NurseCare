# Security and clinical-readiness checklist

This is a development-stage starter, not a certified EHR or clinically validated system. Use synthetic data only.

## Implemented in this release
- [x] Argon2id password hashing and 8-hour JWTs
- [x] One-time bootstrap administrator provisioning
- [x] Staff provisioning, account activation/deactivation and mandatory temporary-password change
- [x] Login rate limiting and temporary lockout after five failed password attempts
- [x] Optional TOTP authenticator MFA
- [x] AES-256-GCM encryption helper for selected patient contact fields
- [x] Production startup checks for DB URL, JWT secret, field key, bootstrap secret and explicit CORS origins
- [x] TLS certificate verification when `PGSSL=true`
- [x] API `Cache-Control: no-store`, security headers, CSP for Vercel/nginx, and no third-party font calls
- [x] Append-only audit log trigger
- [x] Finalized nursing-note and discharge-plan immutability triggers
- [x] Bed-availability checks, single active admission check and bed release on discharge
- [x] Ward assignment checks on core patient/clinical read and write routes in this single-hospital model
- [x] Medication administration requires allergy/order check attestations and reasons for omissions/delays
- [x] Discharge finalization checks mandatory checklist, unresolved medication discrepancies and clinician approval
- [x] Encrypted backup/restore scripts and CI build workflow supplied

## Partially implemented / still required
- [ ] Full endpoint-by-endpoint authorization review; not every auxiliary endpoint or report has independent authorization tests
- [ ] Full multi-hospital / tenant isolation; do not share one installation across hospitals
- [ ] MFA recovery codes and mandatory MFA policy for privileged accounts
- [ ] Per-device session revocation, refresh-token rotation and device management (password changes invalidate older tokens)
- [ ] Password reset/email verification provider, staff identity/license verification and formal administrator approval
- [ ] KMS/HSM key custody, key rotation, database-volume encryption and managed secret rotation
- [ ] Automated off-site backups, monitoring, retention controls and successful restore drills
- [ ] Immutable external audit-log export, monitoring, alerting and incident response
- [ ] Real-time notifications, SMS/email/push dispatch and escalation
- [ ] Full signed clinical PDF reports, legal electronic signatures and records retention
- [ ] Pharmacy-authorized medication order creation/integration and approved drug knowledge support
- [ ] Native Android/iOS clients

## External approval gates before real clinical use
- [ ] Apply and test the latest schema on staging; verify all migrations and data integrity
- [ ] Complete threat modeling, SAST, dependency/container scanning, DAST and authorized independent penetration testing
- [ ] Verify ward isolation with multiple roles and wards; test every read/write/export route
- [ ] Complete privacy, health-data and cybersecurity compliance review for the deployment jurisdiction
- [ ] Validate patient identity, SBAR, medication, vitals, notes, shift, discharge and downtime workflows with qualified clinical staff
- [ ] Obtain written hospital clinical, pharmacy, privacy and security approval

Do not enter real patient information until all required controls and approvals are complete. This project does not replace approved hospital protocols or certified clinical systems.
