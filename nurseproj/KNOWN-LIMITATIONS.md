# Known limitations and production blockers — NurseCare Pro 1.4.1

## Completed in this source update
- A dedicated authenticated discharge-summary PDF endpoint is included at `GET /api/discharges/:id/report.pdf`; the Discharge screen has a download action. It is a system-generated document, not an electronic signature or independent clinical verification.
- eMAR now offers a server-side pre-administration check against the patient's recorded allergy names. A possible text-name match blocks the administration endpoint pending prescriber/pharmacist review. The check is intentionally conservative and records no claim of complete drug-allergy decision support.
- The medication UI displays an explicit limitation warning when the text-name screen finds no possible match.
- Dependency-free PDF generation tests were added.

## Clinical medication safety limitation — critical
- The current screen compares normalized medication names with normalized allergy strings. It does not resolve active ingredients, salts, brand/generic equivalence, metabolites, combination products, class cross-reactivity, excipients, dose-related contraindications, interactions, renal/hepatic dosing, pregnancy/lactation risk, or duplicate therapy.
- Therefore this is a preliminary name-match safety barrier, **not a complete medication-allergy interaction engine**. A negative result must never be treated as proof that a medicine is safe. A hospital-approved drug terminology/formulary and validated clinical decision-support knowledge base, maintained by pharmacists and prescribers, are required before clinical use.

## External services and live validation still required
- PostgreSQL schema and additive migration have not been applied to a real PostgreSQL server in this workspace. Run them against a disposable staging database and execute API integration tests before production.
- SMTP delivery, link expiry, deliverability, SPF/DKIM/DMARC, and reset flows have not been tested against a real provider because SMTP credentials are not configured here.
- Vite production build and real browser/device testing are blocked because npm dependency installation timed out and the package registry cache is incomplete. JSX syntax transpilation is not a production build.
- Vercel and Render deployment has not been performed. Deployment requires the owner's Git repository/project access, PostgreSQL connection string, environment secrets, allowed CORS origins, and SMTP settings.
- No penetration test, privacy/legal review, backup/restore drill, or hospital clinical governance approval has been completed.

## Other product boundaries
- MFA recovery codes and verified lost-device recovery are not implemented.
- Vital-sign trend display and configurable numeric threshold alerts are informational. Hospital clinical governance must approve thresholds; external escalation/paging is not included.
- The app is a single-hospital deployment model. Multi-hospital tenancy and row-level security are not implemented.
- Native Android/iOS applications and real-time WebSocket synchronization are not included.
- Do not use real patient data until database, access-control, security, clinical, privacy, backup, and operational validation is complete and approved by the hospital.
