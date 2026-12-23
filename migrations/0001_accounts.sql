CREATE TABLE learners (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE
);
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY,
  learner TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX session_owner ON sessions(learner);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE login_challenges (
  digest TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
CREATE INDEX challenge_expiry ON login_challenges(expires);
CREATE TABLE progress_events (
  learner TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL CHECK (seq >= 0),
  event_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY (learner, seq),
  UNIQUE (learner, event_id)
);
