#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

if ! command -v node &> /dev/null; then
  echo "Node.js is required. Please install Node 20+ or Bun 1+."
  exit 1
fi

exec node scripts/setup.js
