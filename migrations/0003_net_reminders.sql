CREATE TABLE net_reminders (
  learner TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  net TEXT NOT NULL,
  device TEXT NOT NULL UNIQUE,
  subscription TEXT NOT NULL,
  lead INTEGER NOT NULL CHECK(lead IN (5,10,15,30,60)),
  delivered INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (learner, net)
);
