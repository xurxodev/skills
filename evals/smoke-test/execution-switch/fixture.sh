#!/bin/sh
# Minimal web repo: only the signs the skills look for.
mkdir -p src
cat > package.json <<'JSON'
{ "name": "shop", "scripts": { "dev": "vite" }, "dependencies": { "react": "^19.0.0" }, "devDependencies": { "vite": "^7.0.0" } }
JSON
echo '<!doctype html><div id="root"></div><script type="module" src="/src/main.jsx"></script>' > index.html
echo 'export function Cart() { return <button>Pay</button>; }' > src/main.jsx
