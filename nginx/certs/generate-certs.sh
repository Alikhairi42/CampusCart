#!/bin/sh
# Generates a self-signed cert for local dev / evaluation (https://localhost).
# Run once: sh nginx/certs/generate-certs.sh
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"

openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout "$DIR/selfsigned.key" \
  -out "$DIR/selfsigned.crt" \
  -subj "/CN=localhost"

echo "Certs generated in $DIR"