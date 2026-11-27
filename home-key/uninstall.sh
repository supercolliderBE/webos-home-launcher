#!/bin/sh
# Give HOME, the "No signal" screen and power-on back to LG (the launcher app stays installed).
[ -f /tmp/home-on-wake.pid ] && kill -- -"$(cat /tmp/home-on-wake.pid)" 2>/dev/null; rm -f /tmp/home-on-wake.pid /var/lib/webosbrew/init.d/40-home-on-wake
home=/usr/palm/applications/com.webos.app.home/qml
input=/usr/palm/applications/com.webos.app.inputcommon/qml
for f in $home/main.qml $input/Model/ScreensaverPhotoList.js $input/TvComponent/ScreenSaver/Screensaver.qml $input/TvComponent/ScreenSaver/PhotoSlide.qml \
         /mnt/lg/cmn_data/checkpoint/com.webos.app.home /tmp/checkpoint/com.webos.app.home \
         /mnt/lg/cmn_data/checkpoint/com.webos.app.inputcommon /tmp/checkpoint/com.webos.app.inputcommon; do
    grep -qF " $f " /proc/mounts && { umount "$f" 2>/dev/null || umount -l "$f"; }
done
rm -f /var/lib/webosbrew/init.d/30-home-launcher
rm -rf /var/lib/webosbrew/home-launcher
for pid in $(pidof com.webos.app.home com.webos.app.inputcommon); do kill -KILL "$pid"; done
echo "HOME, the No signal screen and power-on are LG's again."
