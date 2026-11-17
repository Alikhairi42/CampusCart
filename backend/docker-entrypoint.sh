#!/bin/sh
set -e

if [ -f "prisma/schema.prisma" ]; then
  echo "Running Prisma migrations..."
  npx prisma migrate deploy

  if [ "$SEED_ON_START" = "true" ]; then
    echo "Seeding demo data..."
    node prisma/seed.js || echo "Seed script not found yet, skipping."
  fi
else
  echo "No prisma/schema.prisma yet — skipping migrations/seed (placeholder mode)."
fi

# echo "Starting server..."
# exec node src/server.js
node add_category.js

if [ "$#" -gt 0 ]; then
  echo "Running: $@"
  exec "$@"
else
  echo "Starting server..."
  exec node src/server.js
fi