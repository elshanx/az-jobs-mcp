#!/bin/sh
set -eu

root=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

mkdir "$work/repo"
git -C "$root" archive HEAD | tar -x -C "$work/repo"
cd "$work/repo"
pnpm install --frozen-lockfile
pnpm build
cd web
pnpm install --frozen-lockfile

cp -R "$work/repo/web" "$work/web"
cd "$work/web"
NETLIFY_SITE_ID=87ee4077-d8fc-406a-990d-f4ef77b70966 \
  pnpm --package=netlify-cli@27.33.0 dlx netlify deploy "$@"
