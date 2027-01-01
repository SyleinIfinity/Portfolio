#!/bin/sh
set -eu
if [ -n "${VITE_API_BASE_URL:-}" ]; then
  npm run build -w apps/web
else
  VITE_STATIC_DEMO=true npm run build -w apps/web
  cp -R deploy/demo apps/web/dist/demo
fi
