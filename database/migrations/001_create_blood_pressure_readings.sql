BEGIN;
CREATE TABLE blood_pressure_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    systolic INTEGER NOT NULL CHECK (
        systolic BETWEEN 50 AND 300
    ),
    diastolic INTEGER NOT NULL CHECK (
        diastolic BETWEEN 30 AND 200
    ),
    pulse_rate INTEGER CHECK (
        pulse_rate BETWEEN 30 AND 220
    ),
    measured_at TIMESTAMPTZ NOT NULL,
    measurement_setting VARCHAR(20) NOT NULL DEFAULT 'HOME' CHECK (
        measurement_setting IN ('HOME', 'CLINIC', 'OTHER')
    ),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT valid_bp_values CHECK (systolic > diastolic)
);
CREATE INDEX idx_bp_user_measured ON blood_pressure_readings(user_id, measured_at DESC);
COMMIT;