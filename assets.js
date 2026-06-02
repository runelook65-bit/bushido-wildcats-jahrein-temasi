const BRAND_LOGO_PATH = 'images/logo.png';
const BRAND_LOGO_VERSION = '1.1.0';

function brandLogoUrl() {
  const base = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL)
    ? chrome.runtime.getURL(BRAND_LOGO_PATH)
    : BRAND_LOGO_PATH;
  return `${base}?v=${BRAND_LOGO_VERSION}`;
}

function applyFavicon() {
  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon) favicon.href = brandLogoUrl();
}

function applyBrandLogos(ids) {
  const url = brandLogoUrl();
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.src = url;
  });
  applyFavicon();
}
