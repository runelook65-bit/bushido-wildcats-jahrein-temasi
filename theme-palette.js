// Bushido Wildcats — Chrome/Brave tema paleti (tek kaynak)
const BW_PALETTE = {
  bgDeep:      '#050403',
  bgFrame:     '#050403',
  bgToolbar:   '#120e0a',
  bgSurface:   '#2a1f12',
  bgOmnibox:   '#0c0906',
  gold:        '#c8a84b',
  goldBright:  '#ffd88c',
  goldMuted:   '#7a5c28',
  goldDim:     '#4a3820',
  crimson:     '#6b1515',
  text:        '#ffe8b0',
  textDim:     'rgba(200,168,75,0.62)'
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function rgbScale(rgb, factor) {
  return rgb.map(c => Math.max(0, Math.min(255, Math.round(c * factor))));
}

function rgbMix(a, b, t) {
  return a.map((c, i) => Math.round(c * (1 - t) + b[i] * t));
}

function buildChromeThemeManifest(opts) {
  const frame       = hexToRgb(opts.frame);
  const toolbar     = hexToRgb(opts.toolbar);
  const tabActive   = opts.tabActive ? hexToRgb(opts.tabActive) : rgbScale(toolbar, 1.28);
  const tabText     = hexToRgb(opts.tabText);
  const tabBgText   = hexToRgb(opts.tabBgText);
  const bookmark    = hexToRgb(opts.bookmark);
  const ntpBg       = hexToRgb(opts.ntpBg);
  const omnibox     = hexToRgb(opts.omnibox || opts.frame);
  const crimson     = hexToRgb(opts.crimson || opts.frame);

  const frameInactive   = rgbScale(frame, 0.84);
  const tabInactive     = rgbScale(tabBgText, 0.68);
  const tabBgInactive   = rgbMix(frame, toolbar, 0.35);
  const fieldBorder     = rgbScale(bookmark, 0.42);
  const fieldFocus      = rgbMix(toolbar, tabActive, 0.55);
  const incognitoFrame  = rgbMix(frame, crimson, 0.22);

  return {
    manifest_version: 3,
    name: 'Bushido Wildcats — Jahrein Teması (Renkler)',
    version: '1.4.0',
    description: 'Bushido Wildcats ve Jahrein temalı özel tarayıcı görünümü',
    icons: {
      16:  'images/icon-16.png',
      48:  'images/icon-48.png',
      128: 'images/icon-128.png'
    },
    theme: {
      images: {
        theme_frame:                    'images/frame.png',
        theme_frame_inactive:           'images/frame.png',
        theme_frame_incognito:          'images/frame.png',
        theme_frame_incognito_inactive: 'images/frame.png',
        theme_ntp_background:           'images/background.png',
        theme_ntp_attribution:          'images/logo.png'
      },
      colors: {
        frame:                          frame,
        frame_inactive:                 frameInactive,
        frame_incognito:                incognitoFrame,
        frame_incognito_inactive:       rgbScale(incognitoFrame, 0.86),
        background_tab:                 tabActive,
        background_tab_inactive:        tabBgInactive,
        background_tab_incognito:       rgbMix(tabBgInactive, crimson, 0.18),
        background_tab_incognito_inactive: rgbScale(tabBgInactive, 0.92),
        toolbar:                        toolbar,
        toolbar_text:                   tabText,
        toolbar_button_icon:            bookmark,
        toolbar_field:                  omnibox,
        toolbar_field_border:           fieldBorder,
        toolbar_field_focus:            fieldFocus,
        toolbar_field_text:             tabText,
        toolbar_field_highlight:        bookmark,
        toolbar_field_highlight_text:   tabText,
        toolbar_top_separator:          rgbScale(frame, 1.12),
        toolbar_bottom_separator:       bookmark,
        tab_text:                       tabText,
        tab_background_text:            tabBgText,
        tab_background_text_inactive:   tabInactive,
        tab_background_text_incognito:  tabBgText,
        tab_background_text_incognito_inactive: tabInactive,
        bookmark_text:                  bookmark,
        ntp_background:                 ntpBg,
        ntp_text:                       tabText,
        ntp_link:                       bookmark,
        ntp_header:                     toolbar,
        omnibox_background:             omnibox,
        omnibox_text:                   tabText,
        omnibox_selection:              fieldBorder,
        omnibox_results_background:     toolbar,
        omnibox_results_text:           tabText,
        button_background:              rgbScale(toolbar, 0.88)
      },
      tints: {
        buttons:        [0.10, 0.72, 0.62],
        frame:          [-1, -1, -1],
        frame_inactive: [-1, -1, -1],
        background_tab: [-1, -1, -1]
      },
      properties: {
        ntp_background_alignment: 'center',
        ntp_background_repeat:    'no-repeat',
        ntp_logo_alternate:       1
      }
    }
  };
}

function getDefaultChromeThemeManifest() {
  const p = BW_PALETTE;
  return buildChromeThemeManifest({
    frame:     p.bgFrame,
    toolbar:   p.bgToolbar,
    tabActive: p.bgSurface,
    tabText:   p.goldBright,
    tabBgText: p.goldMuted,
    bookmark:  p.gold,
    ntpBg:     p.bgDeep,
    omnibox:   p.bgOmnibox,
    crimson:   p.crimson
  });
}
