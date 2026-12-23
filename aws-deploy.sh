#!/usr/bin/env bash
# Build the app and upload it to S3. Usage: ./aws-deploy.sh [-h]
# Needs the AWS CLI, configured with `aws configure` (region eu-central-1).
set -euo pipefail

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  sed -n '2,3s/^# //p' "$0"
  exit 0
fi

cd "$(dirname "${BASH_SOURCE[0]}")"

readonly BUCKET="s3://deep-talk-app.mnio.net/"
readonly OUT="dist/deep-talk-questions-app/browser"

rm -rf dist
npm run build

# Files without a content hash in their name must be revalidated by browsers.
aws s3 sync "$OUT" "$BUCKET" --delete --exclude index.html --exclude questions.md
for file in index.html questions.md; do
  aws s3 cp "$OUT/$file" "$BUCKET$file" --cache-control no-cache
done
