#!/bin/sh
# Install the HOME-key, "No signal" and power-on hooks on the TV, from this computer.
#   home-key/install.sh [ssh-host]        (default host: lg-tv)
#   DRY=1 home-key/install.sh             build only, don't touch the TV
# LG's files are not in this repo: the originals are read from the TV, the
# patches in patches/ applied here, and the results copied back with the
# boot script. Nothing on the read-only system partition is changed.
set -eu
host=${1:-lg-tv}
here=$(cd "$(dirname "$0")" && pwd)
build=$here/build
base=/var/lib/webosbrew/home-launcher
home=/usr/palm/applications/com.webos.app.home/qml
input=/usr/palm/applications/com.webos.app.inputcommon/qml
mkdir -p "$build"

# fetch <firmware path> <name>: original (as name.original.ext) + patched copy
fetch() {
    orig=$(echo "$2" | sed 's/\.\([a-z]*\)$/.original.\1/')
    # If the hook is already installed the firmware path shows our patched
    # file, so prefer the pristine copy kept on the TV.
    ssh "$host" "cat $base/$orig 2>/dev/null || cat $1" >"$build/$orig"
    cp "$build/$orig" "$build/$2"
    patch -s "$build/$2" "$here/patches/$2.patch" || { echo "patch for $2 does not fit this firmware" >&2; exit 1; }
}
fetch $home/main.qml main.qml
fetch $input/Model/ScreensaverPhotoList.js ScreensaverPhotoList.js
fetch $input/TvComponent/ScreenSaver/Screensaver.qml Screensaver.qml
fetch $input/TvComponent/ScreenSaver/PhotoSlide.qml PhotoSlide.qml
echo "built patched files in $build"
[ "${DRY:-}" = 1 ] && exit 0

ssh "$host" "mkdir -p $base"
scp -q "$build"/* "$here/nosignal.jpg" "$here/uninstall.sh" "$host:$base/"
scp -q "$here/30-home-launcher" "$here/40-home-on-wake" "$host:/var/lib/webosbrew/init.d/"
ssh "$host" "chmod 755 /var/lib/webosbrew/init.d/30-home-launcher /var/lib/webosbrew/init.d/40-home-on-wake $base/uninstall.sh &&
  sh /var/lib/webosbrew/init.d/30-home-launcher && /var/lib/webosbrew/init.d/40-home-on-wake now && tail -6 /tmp/home-launcher.log"
