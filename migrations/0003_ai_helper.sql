-- How many questions the AI helper answered each day. Only numbers: what people type is never stored.
-- who is 'u:<user id>' for one person and 'all' for the whole website.
CREATE TABLE ai_usage (
  who TEXT NOT NULL,
  day INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (who, day)
);
