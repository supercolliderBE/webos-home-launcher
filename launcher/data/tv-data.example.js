// Example data for the preview and a first build. Your own is generated into
// tv-data.js (not in the repo) by tools/make-tv-data.py and loaded after this.
var TV_DATA = {
 "items": [
  {
   "id": "com.palm.app.settings",
   "kind": "app",
   "title": "Settings",
   "tvIcon": "/usr/palm/applications/com.palm.app.settings/icon.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.livetv",
   "kind": "app",
   "title": "Live TV",
   "tvIcon": "/usr/palm/applications/com.webos.app.livetv/assets/icon_livetv_130.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "org.webosbrew.hbchannel",
   "kind": "app",
   "title": "Homebrew Channel",
   "tvIcon": "/media/developer/apps/usr/palm/applications/org.webosbrew.hbchannel/assets/icon130.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.browser",
   "kind": "app",
   "title": "Web Browser",
   "tvIcon": "/media/system/apps/usr/palm/applications/com.webos.app.browser/assets/hd1080/webbrowser_large_icon.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.photovideo",
   "kind": "app",
   "title": "Photo & Video",
   "tvIcon": "/usr/palm/applications/com.webos.app.photovideo/icon_photovideo.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.music",
   "kind": "app",
   "title": "Music",
   "tvIcon": "/usr/palm/applications/com.webos.app.music/icon_music.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.miracast",
   "kind": "app",
   "title": "Screen Share",
   "tvIcon": "/usr/palm/applications/com.webos.app.miracast/icon.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.hdmi1",
   "kind": "input",
   "title": "HDMI 1",
   "port": "HDMI 1",
   "deviceLabel": "",
   "connected": true,
   "tvIcon": "/usr/palm/applications/com.webos.app.hdmi1/assets/icon_HDMI_1_130.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.hdmi2",
   "kind": "input",
   "title": "HDMI 2",
   "port": "HDMI 2",
   "deviceLabel": "",
   "connected": false,
   "tvIcon": "/usr/palm/applications/com.webos.app.hdmi2/assets/icon_HDMI_2_130.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.hdmi3",
   "kind": "input",
   "title": "HDMI 3",
   "port": "HDMI 3",
   "deviceLabel": "",
   "connected": false,
   "tvIcon": "/usr/palm/applications/com.webos.app.hdmi3/assets/icon_HDMI_3_130.png",
   "previewIcon": "",
   "bg": ""
  },
  {
   "id": "com.webos.app.hdmi4",
   "kind": "input",
   "title": "HDMI 4",
   "port": "HDMI 4",
   "deviceLabel": "",
   "connected": false,
   "tvIcon": "/usr/palm/applications/com.webos.app.hdmi4/assets/icon_HDMI_4_130.png",
   "previewIcon": "",
   "bg": ""
  }
 ],
 "defaults": {
  "favourites": [
   "org.webosbrew.hbchannel",
   "com.webos.app.livetv",
   "com.webos.app.hdmi1"
  ],
  "hidden": [],
  "overrides": {
   "com.webos.app.hdmi1": {
    "name": "Console",
    "icon": "glyph:gamepad"
   }
  },
  "clock24": true,
  "weatherLoc": null
 }
};
