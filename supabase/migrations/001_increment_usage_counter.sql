-- Function to increment usage counter atomically
CREATE OR REPLACE FUNCTION increment_usage_counter(
  p_user_id UUID,
  p_date DATE,
  p_metric TEXT
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO usage_counters (user_id, date, metric, count, created_at, updated_at)
  VALUES (p_user_id, p_date, p_metric, 1, NOW(), NOW())
  ON CONFLICT (user_id, date, metric)
  DO UPDATE SET 
    count = usage_counters.count + 1,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;
