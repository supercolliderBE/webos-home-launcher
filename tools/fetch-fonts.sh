#!/bin/sh
# Copy LG's UI fonts from the TV into launcher/fonts/ (they are LG's, so not in
# the repo). Needed for the desktop preview and before building the .ipk.
#   tools/fetch-fonts.sh [ssh-host]     (default host: lg-tv)
set -eu
host=${1:-lg-tv}
dir=$(cd "$(dirname "$0")/.." && pwd)/launcher/fonts
mkdir -p "$dir"
for f in LG_Smart_UI-Light.ttf LG_Smart_UI-Regular.ttf LG_Smart_UI-SemiBold.ttf LG_SlimNumber-Light.ttf; do
    scp -q "$host:/usr/share/fonts/$f" "$dir/$f"
done
echo "fonts in $dir"
