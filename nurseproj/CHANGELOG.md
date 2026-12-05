# Changelog

## 1.8.0
- New About page with the author's profile, open from the menu and, without signing in, from the sign-in page.
- Phone layout: slide-out menu, bottom bar, tables shown as cards, one-column forms, larger touch targets.
- Laptop layout: the menu scrolls on short or zoomed screens so every item and Sign out stay reachable.
- Alert notices close by themselves and no longer cover the bottom bar.

## 1.7.0
- Sign-up always offers wards: a database with no wards gets a starter hospital with four departments, eight wards and six beds each (set `DEFAULT_WARDS=off` to skip). The ward is required when wards exist, grouped by department.
- Nurses who registered without a ward can choose one once, using the nurse secret key.
- New visual identity: original logo and icon, animated 3D heart on the sign-in page, depth and motion across screens, reduced-motion support.
- Browser pop-up boxes replaced by in-app dialogs (handover, medication record, task transfer, addendum, alert closing, SpO2 scale).
- Safety alerts now show a badge, notice and sound on every screen.
- Reports screen shows figures and prints to PDF; addenda can be viewed; the hospital can be renamed; task and audit lists show names instead of internal IDs.
- Request limit is counted per signed-in person; smaller request size limits.
- Mail library upgraded to fix published vulnerabilities.

## 1.6.0
- Ward safety board, NEWS2 early warning score, family concern QR page (Urdu, Pashto, English), on-screen alert escalation, auto-drafted SBAR, workload suggestion and response figures. See SAFETY-NET.md.
- Vital signs now record consciousness and oxygen use. Internal record ID columns are hidden.

## 1.5.0
- Fixed database connection: `.env` is found from any folder, cloud TLS is automatic, tables are created by `npm run db:setup` and during the Vercel build.
- Fixed local development (API proxy) and added a Vercel serverless API.
- Fixed: bed not released on discharge; dates shifting by time zone; Sign out unreachable on laptop and phone screens.
- Added: first-time administrator screen, nurse sign-up with secret key, record drop-downs instead of typed UUIDs, optional fictional demo data, clearer error messages.

## 1.4.1 — 2026-11-21
- Added an authenticated, dedicated discharge-summary PDF endpoint and Discharge-screen download action.
- Added conservative server-side medication/allergy text-name screening; possible matches block eMAR administration pending qualified prescriber/pharmacist review.
- Added an explicit warning that a negative text-name screen is not a complete medication-allergy interaction check.
- Added PDF container and pagination automated tests; updated validation and production limitations.


## 1.3.0 — 2026-11-17
- Added one-time, transaction-locked bootstrap admin creation.
- Added forced first-password change for provisioned staff and account activation/deactivation.
- Added single-hospital setup: departments, wards, rooms, beds, clinician registry and nurse-to-ward assignment.
- Added ward-scope checks on core clinical reads/writes and ward-filtered staff/room/bed/shift directories.
- Added active-admission duplication protection, bed availability checks, ward transfer and bed release on discharge.
- Added allergy entry and verification, task transfer validation, additional discharge assessment/education/follow-up/referral/pending-result/home-care/acknowledgement/reconciliation workflows.
- Tightened discharge finalization: at least one mandatory checklist item must exist and be complete; medication discrepancies must be resolved; clinician approval must exist.
- Added request no-store headers, stricter production environment checks, TLS certificate verification, rate limits, CSP/security headers and removed third-party font requests.
- Updated deployment, operations, security and validation documentation.

## 1.2.0
- Previous enhanced release: notes, care plans, shifts, handover checklist, MFA starter, reports, backup/restore scripts and CI workflow.


## 1.4.0 — 2026-11-21
- Added staged staff self-registration: email verification followed by administrator approval; no self-assigned admin roles.
- Added one-time, expiring password-reset tokens and SMTP email delivery.
- Added nurse profile update endpoint and profile screen.
- Added SBAR edit version snapshots, acknowledgement note capture, and history endpoint.
- Added wound-care and intake/output APIs and UI forms.
- Moved browser authentication token persistence from localStorage to sessionStorage; added server-side hashed session records, expiry checks, logout revocation, and password-reset session revocation.
- Added a simple recent heart-rate visualization, administrator-configured vital-sign threshold rules, clinical alert creation/acknowledgement, and printable SBAR view.
- Added schema objects for registration applications and password reset tokens.
- Preserved Vercel and Render deployment descriptors.

## Validation limitations
- Database migration has not been executed against a live PostgreSQL instance.
- SMTP delivery, email verification, password recovery, role approval, and MFA require environment configuration and end-to-end tests.
- Vite production build and browser interaction tests could not be run in this environment because dependencies could not be installed.
- This release is not clinically validated and must not be used with real patient data until hospital security and clinical approval.
