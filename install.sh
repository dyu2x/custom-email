#!/bin/sh
set -eu
[ -f .env ] || cp .env.example .env
if grep -q 'replace-with-a-long-random-secret' .env; then
  echo "Edit .env and set SESSION_SECRET before continuing."
  exit 1
fi
docker compose up -d --build
echo "Webmail started. Open http://YOUR-SERVER-IP:${WEBMAIL_PORT:-3000}"
