# Security Audit Report — Source Review

Date: 2026-11-17. Scope: static inspection of the supplied v1.3.0 source and configuration. This is **not** a penetration test, independent audit, or certification.

## Controls observed
- Passwords are hashed with Argon2id.
- JWTs have an 8-hour expiry and issuer validation.
- Production startup requires DATABASE_URL, JWT_SECRET (>=32 chars), a 64-hex-character field key, BOOTSTRAP_SECRET (>=32 chars), and explicit CORS origins.
- Helmet headers, JSON body size limit, API/auth rate limits, and no-store API cache headers are configured.
- SQL uses parameterized values in inspected handlers.
- Optional TOTP MFA is implemented; encrypted secrets use AES-256-GCM.
- Role checks and nurse/ward/admission access helpers exist.
- Audit rows are protected against ordinary UPDATE/DELETE through a trigger.
- Finalized nursing notes and discharged plans are protected by database triggers.

## Findings and residual risks
1. **High — browser token storage:** the frontend stores bearer JWTs in `localStorage`. Any successful same-origin XSS could read the token. Consider a backend-for-frontend with Secure, HttpOnly, SameSite cookies and CSRF protection, or a carefully designed short-lived in-memory token flow.
2. **High — single-hospital boundary:** the source describes and implements a single-hospital deployment model. Although hospital entities exist in the schema, there is no demonstrated tenant_id enforcement/RLS across all queries. Do not deploy as a multi-hospital shared tenant system without a tenant-isolation redesign and tests.
3. **Medium — password recovery/email verification/MFA recovery:** no complete token-based password reset, email verification, or MFA recovery-code workflow was found. These require a trusted email/identity provider and operational controls.
4. **Medium — MFA replay and lifecycle:** TOTP validation is present, but no durable one-time-step replay prevention or recovery-code mechanism was identified. Review enrollment, disable, recovery, and lost-device processes.
5. **Medium — rate-limit topology:** express-rate-limit uses in-process storage. Multi-instance production deployments need a shared store and verified proxy/IP configuration.
6. **Medium — audit trust boundary:** append-only triggers protect against application-level mutation but database owners/superusers can bypass them. Export/forward audit events to separately controlled immutable storage for stronger integrity.
7. **Medium — encrypted fields and backups:** application field encryption depends on `FIELD_ENCRYPTION_KEY`; backups need independent encryption and key escrow/rotation procedures. Key loss makes encrypted fields unrecoverable.
8. **Medium — clinical API coverage:** static review found authorization helpers on key patient workflows, but there is no automated exhaustive IDOR/ward-boundary test suite. Endpoint-by-endpoint access testing is required before use.
9. **Low/Medium — error logging:** the handler returns generic 5xx errors, which is good for clients, but logs exception metadata. Ensure production log access, retention, and redaction are controlled.

## Assessment by category
- SQL injection: parameterized SQL observed in inspected routes; dynamic SQL is limited to fixed internal fragments. No live injection testing performed.
- XSS: React rendering reduces common injection exposure, but localStorage token storage increases impact. No browser security test performed.
- CSRF: bearer-token API model reduces classic cookie CSRF exposure; no CSRF token mechanism. Reassess if cookie auth is introduced.
- Authentication/JWT: Argon2id, lockout fields, JWT expiry/issuer, and password-change invalidation observed. No live brute-force/JWT tests.
- Authorization/IDOR: role and ward helpers exist; incomplete proof of consistent enforcement. No live role-escalation or IDOR test.
- CORS/headers: explicit origin list in production and Helmet configured. Validate deployed headers and exact origins.
- Dependencies: vulnerability scan not run because dependency installation/network access was unavailable.

## Required before production
Independent penetration test; automated tenant/ward IDOR tests; XSS review; MFA recovery design; secret rotation/key management; dependency audit; restore drill; privacy/legal review; and hospital clinical approval.
