import { pool } from './pool';

const schemaSql = `
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'admin');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        user_role NOT NULL DEFAULT 'patient',
  first_name  VARCHAR(100) NOT NULL,
  last_name   VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  phone       VARCHAR(20),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS middle_name VARCHAR(100);

CREATE TABLE IF NOT EXISTS specializations (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (
  id                UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  specialization_id INTEGER REFERENCES specializations(id),
  bio               TEXT,
  experience_years  INTEGER DEFAULT 0,
  photo_url         TEXT
);

ALTER TABLE doctors ADD COLUMN IF NOT EXISTS photo_url TEXT;

CREATE TABLE IF NOT EXISTS schedules (
  id          SERIAL PRIMARY KEY,
  doctor_id   UUID REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID REFERENCES users(id) ON DELETE CASCADE,
  doctor_id    UUID REFERENCES doctors(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  display_time VARCHAR(5),
  status       VARCHAR(20) NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes        TEXT,
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE appointments ADD COLUMN IF NOT EXISTS display_time VARCHAR(5);

CREATE TABLE IF NOT EXISTS services (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(255) UNIQUE NOT NULL,
  description   TEXT NOT NULL,
  icon          VARCHAR(50) NOT NULL,
  icon_position VARCHAR(10) NOT NULL CHECK (icon_position IN ('left', 'right'))
);

CREATE TABLE IF NOT EXISTS faqs (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) UNIQUE NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS consultations (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  surname     VARCHAR(100) NOT NULL,
  lastname    VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS appointments_patient_doctor_scheduled_at_idx
ON appointments (patient_id, doctor_id, scheduled_at);

INSERT INTO specializations (name) VALUES
  ('Терапевт'),
  ('Кардиолог'),
  ('Невролог'),
  ('Хирург'),
  ('Педиатр'),
  ('Офтальмолог'),
  ('Гинеколог'),
  ('Дерматолог'),
  ('Эндокринолог')
ON CONFLICT DO NOTHING;
`;

export async function ensureSchema() {
  await pool.query(schemaSql);
}
