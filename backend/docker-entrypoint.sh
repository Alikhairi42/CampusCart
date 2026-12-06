#!/bin/sh
set -e

if [ -f "prisma/schema.prisma" ]; then
  echo "Running Prisma migrations..."
  npx prisma migrate deploy
else
  echo "No prisma/schema.prisma yet — skipping migrations/seed (placeholder mode)."
fi

echo "Initializing categories..."
node add_category.js

echo "Starting backend..."
exec node src/server.js