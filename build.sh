#!/bin/sh
# Assembles the smoke-test skills from src/smoke-test. Other folders in skills/ are
# written by hand and this script never touches them.
#   ./build.sh          regenerate
#   ./build.sh --check  fail if the committed skills differ from src/
set -eu
cd "$(dirname "$0")"

src=src/smoke-test
marker="<!-- AUTO-GENERATED from $src/. Do not edit: change the source and run ./build.sh -->"

build() { # platform, skill folder
  rm -rf "$2"
  mkdir -p "$2/references"
  { cat "$src/$1/frontmatter.md"; printf '%s\n\n' "$marker"; cat "$src/core/body.md"; } > "$2/SKILL.md"
  for doc in "$src/core/output-template.md" "$src/$1/platform.md"; do
    { printf '%s\n\n' "$marker"; cat "$doc"; } > "$2/references/$(basename "$doc")"
  done
  for script in "$src/$1"/*.py; do
    [ -e "$script" ] || continue
    mkdir -p "$2/scripts"
    cp "$script" "$2/scripts/"
  done
}

out=skills
if [ "${1:-}" = "--check" ]; then
  out=$(mktemp -d)
  trap 'rm -rf "$out"' EXIT
fi

for platform in web android; do
  skill="create-$platform-smoke-test"
  build "$platform" "$out/$skill"
  if [ "$out" != skills ]; then
    diff -r "$out/$skill" "skills/$skill"
  fi
done
