CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loan_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  min_amount NUMERIC NOT NULL,
  max_amount NUMERIC NOT NULL,
  min_tenure_months INT NOT NULL,
  max_tenure_months INT NOT NULL,
  processing_fee_pct DECIMAL(4,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  loan_type VARCHAR(50),
  principal NUMERIC NOT NULL,
  annual_rate DECIMAL(5,2) NOT NULL,
  tenure_months INT NOT NULL,
  emi NUMERIC NOT NULL,
  total_interest NUMERIC NOT NULL,
  total_payment NUMERIC NOT NULL,
  schedule JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO loan_plans (type, interest_rate, min_amount, max_amount, min_tenure_months, max_tenure_months, processing_fee_pct)
SELECT * FROM (VALUES
  ('home',      8.50,  500000, 100000000, 60, 360, 0.50),
  ('personal', 11.50,   50000,   4000000, 12,  84, 2.00),
  ('auto',      9.25,  100000,  15000000, 12,  96, 1.00),
  ('education',10.00,  100000,  10000000, 12, 180, 0.00)
) AS v(type, interest_rate, min_amount, max_amount, min_tenure_months, max_tenure_months, processing_fee_pct)
WHERE NOT EXISTS (SELECT 1 FROM loan_plans);
