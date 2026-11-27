/* Icon library: original line/solid glyphs on a 64×64 grid, drawn in currentColor.
 * Device glyphs are generic silhouettes (no brand logos). Add your own by adding
 * an entry: key → { label, group, svg: '<inner SVG markup>' }. */
var GLYPHS = {
  // ---- consoles & devices -------------------------------------------------
  ps5: { label: 'PS5', group: 'Devices', svg:
    '<path d="M26 5C15 14 15 50 23 58h4V5z" fill="currentColor"/>' +
    '<path d="M38 5c11 9 11 45 3 53h-4V5z" fill="currentColor"/>' +
    '<rect x="28.5" y="9" width="7" height="46" rx="2" fill="currentColor" opacity=".45"/>' +
    '<rect x="19" y="59" width="26" height="3" rx="1.5" fill="currentColor"/>' },
  ps4: { label: 'Slim console', group: 'Devices', svg:
    '<path d="M6 25 50 20l8 8-44 5z" fill="currentColor"/>' +
    '<path d="M8 36l44-5 6 6-44 5z" fill="currentColor" opacity=".7"/>' },
  xbox: { label: 'Tower console', group: 'Devices', svg:
    '<rect x="18" y="5" width="28" height="54" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="32" cy="15" r="5" fill="currentColor"/>' +
    '<path d="M24 46h16M24 51h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
  switch: { label: 'Handheld (Switch)', group: 'Devices', svg:
    '<rect x="4" y="16" width="13" height="32" rx="6.5" fill="currentColor"/>' +
    '<rect x="47" y="16" width="13" height="32" rx="6.5" fill="currentColor"/>' +
    '<rect x="19" y="16" width="26" height="32" rx="2" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="10.5" cy="26" r="2.6" fill="#000" opacity=".55"/>' +
    '<circle cx="53.5" cy="36" r="2.6" fill="#000" opacity=".55"/>' },
  gamepad: { label: 'Controller', group: 'Devices', svg:
    '<path d="M18 18h28c8 0 13 8 14 20 1 9-6 12-11 6l-5-6H20l-5 6c-5 6-12 3-11-6 1-12 6-20 14-20z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M21 25v10M16 30h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="43" cy="27" r="2.8" fill="currentColor"/><circle cx="49" cy="33" r="2.8" fill="currentColor"/>' },
  soundbar: { label: 'Soundbar', group: 'Devices', svg:
    '<rect x="3" y="26" width="58" height="13" rx="6.5" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<g fill="currentColor"><circle cx="14" cy="32.5" r="2.3"/><circle cx="23" cy="32.5" r="2.3"/><circle cx="32" cy="32.5" r="2.3"/><circle cx="41" cy="32.5" r="2.3"/><circle cx="50" cy="32.5" r="2.3"/></g>' +
    '<path d="M24 47c5 3 11 3 16 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".6"/>' },
  receiver: { label: 'AV receiver', group: 'Devices', svg:
    '<rect x="5" y="19" width="54" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="11" y="27" width="20" height="7" rx="1.5" fill="currentColor"/>' +
    '<circle cx="46" cy="33" r="7" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M10 52v-5M54 52v-5" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  streambox: { label: 'Streaming box', group: 'Devices', svg:
    '<rect x="9" y="22" width="46" height="22" rx="7" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="32" cy="33" r="3" fill="currentColor"/>' },
  stick: { label: 'Streaming stick', group: 'Devices', svg:
    '<rect x="8" y="25" width="36" height="14" rx="5" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="44" y="28" width="12" height="8" rx="1.5" fill="currentColor"/>' },
  bluray: { label: 'Disc player', group: 'Devices', svg:
    '<circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="32" cy="32" r="6" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M32 14a18 18 0 0 1 18 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".55"/>' },
  pc: { label: 'PC / monitor', group: 'Devices', svg:
    '<rect x="6" y="9" width="52" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M32 43v9M21 54h22" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  laptop: { label: 'Laptop', group: 'Devices', svg:
    '<rect x="12" y="13" width="40" height="27" rx="2.5" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M4 47h56l-4 5H8z" fill="currentColor"/>' },
  settop: { label: 'Set-top box', group: 'Devices', svg:
    '<rect x="5" y="26" width="54" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="14" cy="34" r="2.4" fill="currentColor"/><path d="M36 34h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M24 26 16 12M40 26l8-14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
  camera: { label: 'Camera', group: 'Devices', svg:
    '<path d="M8 20h12l4-6h16l4 6h12v32H8z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<circle cx="32" cy="35" r="9" fill="none" stroke="currentColor" stroke-width="3.5"/>' },
  hdmi: { label: 'HDMI', group: 'Devices', svg:
    '<path d="M6 22h52v12l-7 8H13l-7-8z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M16 30h32" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".6"/>' },
  // ---- media & general ---------------------------------------------------
  tv: { label: 'TV', group: 'General', svg:
    '<rect x="5" y="10" width="54" height="36" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M24 54h16M32 46v8" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  antenna: { label: 'Live TV', group: 'General', svg:
    '<rect x="6" y="22" width="52" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M22 6l10 14L42 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  play: { label: 'Play', group: 'General', svg:
    '<path d="M22 13c0-3 3-5 6-3l24 19c2 2 2 4 0 6L28 54c-3 2-6 0-6-3z" fill="currentColor"/>' },
  film: { label: 'Film', group: 'General', svg:
    '<rect x="8" y="10" width="48" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M18 10v44M46 10v44M8 24h10M8 40h10M46 24h10M46 40h10" stroke="currentColor" stroke-width="3"/>' },
  music: { label: 'Music', group: 'General', svg:
    '<path d="M26 46V14l26-5v31" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<ellipse cx="19" cy="47" rx="8" ry="6.5" fill="currentColor"/><ellipse cx="45" cy="41" rx="8" ry="6.5" fill="currentColor"/>' },
  photo: { label: 'Photos', group: 'General', svg:
    '<rect x="6" y="11" width="52" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M10 49l15-17 10 11 7-7 13 13" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<circle cx="44" cy="23" r="4.5" fill="currentColor"/>' },
  globe: { label: 'Web', group: 'General', svg:
    '<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<ellipse cx="32" cy="32" rx="10" ry="24" fill="none" stroke="currentColor" stroke-width="3"/>' +
    '<path d="M9 24h46M9 40h46" stroke="currentColor" stroke-width="3"/>' },
  cast: { label: 'Screen share', group: 'General', svg:
    '<path d="M6 44V14a3 3 0 0 1 3-3h46a3 3 0 0 1 3 3v36a3 3 0 0 1-3 3H34" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M6 34a19 19 0 0 1 19 19M6 43a10 10 0 0 1 10 10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="7.5" cy="51.5" r="2.5" fill="currentColor"/>' },
  headphones: { label: 'Headphones', group: 'General', svg:
    '<path d="M10 40v-6a22 22 0 0 1 44 0v6" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="7" y="38" width="12" height="18" rx="4" fill="currentColor"/><rect x="45" y="38" width="12" height="18" rx="4" fill="currentColor"/>' },
  star: { label: 'Star', group: 'General', svg:
    '<path d="m32 6 7.6 16.3 17.9 2.2-13.2 12.3 3.4 17.7L32 45.7l-15.7 8.8 3.4-17.7L6.5 24.5l17.9-2.2z" fill="currentColor"/>' },
  heart: { label: 'Heart', group: 'General', svg:
    '<path d="M32 55S7 40 7 23c0-8 6-14 13-14 5 0 9 3 12 7 3-4 7-7 12-7 7 0 13 6 13 14 0 17-25 32-25 32z" fill="currentColor"/>' },
  home: { label: 'Home', group: 'General', svg:
    '<path d="M8 30 32 9l24 21M15 25v29h34V25" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="27" y="38" width="10" height="16" fill="currentColor"/>' },
  // ---- minimal app glyphs (generic metaphors, not brand marks) --------------
  library: { label: 'Library', group: 'Apps', svg:
    '<rect x="7" y="13" width="14" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="25" y="13" width="14" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="m43 16 10-2.5 8 37-10 2.5z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  sparkle: { label: 'Sparkle', group: 'Apps', svg:
    '<path d="M27 6c2 13 6 17 19 19-13 2-17 6-19 19-2-13-6-17-19-19 13-2 17-6 19-19z" fill="currentColor"/>' +
    '<path d="M48 38c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z" fill="currentColor" opacity=".7"/>' },
  clapper: { label: 'Clapper', group: 'Apps', svg:
    '<rect x="8" y="27" width="48" height="27" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M8 27 6 18l46-9 2 9z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="m17 16 7 8M30 13l7 8M43 11l6 7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
  chat: { label: 'Chat', group: 'Apps', svg:
    '<path d="M9 11h46v32H31l-11 10V43H9z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M28 22v11M40 22v11" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  waves: { label: 'Sound waves', group: 'Apps', svg:
    '<g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M10 28v8"/><path d="M20 20v24"/><path d="M30 12v40"/><path d="M40 22v20"/><path d="M50 16v32"/></g>' },
  ring: { label: 'Ring', group: 'Apps', svg:
    '<circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="6"/>' +
    '<circle cx="32" cy="32" r="8" fill="currentColor" opacity=".55"/>' },
  power: { label: 'Power', group: 'Apps', svg:
    '<path d="M32 7v23" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M19 15a21 21 0 1 0 26 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' },
  frame: { label: 'Frame', group: 'Apps', svg:
    '<rect x="8" y="14" width="48" height="40" rx="2" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="16" y="22" width="32" height="24" fill="currentColor" opacity=".4"/>' +
    '<path d="m22 14 10-8 10 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' },
  grid: { label: 'All apps', group: 'System', svg:
    '<g fill="currentColor">' + [12, 28, 44].map(function (y) { return [12, 28, 44].map(function (x) {
      return '<rect x="' + (x - 6) + '" y="' + (y - 6) + '" width="16" height="16" rx="5"/>'; }).join(''); }).join('') + '</g>' },
  sliders: { label: 'Customise', group: 'System', svg:
    '<path d="M10 18h44M10 32h44M10 46h44" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="24" cy="18" r="6" fill="#0b0f14" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="42" cy="32" r="6" fill="#0b0f14" stroke="currentColor" stroke-width="3.5"/>' +
    '<circle cx="20" cy="46" r="6" fill="#0b0f14" stroke="currentColor" stroke-width="3.5"/>' },
  // ---- weather (used by the weather widget) -------------------------------
  'wx-sun': { label: 'Clear', group: 'Weather', svg:
    '<circle cx="32" cy="32" r="11" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<g stroke="currentColor" stroke-width="3.5" stroke-linecap="round">' +
    [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path d="M32 7v7" transform="rotate(' + a + ' 32 32)"/>'; }).join('') + '</g>' },
  'wx-moon': { label: 'Clear night', group: 'Weather', svg:
    '<path d="M42 10a22 22 0 1 0 12 30A18 18 0 0 1 42 10z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  'wx-partly': { label: 'Partly cloudy', group: 'Weather', svg:
    '<circle cx="24" cy="22" r="8" fill="none" stroke="currentColor" stroke-width="3.2"/>' +
    '<g stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M24 6v4M8 22h4M12.7 10.7l2.8 2.8M35.3 10.7l-2.8 2.8"/></g>' +
    '<path d="M20 50h28a9 9 0 0 0 0-18 13 13 0 0 0-25 3 7.5 7.5 0 0 0-3 15z" fill="#0b0f14" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  'wx-partly-night': { label: 'Partly cloudy night', group: 'Weather', svg:
    '<path d="M26 8a13 13 0 1 0 12 18A11 11 0 0 1 26 8z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>' +
    '<path d="M20 52h28a9 9 0 0 0 0-18 13 13 0 0 0-25 3 7.5 7.5 0 0 0-3 15z" fill="#0b0f14" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  'wx-cloud': { label: 'Cloudy', group: 'Weather', svg:
    '<path d="M18 48h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  'wx-fog': { label: 'Fog', group: 'Weather', svg:
    '<path d="M18 36h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M10 46h44M16 54h32" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  'wx-drizzle': { label: 'Drizzle', group: 'Weather', svg:
    '<path d="M18 38h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<g fill="currentColor"><circle cx="22" cy="48" r="2.4"/><circle cx="32" cy="52" r="2.4"/><circle cx="42" cy="48" r="2.4"/></g>' },
  'wx-rain': { label: 'Rain', group: 'Weather', svg:
    '<path d="M18 36h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M22 44l-3 8M33 44l-3 8M44 44l-3 8" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
  'wx-heavy': { label: 'Heavy rain', group: 'Weather', svg:
    '<path d="M18 32h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M18 40l-4 10M28 40l-4 10M38 40l-4 10M48 40l-4 10M23 52l-2 5M33 52l-2 5M43 52l-2 5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' },
  'wx-snow': { label: 'Snow', group: 'Weather', svg:
    '<path d="M18 36h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M22 44v10M17.5 46.5l9 5M17.5 51.5l9-5"/><path d="M42 44v10M37.5 46.5l9 5M37.5 51.5l9-5"/></g>' },
  'wx-storm': { label: 'Thunderstorm', group: 'Weather', svg:
    '<path d="M18 34h30a11 11 0 0 0 0-22 15 15 0 0 0-29 4 9 9 0 0 0-1 18z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M34 38l-8 11h8l-5 10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  // ---- system -----------------------------------------------------------
  gear: { label: 'Settings', group: 'System', svg:
    '<g fill="currentColor">' +
    [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) {
      return '<rect x="28" y="4" width="8" height="12" rx="2" transform="rotate(' + a + ' 32 32)"/>';
    }).join('') + '</g>' +
    '<circle cx="32" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="6"/>' },
  terminal: { label: 'Homebrew', group: 'System', svg:
    '<rect x="5" y="10" width="54" height="44" rx="5" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="m15 25 9 7-9 7M29 41h17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  shield: { label: 'Shield', group: 'System', svg:
    '<path d="M32 5 54 13v16c0 14-9 24-22 30C19 53 10 43 10 29V13z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="m22 31 7 7 13-14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  folder: { label: 'Folder', group: 'System', svg:
    '<path d="M6 16a3 3 0 0 1 3-3h14l5 6h27a3 3 0 0 1 3 3v27a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' },
  usb: { label: 'USB', group: 'System', svg:
    '<rect x="20" y="22" width="24" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<path d="M24 22V8h16v14" fill="none" stroke="currentColor" stroke-width="3.5"/>' +
    '<rect x="27" y="12" width="4" height="4" fill="currentColor"/><rect x="33" y="12" width="4" height="4" fill="currentColor"/>' }
};

/* Glass tints for tiles (Auto = clear glass). */
var SWATCHES = ['#5b7fa6', '#4f8a93', '#5f8f77', '#8a9a6a', '#b39a64', '#b07a5e',
                '#a66a6a', '#9c6b88', '#7f6fa8', '#5f6b99', '#6b7785', '#d6dde4'];

/* Minimal-style defaults per app: glyph + accent (the glow colour on focus).
 * Accents are muted, moonlit tones to sit with the alpine scene.
 * Apps not listed get letters and a neutral accent. */
var APP_STYLE = {
  'youtube.leanback.v4':           { glyph: 'play',     accent: '#e7a3a3' },
  'org.jellyfin.webos':            { glyph: 'library',  accent: '#b7a9e6' },
  'org.webosbrew.hbchannel':       { glyph: 'terminal', accent: '#e3a6c4' },
  'com.disney.disneyplus-prod':    { glyph: 'sparkle',  accent: '#9fd6d2' },
  'amazon':                        { glyph: 'clapper',  accent: '#9cc3e8' },
  'twitch.adamffdev.v1':           { glyph: 'chat',     accent: '#c2ade6' },
  'spotify-beehive':               { glyph: 'waves',    accent: '#a6d8b4' },
  'amazon.alexa.view':             { glyph: 'ring',     accent: '#9fd0e6' },
  'com.webos.app.homeconnect':     { glyph: 'home',     accent: '#b4d3e6' },
  'com.palm.app.settings':         { glyph: 'gear',     accent: '#c9d3dd' },
  'com.webos.app.livetv':          { glyph: 'antenna',  accent: '#e3cf9f' },
  'com.webos.app.miracast':        { glyph: 'cast',     accent: '#adc8e6' },
  'com.webos.app.browser':         { glyph: 'globe',    accent: '#adc8e6' },
  'com.webos.app.music':           { glyph: 'music',    accent: '#cdb8e6' },
  'com.webos.app.photovideo':      { glyph: 'photo',    accent: '#e3b3cb' },
  'com.webos.app.igallery':        { glyph: 'frame',    accent: '#a9d9c4' },
  'org.webosbrew.appupdateblocker':{ glyph: 'shield',   accent: '#b6c1cc' },
  'com.amazoff.patcher':           { glyph: 'power',    accent: '#e3aaaa' },
  'com.webos.app.hdmi1':           { glyph: 'ps5',      accent: '#a9c4ea' },
  'com.webos.app.hdmi2':           { glyph: 'soundbar', accent: '#d5dde5' },
  'com.webos.app.hdmi3':           { glyph: 'pc',       accent: '#b6c1cc' },
  'com.webos.app.hdmi4':           { glyph: 'switch',   accent: '#e8aaaa' }
};

function glyphSVG(key) {
  var g = GLYPHS[key];
  if (!g) return '';
  return '<svg viewBox="0 0 64 64" aria-hidden="true">' + g.svg + '</svg>';
}
