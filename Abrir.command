#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url=http://127.0.0.1:5184/
if curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q 'Al-Faray · Alcázar'; then
  open "$url"
else
  [[ -x node_modules/.bin/vite ]] || npm ci
  npm run dev -- --port 5184 --strictPort --open
fi
