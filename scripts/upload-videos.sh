#!/usr/bin/env bash
# Upload scene videos to the R2 bucket.
# Usage: ./scripts/upload-videos.sh path/to/folder
# The folder must contain any of: intro.mp4 ending-a.mp4 ending-b.mp4 ending-c.mp4 ending-d.mp4
set -euo pipefail
DIR="${1:-videos}"
for f in intro.mp4 ending-a.mp4 ending-b.mp4 ending-c.mp4 ending-d.mp4; do
  if [[ -f "$DIR/$f" ]]; then
    echo "Uploading $f ..."
    npx wrangler r2 object put "zero-day-videos/$f" --file "$DIR/$f" \
      --content-type video/mp4 --cache-control "public, max-age=86400" --remote
  else
    echo "Skipping $f (not found in $DIR)"
  fi
done
echo "Done. Refresh the site; uploaded scenes now play as video."
