#!/bin/sh
# Render home-key/nosignal.jpg: the launcher wallpaper at 4K with "No signal"
# in LG's light UI font. Needs Google Chrome and launcher/fonts (fetch-fonts.sh).
#   tools/render-nosignal.sh
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
cat >"$tmp/n.html" <<HTML
<!doctype html><html><head><style>
@font-face { font-family: LGUI; font-weight: 300; src: url('file://$root/launcher/fonts/LG_Smart_UI-Light.ttf'); }
html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#000}
img{position:absolute;left:0;top:0;width:1920px;height:1080px}
.t{position:absolute;left:0;right:0;top:770px;text-align:center;font:300 54px LGUI;color:rgba(238,242,246,.86);letter-spacing:.02em;text-shadow:0 2px 24px rgba(0,0,0,.6)}
.l{position:absolute;left:50%;top:850px;width:60px;height:2px;margin-left:-30px;border-radius:1px;background:rgba(238,242,246,.35)}
</style></head><body><img src="file://$root/launcher/data/wallpaper.jpg"><div class="t">No signal</div><div class="l"></div></body></html>
HTML
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=1920,1080 --virtual-time-budget=3000 \
  --allow-file-access-from-files --screenshot="$tmp/n.png" "file://$tmp/n.html" 2>/dev/null
sips -s format jpeg -s formatOptions 92 "$tmp/n.png" --out "$root/home-key/nosignal.jpg" >/dev/null
rm -rf "$tmp"
echo "wrote home-key/nosignal.jpg (3840x2160)"
