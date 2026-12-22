
-- =====================================================
-- SWEETY - BLOOD GLUCOSE TRACKER
-- Initial PostgreSQL Database Schema
-- =====================================================

BEGIN;

-- =====================================================
-- PART A: CORE TABLES (ASSIGNMENT REQUIREMENTS)
-- =====================================================

-- 1. USERS
-- Stores registered application users.

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. READINGS
-- Stores glucose readings entered by users.

CREATE TABLE readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    reading_date DATE NOT NULL,

    reading_time TIME NOT NULL,

    time_slot VARCHAR(30) NOT NULL
        CHECK (time_slot IN (
            'MORNING',
            'AFTER_BREAKFAST',
            'AFTER_LUNCH',
            'AFTER_DINNER'
        )),

    glucose_value INTEGER NOT NULL
        CHECK (glucose_value BETWEEN 40 AND 600),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_reading_slot
        UNIQUE (user_id, reading_date, time_slot)
);


-- =====================================================
-- PART B: OPTIONAL INTELLIGENCE TABLES
-- =====================================================

-- 3. DAILY CONTEXT
-- One optional lifestyle record per user per day.

CREATE TABLE daily_context (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    context_date DATE NOT NULL,

    sleep_hours NUMERIC(4,1)
        CHECK (sleep_hours BETWEEN 0 AND 24),

    sleep_quality SMALLINT
        CHECK (sleep_quality BETWEEN 1 AND 5),

    stress_level SMALLINT
        CHECK (stress_level BETWEEN 1 AND 5),

    felt_unwell BOOLEAN NOT NULL DEFAULT FALSE,

    water_glasses SMALLINT
        CHECK (water_glasses BETWEEN 0 AND 50),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_daily_context
        UNIQUE (user_id, context_date)
);


-- 4. MEAL LOGS
-- Users can optionally record meals and their timing.

CREATE TABLE meal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    meal_type VARCHAR(20) NOT NULL
        CHECK (meal_type IN (
            'BREAKFAST',
            'LUNCH',
            'DINNER',
            'SNACK'
        )),

    meal_time TIMESTAMPTZ NOT NULL,

    meal_description TEXT,

    carbohydrate_level VARCHAR(20)
        CHECK (carbohydrate_level IN (
            'LOW',
            'MODERATE',
            'HIGH',
            'UNKNOWN'
        )),

    estimated_carbs_grams NUMERIC(6,1)
        CHECK (estimated_carbs_grams >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 5. ACTIVITY LOGS
-- Users can optionally record physical activity.

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    activity_type VARCHAR(30) NOT NULL
        CHECK (activity_type IN (
            'WALKING',
            'RUNNING',
            'CYCLING',
            'STRENGTH',
            'YOGA',
            'OTHER'
        )),

    started_at TIMESTAMPTZ NOT NULL,

    duration_minutes INTEGER NOT NULL
        CHECK (duration_minutes BETWEEN 1 AND 1440),

    intensity VARCHAR(20)
        CHECK (intensity IN (
            'LIGHT',
            'MODERATE',
            'VIGOROUS'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- PART C: INDEXES
-- Improve frequently used user-specific queries.
-- =====================================================

CREATE INDEX idx_readings_user_date
    ON readings(user_id, reading_date DESC);

CREATE INDEX idx_daily_context_user_date
    ON daily_context(user_id, context_date);

CREATE INDEX idx_meal_logs_user_time
    ON meal_logs(user_id, meal_time);

CREATE INDEX idx_activity_logs_user_time
    ON activity_logs(user_id, started_at);

COMMIT;
