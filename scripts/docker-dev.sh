#!/bin/sh
set -e

# A host-side `npm run build` bind-mounts production artifacts into the dev
# container and breaks `next dev` with missing webpack chunk errors.
if [ -f /app/.next/BUILD_ID ] || [ -d /app/.next/standalone ] || [ -f /app/.next/server/pages/_document.js ]; then
  rm -rf /app/.next
fi

exec npm run dev
