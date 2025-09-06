-- 02-seed-sample-data.sql
-- Seed sample users
INSERT INTO users (email, name, password_hash, total_co2, points, streak_days)
VALUES
  ('alice@example.com', 'Alice', 'hashedpassword1', 120.5, 100, 5),
  ('bob@example.com', 'Bob', 'hashedpassword2', 80.2, 150, 10),
  ('carol@example.com', 'Carol', 'hashedpassword3', 200.0, 50, 2)
ON CONFLICT (email) DO NOTHING;

-- Seed sample activities
INSERT INTO activities (user_id, type, description, co2_amount)
SELECT id, 'transport', 'Biked to work', 0.0 FROM users WHERE email = 'alice@example.com';
INSERT INTO activities (user_id, type, description, co2_amount)
SELECT id, 'energy', 'Used solar panels', 2.5 FROM users WHERE email = 'bob@example.com';
INSERT INTO activities (user_id, type, description, co2_amount)
SELECT id, 'food', 'Ate vegan meal', 1.2 FROM users WHERE email = 'carol@example.com';

-- Seed sample achievements
INSERT INTO achievements (user_id, name, description)
SELECT id, 'First Activity', 'Logged your first activity!' FROM users WHERE email = 'alice@example.com';
