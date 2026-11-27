# Home launcher for a rooted LG webOS TV

An offline home screen for a rooted LG OLED CX (webOS 5): an alpine scene that
follows the weather (sun, cloud, fog, rain, snow, storms, night), floating frosted-glass icons, the clock, the weather, and live CPU, memory and
network figures. The Home button opens it instead of LG's ribbon, the TV opens it
every time it's switched on (instead of the last input), and the
"No signal" screen on an empty input shows the same scene.

![The home screen (browser preview with the example data)](docs/home-screen.jpg)

- **Favourites:** apps and HDMI inputs are favourited separately and can be reordered.
- **Customisation:** each tile can be renamed and given its own icon and colour, including device icons for consoles, soundbars and PCs. Apps can be hidden.
- **All apps:** lists every app and input, including the Homebrew Channel. The LG Content Store is left out.
- **Network use:** none, apart from the weather (Open-Meteo, coordinates rounded to ~10 km, every 30 minutes while the screen is visible, can be switched off) and, if you set it up, your own Home Assistant on your home network.
- **NAS widget (optional):** a Synology's volume usage, drive temperatures and health, read from Home Assistant's Synology integration.
- **Remote:** OK opens, holding OK opens options, Back closes.

Only tested on an LG OLED CX, webOS 5.6.2. Other models and firmware will differ.

## What's here

| Folder | What it is |
| --- | --- |
| `launcher/` | The launcher, a webOS web app (`local.home.launcher`). Opening `launcher/index.html` in Chrome gives a preview that uses the keyboard as the remote. |
| `home-key/` | Boot hook. It bind-mounts patched copies of three LG files to send Home to the launcher and to restyle the "No signal" screen. `patches/` holds diffs only, because LG's files aren't included. |
| `privacy/` | Boot script that stops LG's crash and analytics uploaders and its ad overlay, blocks LG ad and logging hosts, and firewalls the debug port. |
| `tools/` | Package build, wallpaper render, font fetch and TV app-list scripts. |

## Setup

You need:
- A rooted TV with the [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel), and SSH access as `root`. The scripts use the host alias `lg-tv`, or you can pass another host.
- Google Chrome and Node 22+ on the computer, for the wallpaper and "No signal" renders.

Steps:

```sh
tools/fetch-fonts.sh                     # LG's UI fonts from the TV -> launcher/fonts/
# optional: your first-run layout (favourites, input names, weather town)
cp tools/my-layout.example.json tools/my-layout.json   # then edit
python3 -I tools/make-tv-data.py         # -> launcher/data/tv-data.js (needs tv-snapshot/, see Notes)
python3 -I tools/build-ipk.py            # -> dist/local.home.launcher_<version>_all.ipk
scp dist/*.ipk lg-tv:/tmp/home-launcher.ipk
ssh lg-tv 'luna-send -i luna://com.webos.appInstallService/dev/install \
  "{\"id\":\"local.home.launcher\",\"ipkUrl\":\"/tmp/home-launcher.ipk\",\"subscribe\":true}"'
home-key/install.sh                      # Home button, "No signal" screen, open on power-on
```

Privacy script (optional):

```sh
scp privacy/20-privacy-extra lg-tv:/var/lib/webosbrew/init.d/
ssh lg-tv 'echo <your computer IP> > /var/lib/webosbrew/admin-ip'   # who may reach the debug port
```

Re-rendering images:
- `node tools/render-wallpaper.mjs [name ...]` renders the procedural scene in `launcher/js/scene.js`, one picture per sky: `overcast` → `launcher/data/wallpaper.jpg` (also used for rain and storms), and `clear`, `partly`, `fog`, `snow`, `night` → `launcher/data/scenes/<name>.jpg`. With no names it renders all six.

The scene follows the current weather code: the picture, rain (four strengths), snow, lightning in thunderstorms, thicker mist in fog, and a dimmed scene after dark. It changes with the 30-minute weather update and needs no extra network calls. Customise → Scene → Fixed keeps the original stormy scene. To try one out in the preview, serve `launcher/` over HTTP (e.g. `python3 -m http.server -d launcher`) and add `?wx=<WMO code>` to the address, with `,night` for the night version: `?wx=75` heavy snow, `?wx=95` thunderstorm, `?wx=0,night` clear night.
- `tools/render-nosignal.sh` then makes the 4K "No signal" picture.

