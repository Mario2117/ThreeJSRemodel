#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v npm >/dev/null || ! command -v node >/dev/null; then
  echo 'Necesitas Node.js 22.18 o posterior con npm.'
  exit 1
fi
node -e 'if (Number(process.versions.node.split(".")[0])<22 || (Number(process.versions.node.split(".")[0])===22 && Number(process.versions.node.split(".")[1])<18)) {console.error("Actualiza a Node 22.18 o posterior."); process.exit(1)}'
if [[ ! -x node_modules/.bin/vite || ! -d node_modules/@react-three/fiber || ! -d node_modules/@react-three/drei || package.json -nt node_modules/.package-lock.json ]]; then
  npm install --no-audit --no-fund
fi
exec npm run dev -- --open
