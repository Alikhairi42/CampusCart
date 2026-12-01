#!/bin/sh
# Generates a self-signed cert for local dev / evaluation (https://localhost).
# Run once: sh nginx/certs/generate-certs.sh
set -e

cd "$(dirname "$0")"

openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout "selfsigned.key" \
  -out "selfsigned.crt" \
  -subj "/CN=localhost"

echo "Certs generated in $(pwd)"