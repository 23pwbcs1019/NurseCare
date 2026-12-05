-- NurseCare Pro 1.4.0 additive migration.
-- Run once against an existing NurseCare Pro PostgreSQL database.
CREATE TABLE IF NOT EXISTS staff_registration_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name text NOT NULL,
 employee_no text NOT NULL,
 license_no text NOT NULL,
 username text NOT NULL,
 email text NOT NULL,
 phone text,
 password_hash text NOT NULL,
 role_requested text NOT NULL DEFAULT 'staff_nurse' CHECK(role_requested IN ('staff_nurse','charge_nurse')),
 ward_id uuid REFERENCES wards(id),
 email_verified_at timestamptz,
 verification_token_hash text,
 verification_expires_at timestamptz,
 status text NOT NULL DEFAULT 'pending_verification' CHECK(status IN ('pending_verification','pending_approval','approved','rejected')),
 reviewed_by uuid REFERENCES users(id),
 reviewed_at timestamptz,
 created_at timestamptz DEFAULT now(),
 UNIQUE(username), UNIQUE(email), UNIQUE(employee_no)
);
CREATE TABLE IF NOT EXISTS password_reset_tokens (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL,
 used_at timestamptz,
 created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS password_reset_user_idx ON password_reset_tokens(user_id,expires_at);
CREATE INDEX IF NOT EXISTS staff_registration_status_idx ON staff_registration_requests(status,created_at);

-- Optional alert rules are configured by hospital administrators under clinical governance.
CREATE TABLE IF NOT EXISTS clinical_alert_rules (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), metric text NOT NULL CHECK(metric IN ('systolic_bp','diastolic_bp','heart_rate','respiratory_rate','temperature','spo2','pain_score','blood_glucose')),
 min_value numeric, max_value numeric, severity text NOT NULL CHECK(severity IN ('informational','low','moderate','high')) DEFAULT 'moderate',
 description text NOT NULL, is_active boolean NOT NULL DEFAULT true, created_by uuid REFERENCES users(id), created_at timestamptz DEFAULT now(),
 CHECK(min_value IS NOT NULL OR max_value IS NOT NULL), CHECK(min_value IS NULL OR max_value IS NULL OR min_value<=max_value)
);
CREATE TABLE IF NOT EXISTS clinical_alerts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), admission_id uuid NOT NULL REFERENCES admissions(id), vital_sign_id uuid REFERENCES vital_signs(id), rule_id uuid REFERENCES clinical_alert_rules(id),
 metric text NOT NULL, measured_value numeric NOT NULL, severity text NOT NULL, message text NOT NULL, acknowledged_by uuid REFERENCES users(id), acknowledged_at timestamptz, created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS clinical_alerts_open_idx ON clinical_alerts(acknowledged_at,created_at);

CREATE UNIQUE INDEX IF NOT EXISTS staff_registration_lower_username_idx ON staff_registration_requests(lower(username));
CREATE UNIQUE INDEX IF NOT EXISTS staff_registration_lower_email_idx ON staff_registration_requests(lower(email));

-- Prevent duplicate administration entries for the same scheduled dose.
CREATE UNIQUE INDEX IF NOT EXISTS medication_admin_once_per_schedule ON medication_administrations(schedule_id) WHERE schedule_id IS NOT NULL;
