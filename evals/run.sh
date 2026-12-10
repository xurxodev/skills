#!/bin/sh
# Runs the skill evals. They spend real tokens on your account.
#   evals/run.sh [options for `claude plugin eval`]
# The marketplace entries have no plugin.json, which `plugin eval` needs, so this
# assembles a throwaway plugin with both skills loaded, as if both were installed.
set -eu
cd "$(dirname "$0")/.."

plugin=$(mktemp -d)
trap 'rm -rf "$plugin"' EXIT
results=$(mktemp -d)
mkdir "$plugin/.claude-plugin"
echo '{ "name": "skill-evals", "version": "0.0.0" }' > "$plugin/.claude-plugin/plugin.json"
cp -R skills "$plugin/skills"
cp -R evals/smoke-test "$plugin/evals"

echo "results: $results"
claude plugin eval "$plugin" --scaffold --trust-plugin --no-publish \
  --ablation none --output-dir "$results" "$@"
