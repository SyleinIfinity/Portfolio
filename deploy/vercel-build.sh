#!/bin/sh
set -eu
if [ -n "${VITE_API_BASE_URL:-}" ]; then
  npm run build -w apps/web
else
  VITE_STATIC_DEMO=true npm run build -w apps/web
  cp -R deploy/demo apps/web/dist/demo
  media=apps/web/dist/media
  mkdir -p "$media/avatar" "$media/credentials/vnpt-2026"
  cp apps/web/public/assets/avatar.jpg "$media/avatar/"
  cp apps/web/public/evidence/vnpt-eval-p[12].jpg "$media/credentials/vnpt-2026/"
fi
