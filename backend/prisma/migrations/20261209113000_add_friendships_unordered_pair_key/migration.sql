--fonction unique index to prevent bidirectional race condition
CREATE UNIQUE INDEX "friendships_unordered_pair_key"
ON "friendships" (
  LEAST("requester_id", "addressee_id"),
  GREATEST("requester_id", "addressee_id")
);