## NAS widget (optional)

This needs Home Assistant with the [Synology DSM integration](https://www.home-assistant.io/integrations/synology_dsm/). The widget reads these entities, where `<name>` is your NAS's entity name in Home Assistant:
- `sensor.<name>_volume_1_volume_used`
- `sensor.<name>_volume_1_used_space`
- `sensor.<name>_volume_1_status`
- `sensor.<name>_drive_N_temperature` and `sensor.<name>_drive_N_status`
- the drive bad-sector and remaining-life binary sensors
- `sensor.<name>_cpu_utilization_total` and `sensor.<name>_memory_usage_real` (optional: each ring hides itself if missing)
- `binary_sensor.<name>_security_status` (optional): Security Advisor. Shows "Safe", or names the flagged categories with an amber or red dot

Setup:

1. In Home Assistant, create a long-lived access token: Profile → Security. Home Assistant tokens can't be limited to read-only, so a separate non-admin user is safer. The launcher only ever reads.
2. Copy the token, then save it on the TV without it ever appearing on screen or in your shell history:
   ```sh
   pbpaste > ~/.ha-tv-token && chmod 600 ~/.ha-tv-token     # macOS
   scp ~/.ha-tv-token lg-tv:/var/lib/webosbrew/ha-token
   ssh lg-tv chmod 600 /var/lib/webosbrew/ha-token
   ```
3. Add `"nas": {"url": "http://<home-assistant>:8123", "name": "<name>"}` to `tools/my-layout.json`, then rebuild `tv-data.js` and the package.

The TV fetches the entities itself through the Homebrew Channel, so the token never reaches the launcher page. The widget updates once a minute while the home screen is showing, hides itself when Home Assistant can't be reached, and can be switched off under Customise → NAS storage.

## Undo

- Home button, "No signal" screen and opening on power-on: `ssh lg-tv /var/lib/webosbrew/home-launcher/uninstall.sh`

Opening on power-on: `home-key/40-home-on-wake` runs at boot and keeps a small watcher on the TV's power state (`com.webos.service.tvpower`). After standby (the usual "off" with Quick Start+) or a full restart, it opens the launcher about 3 seconds after the screen comes on; the last input keeps running behind it. Waking from the screensaver or screen-off doesn't count. If a console turns the TV on through HDMI-CEC, the TV still opens the launcher.
- Privacy script: delete `/var/lib/webosbrew/init.d/20-privacy-extra` and reboot.
- If a boot script ever misbehaves, the Homebrew Channel failsafe skips all of them on the next boot.
- After a firmware update, the boot hook leaves any LG file it doesn't recognise alone, so LG's own Home comes back rather than breaking.

## Notes

- The TV denies `listApps` to non-LG apps, so the launcher reads the app list (and the CPU, memory and network figures) through the Homebrew Channel's root `exec` service.
- The app sandbox can't read `/usr/share/fonts`, so the fonts are bundled into the package.
- The launcher starts from `launcher/data/tv-data.example.js`: a few standard apps and the four HDMI inputs. On the TV, the real app list is read live. To use your own preview data and first-run layout, generate `tv-data.js` with `tools/make-tv-data.py`. It reads `tv-snapshot/apps.json` (the output of `luna-send -i luna://com.webos.applicationManager/listApps '{}'`), `tv-snapshot/inputs.json` (from `luna://com.webos.service.eim/getAllInputStatus`) and `tools/my-layout.json`. All three are kept out of git because they describe your own TV.
- LG Smart UI fonts and the LG Home and input-app sources belong to LG Electronics and aren't included.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE.md). Anyone may use, copy, change, fork
and share this for free, for any **noncommercial** purpose: personal use,
hobby projects, study, and non-profit or educational organisations.
**Selling it or charging for it, or using it commercially in any other way, is
not allowed.** Copies must include the licence and its `Required Notice` line.

This covers the code, scripts and images in this repo. It does not cover LG's
software, which the patches in `home-key/patches/` apply to and quote a few
lines of for context, or LG's fonts, which are fetched from your own TV.
