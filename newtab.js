// =============================================
// ÖZEL MERKEZ YENİ SEKME — v1.0.0 (Web Store Ready)
// =============================================

// High-Fidelity chrome API mock for local standalone debugging & browser compliance
if (typeof chrome === 'undefined' || !chrome.storage) {
  const mockStorage = {
    get: function(keys, callback) {
      const res = {};
      const keysArr = Array.isArray(keys) ? keys : Object.keys(keys || {});
      keysArr.forEach(k => {
        const val = localStorage.getItem('mock_' + k);
        if (val !== null) {
          try { res[k] = JSON.parse(val); } catch { res[k] = val; }
        }
      });
      setTimeout(() => callback(res), 0);
    },
    set: function(items, callback) {
      Object.entries(items).forEach(([k, v]) => {
        localStorage.setItem('mock_' + k, typeof v === 'object' ? JSON.stringify(v) : v);
      });
      if (callback) setTimeout(callback, 0);
    },
    remove: function(keys, callback) {
      const keysArr = Array.isArray(keys) ? keys : [keys];
      keysArr.forEach(k => localStorage.removeItem('mock_' + k));
      if (callback) setTimeout(callback, 0);
    }
  };
  window.chrome = {
    storage: {
      local: mockStorage,
      sync: mockStorage,
      onChanged: {
        addListener: () => {}
      }
    },
    runtime: {
      getURL: (path) => path,
      openOptionsPage: () => { window.open('popup.html', '_blank'); }
    },
    tabs: {
      query: (queryInfo, callback) => {
        if (callback) setTimeout(() => callback([]), 0);
      },
      reload: () => {}
    }
  };
}

// XSS URL Sanitizer to prevent javascript: and data: protocol exploits
function sanitizeUrl(url) {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    console.warn("Blocked potentially malicious protocol in URL:", trimmed);
    return '#';
  }
  return trimmed;
}

// Robust Offline API Fallbacks
const DEFAULT_WEATHER = {
  code: 0, // Clear Sky
  temp: 21,
  wind: 10,
  hum: 60
};

const BACKGROUND_IMAGES = [
  'images/background.png',
  'images/background-2.png',
  'images/background-3.png',
  'images/background-4.png'
];

function applyBackground(index) {
  if (!domBgImage) return;
  const idx = Math.max(0, Math.min(BACKGROUND_IMAGES.length - 1, Number(index) || 0));
  const src = BACKGROUND_IMAGES[idx];
  if (domBgImage.getAttribute('src') !== src) {
    domBgImage.src = src;
  }
}

// =============================================
// GLOBAL STATE VE DEĞİŞKENLER
// =============================================
let shortcuts = [];

const REMOVED_SHORTCUT_URLS = new Set([
  'https://youtube.com',
  'https://www.youtube.com',
  'https://mail.google.com',
  'https://twitter.com',
  'https://x.com',
]);

function filterShortcuts(list) {
  return (list || []).filter((sc) => {
    const url = (sc.url || '').trim().replace(/\/+$/, '').toLowerCase();
    return !REMOVED_SHORTCUT_URLS.has(url);
  });
}
let dragSrcIdx = null;
let selectedIcon = ''; // Seçilen özel ikon ('' = varsayılan favicon)

// =============================================
// DOM ÖĞELERİ ÖNBELLEĞİ (DOM Query Cache - Performance Optimization)
// =============================================
let domClock = null;
let domDate = null;
let domDateAnalog = null;
let domContentTracker = null;
let domWeatherIcon = null;
let domWeatherTemp = null;
let domWeatherDesc = null;
let domWeatherWind = null;
let domWeatherHumidity = null;
let domWeatherCity = null;
let domDailyQuote = null;
let domDailyQuoteAuthor = null;
let domBgImage = null;
let domBgOverlay = null;
let domHandHour = null;
let domHandMinute = null;
let domHandSecond = null;
let domClockDigital = null;
let domClockAnalog = null;

function cacheDomElements() {
  domClock = document.getElementById('clock');
  domDate = document.getElementById('date');
  domDateAnalog = document.getElementById('date-analog');
  domContentTracker = document.getElementById('content-tracker');
  domWeatherIcon = document.getElementById('weather-icon');
  domWeatherTemp = document.getElementById('weather-temp');
  domWeatherDesc = document.getElementById('weather-desc');
  domWeatherWind = document.getElementById('weather-wind');
  domWeatherHumidity = document.getElementById('weather-humidity');
  domWeatherCity = document.getElementById('weather-city');
  domDailyQuote = document.getElementById('daily-quote');
  domDailyQuoteAuthor = document.getElementById('daily-quote-author');
  domBgImage = document.getElementById('bg-image');
  domBgOverlay = document.getElementById('bg-overlay');
  domHandHour = document.getElementById('hand-hour');
  domHandMinute = document.getElementById('hand-minute');
  domHandSecond = document.getElementById('hand-second');
  domClockDigital = document.getElementById('clock-digital');
  domClockAnalog = document.getElementById('clock-analog');
}

// =============================================
// 1. SAAT & TARİH (Dijital + Analog)
// =============================================
const DAYS   = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Analog saat skalası (12 işaret)
(function buildAnalogTicks() {
  const g = document.getElementById('hour-marks');
  if (!g) return;
  for (let i = 0; i < 12; i++) {
    const angle = (i * 30) * Math.PI / 180;
    const isMajor = i % 3 === 0;
    const r1 = isMajor ? 75 : 78;
    const r2 = 88;
    const x1 = 100 + r1 * Math.sin(angle);
    const y1 = 100 - r1 * Math.cos(angle);
    const x2 = 100 + r2 * Math.sin(angle);
    const y2 = 100 - r2 * Math.cos(angle);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('stroke', isMajor ? '#c8a84b' : 'rgba(200,168,75,0.35)');
    line.setAttribute('stroke-width', isMajor ? '2.5' : '1');
    line.setAttribute('stroke-linecap', 'round');
    g.appendChild(line);
  }
})();

function rotateSvgHand(el, deg) {
  if (!el) return;
  el.setAttribute('transform', `rotate(${deg}, 100, 100)`);
}

let clockMode = 'digital'; // 'digital' | 'analog' | 'both'

function applyClockMode(mode) {
  clockMode = mode;
  if (!domClockDigital || !domClockAnalog) return;
  if (mode === 'digital') { domClockDigital.classList.remove('hidden'); domClockAnalog.classList.add('hidden'); }
  else if (mode === 'analog')  { domClockDigital.classList.add('hidden'); domClockAnalog.classList.remove('hidden'); }
  else { domClockDigital.classList.remove('hidden'); domClockAnalog.classList.remove('hidden'); }
}

function updateClock() {
  const now  = new Date();
  const h    = String(now.getHours()).padStart(2, '0');
  const m    = String(now.getMinutes()).padStart(2, '0');
  
  // Format: "2 HAZİRAN 2026 • SALI" with Turkish uppercase support
  const turkishToUpper = (str) => str.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
  const dayStr = turkishToUpper(DAYS[now.getDay()]);
  const monthStr = turkishToUpper(MONTHS[now.getMonth()]);
  const dateStr = `${now.getDate()} ${monthStr} ${now.getFullYear()} • ${dayStr}`;

  if (domClock) domClock.textContent = `${h}:${m}`;
  if (domDate)  domDate.textContent  = dateStr;
  if (domDateAnalog) domDateAnalog.textContent = dateStr;

  // Analog kollar
  const secs  = now.getSeconds();
  const mins  = now.getMinutes() + secs / 60;
  const hours = (now.getHours() % 12) + mins / 60;
  rotateSvgHand(domHandHour,   hours * 30);
  rotateSvgHand(domHandMinute, mins  * 6);
  rotateSvgHand(domHandSecond, secs  * 6);
}

// =============================================
// 2. STORAGE AYARLARI, BAŞLATMA & CANLI SENKRONİZASYON
// =============================================
function applyAllSettings(data) {
  // Arama motoru
  const engine = data.searchEngine || 'google';
  const form   = document.getElementById('search-form');
  const engines = {
    google:    'https://www.google.com/search',
    bing:      'https://www.bing.com/search',
    duckduckgo:'https://duckduckgo.com/',
    yandex:    'https://yandex.com/search/'
  };
  if (form && engines[engine]) form.action = engines[engine];

  // Saat modu
  applyClockMode(data.clockMode || 'digital');

  // Aksan renkleri
  if (data.accentColor)  document.documentElement.style.setProperty('--accent',  data.accentColor);
  if (data.accentColor2) document.documentElement.style.setProperty('--accent2', data.accentColor2);

  // Arka plan opaklık ve bulanıklık
  const opacity = data.bgOpacity !== undefined ? data.bgOpacity : 100;
  const blur    = data.bgBlur    !== undefined ? data.bgBlur    : 0;
  
  if (domBgOverlay) domBgOverlay.style.backdropFilter = `blur(${blur}px)`;

  if (domBgImage) {
    const setOpacity = () => {
      domBgImage.style.opacity = opacity / 100;
    };
    applyBackground(data.bgIndex !== undefined ? data.bgIndex : 0);
    if (domBgImage.complete) {
      setOpacity();
    } else {
      domBgImage.onload = setOpacity;
    }
  }

  // Savaş takvimi & hava durumu
  const city = data.prayerCity || 'Istanbul';
  initContentTracker();
  initWeather(city, data);

  // Kısayollar
  shortcuts = filterShortcuts(data.shortcuts);
  if (data.shortcuts && shortcuts.length !== data.shortcuts.length) {
    chrome.storage.sync.set({ shortcuts });
    chrome.storage.local.set({ shortcuts });
  }
  renderShortcuts();
}

// 0ms Çift-Katmanlı Depolama Yükleyicisi (Local First + Sync Fallback)
function initializeApp() {
  applyFavicon();
  cacheDomElements();
  updateClock();
  setInterval(updateClock, 1000);

  chrome.storage.local.get([
    'searchEngine', 'bgOpacity', 'bgBlur', 'accentColor', 'accentColor2', 'prayerCity', 'bgIndex', 'clockMode', 'shortcuts',
    'cachedWeatherCity', 'cachedWeatherTime', 'cachedWeatherData'
  ], (localData) => {
    if (!localData.prayerCity) {
      chrome.storage.sync.get([
        'searchEngine', 'bgOpacity', 'bgBlur', 'accentColor', 'accentColor2', 'prayerCity', 'bgIndex', 'clockMode', 'shortcuts'
      ], (syncData) => {
        const merged = { ...syncData, ...localData };
        applyAllSettings(merged);
        chrome.storage.local.set(syncData);
      });
    } else {
      applyAllSettings(localData);
    }
  });
}

// Gerçek zamanlı yenilemesiz canlı senkronizasyon (Zero-Reload Live Sync)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' && area !== 'sync') return;

  // 1. Opaklık
  if (changes.bgOpacity) {
    const opacity = changes.bgOpacity.newValue !== undefined ? changes.bgOpacity.newValue : 100;
    if (domBgImage) domBgImage.style.opacity = opacity / 100;
  }

  // 2. Bulanıklık
  if (changes.bgBlur) {
    const blur = changes.bgBlur.newValue !== undefined ? changes.bgBlur.newValue : 0;
    if (domBgOverlay) domBgOverlay.style.backdropFilter = `blur(${blur}px)`;
  }

  // 3. Aksan Renkleri
  if (changes.accentColor) {
    document.documentElement.style.setProperty('--accent', changes.accentColor.newValue);
  }
  if (changes.accentColor2) {
    document.documentElement.style.setProperty('--accent2', changes.accentColor2.newValue);
  }

  // 4. Saat Modu
  if (changes.clockMode) {
    applyClockMode(changes.clockMode.newValue || 'digital');
  }

  // 5. Arama Motoru
  if (changes.searchEngine) {
    const engine = changes.searchEngine.newValue || 'google';
    const form   = document.getElementById('search-form');
    const engines = {
      google:    'https://www.google.com/search',
      bing:      'https://www.bing.com/search',
      duckduckgo:'https://duckduckgo.com/',
      yandex:    'https://yandex.com/search/'
    };
    if (form && engines[engine]) form.action = engines[engine];
  }

  // 6. Arka plan teması
  if (changes.bgIndex) {
    applyBackground(changes.bgIndex.newValue !== undefined ? changes.bgIndex.newValue : 0);
  }

  // 7. Şehir değişikliği (hava durumu)
  if (changes.prayerCity) {
    const newCity = changes.prayerCity.newValue || 'Istanbul';
    if (domWeatherCity) domWeatherCity.textContent = newCity;
    initWeather(newCity, null);
  }

  // 8. Kısayollar
  if (changes.shortcuts) {
    shortcuts = changes.shortcuts.newValue || [];
    renderShortcuts();
  }
});

// =============================================
// 3. İÇERİK TAKİBİ (YouTube, X, Kick)
// =============================================
const CONTENT_TRACKER_CACHE_MS = 15 * 60 * 1000;
const YOUTUBE_CHANNEL_ID = 'UCfo8l0mgO_eleaditz0EClA';
const KICK_CHANNEL = 'jahrein';
const X_SCREEN_NAME = 'jahreinG';

const CONTENT_PLATFORMS = [
  {
    id: 'youtube',
    label: 'YouTube',
    icon: 'images/social/youtube.png',
    profileUrl: 'https://www.youtube.com/@jahreinboss',
  },
  {
    id: 'x',
    label: 'X',
    icon: 'images/social/x.png',
    profileUrl: 'https://x.com/jahreinG',
  },
  {
    id: 'kick',
    label: 'Kick',
    icon: 'images/social/kick.png',
    profileUrl: 'https://kick.com/jahrein',
  },
];

function truncateText(text, maxLen = 34) {
  const value = (text || '').replace(/\s+/g, ' ').trim();
  if (value.length <= maxLen) return value;
  return `${value.slice(0, maxLen - 1)}…`;
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Az önce';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} dk`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} sa`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} gün`;
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function renderContentTrackerSkeleton() {
  if (!domContentTracker) return;
  domContentTracker.innerHTML = CONTENT_PLATFORMS.map(() =>
    `<div class="content-tracker-item skeleton"><span></span><span></span></div>`
  ).join('');
}

function renderContentTrackerItems(items) {
  if (!domContentTracker) return;
  domContentTracker.innerHTML = '';

  items.forEach((item) => {
    const link = document.createElement('a');
    link.className = 'content-tracker-item';
    link.href = item.url || item.profileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = item.fullTitle || item.title || item.label;

    const rel = item.publishedAt ? formatRelativeTime(item.publishedAt) : '';
    const displayTitle = rel && item.title !== 'Korumalı hesap' && item.title !== 'Yüklenemedi'
      ? `${item.title} · ${rel}`
      : (item.title || 'Profili aç');

    link.innerHTML = `
      <div class="content-tracker-item-left">
        <img class="content-tracker-icon" src="${item.icon}" alt="${item.label}" loading="lazy" />
        <span class="content-tracker-name">${item.label}</span>
      </div>
      <span class="content-tracker-title">${displayTitle}</span>
    `;

    domContentTracker.appendChild(link);
  });
}

async function fetchYouTubeLatest() {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`);
  if (!res.ok) throw new Error('YouTube feed unavailable');

  const xml = await res.text();
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const entry = doc.querySelector('entry');
  if (!entry) throw new Error('YouTube entry missing');

  const title = entry.querySelector('title')?.textContent?.trim() || 'Son video';
  const published = entry.querySelector('published')?.textContent;
  const videoIdMatch = xml.match(/<(?:yt:)?videoId>([^<]+)<\/(?:yt:)?videoId>/);
  const videoId =
    entry.querySelector('videoId')?.textContent ||
    entry.getElementsByTagNameNS('http://www.youtube.com/xml/schemas/2015', 'videoId')[0]?.textContent ||
    (videoIdMatch ? videoIdMatch[1] : null);

  if (!videoId) throw new Error('YouTube video id missing');

  return {
    title: truncateText(title),
    fullTitle: title,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    publishedAt: published,
  };
}

async function fetchKickLatest() {
  const headers = {
    Accept: 'application/json',
    Referer: `https://kick.com/${KICK_CHANNEL}`,
  };

  const channelRes = await fetch(`https://kick.com/api/v2/channels/${KICK_CHANNEL}`, { headers });
  if (channelRes.ok) {
    const channel = await channelRes.json();
    if (channel.livestream) {
      const liveTitle = channel.livestream.session_title || 'Canlı yayın';
      return {
        title: truncateText(liveTitle),
        fullTitle: liveTitle,
        url: `https://kick.com/${KICK_CHANNEL}`,
        publishedAt: channel.livestream.started_at || channel.livestream.created_at,
      };
    }
  }

  const res = await fetch(`https://kick.com/api/v2/channels/${KICK_CHANNEL}/videos`, { headers });
  if (!res.ok) throw new Error('Kick API unavailable');

  const videos = await res.json();
  const latest = Array.isArray(videos) ? videos[0] : null;
  if (!latest) throw new Error('Kick video missing');

  const title = latest.session_title || latest.title || 'Son yayın';
  const slug = latest.slug || latest.uuid || latest.video?.uuid;
  const url = slug
    ? `https://kick.com/${KICK_CHANNEL}/videos/${slug}`
    : `https://kick.com/${KICK_CHANNEL}`;

  return {
    title: truncateText(title),
    fullTitle: title,
    url,
    publishedAt: latest.created_at || latest.started_at,
  };
}

async function fetchXLatest() {
  const res = await fetch(`https://api.fxtwitter.com/${X_SCREEN_NAME}`);
  if (!res.ok) throw new Error('X API unavailable');

  const json = await res.json();
  const user = json.user;
  if (!user) throw new Error('X user missing');

  if (user.protected) {
    return {
      title: 'Korumalı hesap',
      fullTitle: 'Gönderiler yalnızca takipçilere açık — profile git',
      url: user.url || `https://x.com/${X_SCREEN_NAME}`,
      publishedAt: null,
    };
  }

  return {
    title: 'Profili aç',
    fullTitle: user.description || 'Son gönderiyi görüntüle',
    url: user.url || `https://x.com/${X_SCREEN_NAME}`,
    publishedAt: null,
  };
}

async function fetchPlatformLatest(platform) {
  if (platform.id === 'youtube') return fetchYouTubeLatest();
  if (platform.id === 'kick') return fetchKickLatest();
  if (platform.id === 'x') return fetchXLatest();
  throw new Error('Unknown platform');
}

async function loadContentTracker(forceRefresh = false) {
  if (!domContentTracker) return;

  if (!forceRefresh) {
    const cached = await new Promise((resolve) => {
      chrome.storage.local.get(['cachedContentTrackerTime', 'cachedContentTrackerData'], resolve);
    });
    const cacheAge = Date.now() - (cached.cachedContentTrackerTime || 0);
    if (cached.cachedContentTrackerData && cacheAge < CONTENT_TRACKER_CACHE_MS) {
      renderContentTrackerItems(cached.cachedContentTrackerData);
      return;
    }
  }

  renderContentTrackerSkeleton();

  const results = await Promise.all(
    CONTENT_PLATFORMS.map(async (platform) => {
      try {
        const latest = await fetchPlatformLatest(platform);
        return {
          ...platform,
          title: latest.title,
          fullTitle: latest.fullTitle,
          url: latest.url || platform.profileUrl,
          publishedAt: latest.publishedAt,
        };
      } catch (err) {
        console.warn(`Content tracker (${platform.id}) failed:`, err);
        return {
          ...platform,
          title: 'Yüklenemedi',
          fullTitle: platform.profileUrl,
          url: platform.profileUrl,
        };
      }
    })
  );

  chrome.storage.local.set({
    cachedContentTrackerTime: Date.now(),
    cachedContentTrackerData: results,
  });

  renderContentTrackerItems(results);
}

function initContentTracker() {
  loadContentTracker();
}

// =============================================
// 4. HAVA DURUMU (GOLDEN SVG ICONS)
// =============================================
const WEATHER_DESC = {
  0: 'Açık',
  1: 'Az Bulutlu',
  2: 'Parçalı Bulutlu',
  3: 'Kapalı',
  45: 'Sisli',
  48: 'Sisli',
  51: 'Çiseleyen',
  53: 'Çiseleyen',
  55: 'Çiseleyen',
  61: 'Yağmurlu',
  63: 'Yağmurlu',
  65: 'Şiddetli Yağmur',
  71: 'Karlı',
  73: 'Karlı',
  75: 'Yoğun Kar',
  80: 'Sağanak',
  81: 'Sağanak',
  82: 'Şiddetli Sağanak',
  95: 'Fırtınalı',
  96: 'Fırtınalı',
  99: 'Şiddetli Fırtına'
};

const WEATHER_ICONS_SVG = {
  clear_day: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  clear_night: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  cloudy: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
  partly_cloudy_day: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.9 10.15A5 5 0 0 0 9.15 16.9M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
  partly_cloudy_night: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" style="transform: translate(-2px, 2px);"/></svg>`,
  rainy: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 13a4 4 0 0 1-8 0"/><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><line x1="8" y1="22" x2="8" y2="24"/><line x1="12" y1="22" x2="12" y2="24"/><line x1="16" y1="22" x2="16" y2="24"/></svg>`,
  snowy: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="8" y1="20" x2="8.01" y2="20"/><line x1="12" y1="18" x2="12.01" y2="18"/><line x1="12" y1="22" x2="12.01" y2="22"/><line x1="16" y1="16" x2="16.01" y2="16"/><line x1="16" y1="20" x2="16.01" y2="20"/></svg>`,
  thunderstorm: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 8.58"/><polyline points="13 11 9 17 12 17 11 23 15 17 12 17 13 11"/></svg>`
};

const CITY_COORDS = {
  'Istanbul':  { lat: 41.01, lon: 28.95 },
  'Ankara':    { lat: 39.93, lon: 32.85 },
  'Izmir':     { lat: 38.42, lon: 27.14 },
  'Bursa':     { lat: 40.19, lon: 29.06 },
  'Antalya':   { lat: 36.89, lon: 30.71 },
  'Adana':     { lat: 37.00, lon: 35.32 },
  'Konya':     { lat: 37.87, lon: 32.49 },
  'Gaziantep': { lat: 37.07, lon: 37.38 },
  'Samsun':    { lat: 41.29, lon: 36.33 },
  'Trabzon':   { lat: 41.00, lon: 39.72 }
};

function getWeatherIconSVG(code) {
  const now = new Date();
  const hours = now.getHours();
  const isDay = hours >= 6 && hours < 20;

  if (code === 0) {
    return isDay ? WEATHER_ICONS_SVG.clear_day : WEATHER_ICONS_SVG.clear_night;
  }
  if (code === 1 || code === 2) {
    return isDay ? WEATHER_ICONS_SVG.partly_cloudy_day : WEATHER_ICONS_SVG.partly_cloudy_night;
  }
  if (code === 3 || code === 45 || code === 48) {
    return WEATHER_ICONS_SVG.cloudy;
  }
  if ((code >= 51 && code <= 65) || code === 80 || code === 81) {
    return WEATHER_ICONS_SVG.rainy;
  }
  if (code >= 71 && code <= 75) {
    return WEATHER_ICONS_SVG.snowy;
  }
  if (code === 82 || code >= 95) {
    return WEATHER_ICONS_SVG.thunderstorm;
  }
  return WEATHER_ICONS_SVG.clear_day;
}

function clearWeatherSkeletons(message = 'Veri alınamadı') {
  if (domWeatherDesc) domWeatherDesc.textContent = message;
  if (domWeatherTemp) domWeatherTemp.textContent = '--°';
  if (domWeatherWind) domWeatherWind.textContent = 'Rüzgar: --';
  if (domWeatherHumidity) domWeatherHumidity.textContent = 'Nem: --';
  if (domWeatherIcon) domWeatherIcon.innerHTML = '';
}

async function initWeather(city, localData) {
  if (!localData) {
    localData = await new Promise(resolve => {
      chrome.storage.local.get(['cachedWeatherCity', 'cachedWeatherTime', 'cachedWeatherData'], resolve);
    });
  }
  const cacheAge = Date.now() - ((localData ? localData.cachedWeatherTime : 0) || 0);
  const thirtyMinutes = 30 * 60 * 1000;

  if (localData && localData.cachedWeatherCity === city && localData.cachedWeatherData && cacheAge < thirtyMinutes) {
    applyWeatherData(localData.cachedWeatherData, city);
  } else {
    try {
      const coords = CITY_COORDS[city] || CITY_COORDS['Istanbul'];
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&hourly=relativehumidity_2m&windspeed_unit=kmh&timezone=auto`;
      const resp = await fetch(url);
      const json = await resp.json();

      if (!json || !json.current_weather) throw new Error('API verisi eksik');

      const cw      = json.current_weather;
      const code    = cw.weathercode;
      const temp    = Math.round(cw.temperature);
      const wind    = Math.round(cw.windspeed);
      
      const tzOffset = new Date().getTimezoneOffset() * 60000;
      const currentHourStr = (new Date(Date.now() - tzOffset)).toISOString().slice(0, 13);
      
      let hum = '--';
      if (json.hourly && Array.isArray(json.hourly.time) && Array.isArray(json.hourly.relativehumidity_2m)) {
        const humIdx = json.hourly.time.findIndex(t => t && t.startsWith(currentHourStr));
        if (humIdx >= 0) hum = json.hourly.relativehumidity_2m[humIdx];
      }

      const weatherData = { code, temp, wind, hum };

      chrome.storage.local.set({
        cachedWeatherCity: city,
        cachedWeatherTime: Date.now(),
        cachedWeatherData: weatherData
      });

      applyWeatherData(weatherData, city);
    } catch (e) {
      console.warn("Weather fetch failed, applying offline fallback system...", e);
      if (localData && localData.cachedWeatherData) {
        applyWeatherData(localData.cachedWeatherData, city);
      } else {
        applyWeatherData(DEFAULT_WEATHER, city);
      }
    }
  }
}

function loadWeatherCached(city) {
  initWeather(city, null);
}

function applyWeatherData(data, city) {
  if (domWeatherIcon) domWeatherIcon.innerHTML = getWeatherIconSVG(data.code);
  if (domWeatherTemp) domWeatherTemp.textContent  = `${data.temp}°`;
  if (domWeatherDesc) domWeatherDesc.textContent  = WEATHER_DESC[data.code] || 'Bilinmiyor';
  if (domWeatherWind) domWeatherWind.textContent  = `Rüzgar: ${data.wind} km/s`;
  if (domWeatherHumidity) domWeatherHumidity.textContent = `Nem: %${data.hum}`;
  if (domWeatherCity) domWeatherCity.textContent  = city.toLowerCase();
}

// =============================================
// 5. GÜNÜN SÖZÜ
// =============================================
const QUOTES = [
  { text: "Disiplin, yeteneğin önüne geçer.", author: "Bushido Yasası #17" },
  { text: "Benim görüşümün senin için hiçbir önemi yok.", author: "Jahrein" },
  { text: "Selam cemaat-i Twitch, nasılsınız bakalım?", author: "Jahrein" },
  { text: "Ne izliyoruz biz ya? IQ seviyem geriledi yemin ediyorum.", author: "Jahrein" },
  { text: "Gerçeklerin bir gün ortaya çıkmak gibi kötü bir huyu vardır.", author: "Jahrein" },
  { text: "Ben bu yola kelle koltukta girdik diyorum, sen ne diyorsun?", author: "Jahrein" },
  { text: "Boş yapma, git çayını koy yayını izle.", author: "Jahrein" },
  { text: "Yayıncı dediğin izleyicisine saygı duymalıdır... Ama ben duymuyorum!", author: "Jahrein" },
  { text: "Burası benim krallığım, kuralları da ben koyarım.", author: "Jahrein" },
  { text: "Kek günün kutlu olsun kardeşim.", author: "Jahrein" },
  { text: "Reklamları izleyin oğlum, yayıncıya destek olun.", author: "Jahrein" },
  { text: "Bir dakika abi, orada bir duralım.", author: "Jahrein" },
  { text: "Bu işler öyle kolay değil, arkasında büyük bir emek var.", author: "Jahrein" },
  { text: "RedditCheck saati geldi, hazır mısınız?", author: "Jahrein" },
  { text: "Ben sana ne diyeyim ki artık, laf anlatmaktan yoruldum.", author: "Jahrein" },
  { text: "Dayı ne anlatıyorsun sen ya?", author: "Jahrein" }
];

let currentQuoteIdx = 0;

function showQuote(idx) {
  const q = QUOTES[idx];
  if (!domDailyQuote || !domDailyQuoteAuthor) return;
  domDailyQuote.style.opacity   = '0';
  domDailyQuoteAuthor.style.opacity = '0';
  setTimeout(() => {
    domDailyQuote.textContent   = q.text;
    domDailyQuoteAuthor.textContent = `— ${q.author}`;
    domDailyQuote.style.transition   = 'opacity 0.5s';
    domDailyQuoteAuthor.style.transition = 'opacity 0.5s';
    domDailyQuote.style.opacity   = '1';
    domDailyQuoteAuthor.style.opacity = '1';
  }, 300);
}

function initDailyQuote() {
  const todayStr = new Date().toISOString().slice(0, 10);
  chrome.storage.local.get(['cachedQuoteDate', 'cachedQuoteIdx'], (data) => {
    if (data.cachedQuoteDate === todayStr && data.cachedQuoteIdx !== undefined) {
      currentQuoteIdx = data.cachedQuoteIdx;
    } else {
      currentQuoteIdx = Math.floor(Math.random() * QUOTES.length);
      chrome.storage.local.set({ cachedQuoteDate: todayStr, cachedQuoteIdx: currentQuoteIdx });
    }
    showQuote(currentQuoteIdx);
  });
}

initDailyQuote();

const newQuoteBtn = document.getElementById('new-quote-btn');
if (newQuoteBtn) {
  newQuoteBtn.addEventListener('click', () => {
    currentQuoteIdx = (currentQuoteIdx + 1) % QUOTES.length;
    chrome.storage.local.set({ cachedQuoteIdx: currentQuoteIdx });
    showQuote(currentQuoteIdx);
  });
}

// =============================================
// 6. KISAYOLLAR (Sürükle-Bırak + Düzenleme + Özel İkon)
// =============================================
function getFavicon(url) {
  try {
    const origin = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${origin}&sz=64`;
  } catch { return null; }
}

function getSvgIconMarkup(name) {
  const SVGS = {
    controller: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01M18 11h.01M15 13h.01"/><path d="M21 16.5a4 4 0 0 1-4 4h-1.5a1.5 1.5 0 0 1-1.5-1.5 1.5 1.5 0 0 0-1.5-1.5h-1a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 1-1.5 1.5H6a4 4 0 0 1-4-4V7.5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4z"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    twitch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9H9V6h2v5zm4 0h-2V6h2v5z"/></svg>`,
    discord: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M7.5 16.5c1.5 1.25 4.5 1.25 6 0M3 13.5a9.5 9.5 0 0 1 18 0M10.5 7.5c.5-1.5 2.5-1.5 3 0"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34M12 2a7 7 0 0 0-7 7c0 2.21 1.09 4.16 2.76 5.34h8.48A6.98 6.98 0 0 0 19 9a7 7 0 0 0-7-7z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    sword: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><polyline points="14.5 17.5 3 6 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;color:var(--accent)"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/><rect x="5" y="16" width="14" height="4" rx="1"/></svg>`
  };
  return SVGS[name] || '';
}

function renderShortcuts() {
  const grid = document.getElementById('shortcuts-grid');
  if (!grid) return;
  grid.innerHTML = '';

  shortcuts.forEach((sc, i) => {
    const a = document.createElement('a');
    a.className      = 'shortcut-item';
    a.href           = sanitizeUrl(sc.url);
    a.draggable      = true;
    a.dataset.index  = i;

    // İkon
    const iconDiv = document.createElement('div');
    iconDiv.className = 'shortcut-icon';
    if (sc.customIcon) {
      if (sc.customIcon.startsWith('images/') || sc.customIcon.startsWith('http')) {
        const img = document.createElement('img');
        img.src   = sc.customIcon;
        img.alt   = sc.name[0];
        iconDiv.appendChild(img);
      } else {
        iconDiv.innerHTML = getSvgIconMarkup(sc.customIcon);
      }
    } else {
      const img = document.createElement('img');
      img.src   = getFavicon(sc.url);
      img.alt   = sc.name[0];
      img.onerror = () => { iconDiv.textContent = sc.name[0].toUpperCase(); };
      iconDiv.appendChild(img);
    }

    // Etiket
    const label = document.createElement('span');
    label.className   = 'shortcut-label';
    label.textContent = sc.name;

    // Sil butonu
    const delBtn = document.createElement('button');
    delBtn.className = 'shortcut-delete';
    delBtn.innerHTML = '✖';
    delBtn.title     = 'Sil';
    delBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      shortcuts.splice(i, 1);
      chrome.storage.sync.set({ shortcuts });
      chrome.storage.local.set({ shortcuts });
      renderShortcuts();
    });

    // Düzenle butonu
    const editBtn = document.createElement('button');
    editBtn.className = 'shortcut-edit';
    editBtn.innerHTML = '✎';
    editBtn.title     = 'Düzenle';
    editBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openEditModal(i);
    });

    a.appendChild(iconDiv);
    a.appendChild(label);
    a.appendChild(delBtn);
    a.appendChild(editBtn);

    // Sürükle-Bırak olayları
    a.addEventListener('dragstart', (e) => {
      dragSrcIdx = i;
      setTimeout(() => a.classList.add('dragging'), 0);
      e.dataTransfer.effectAllowed = 'move';
    });
    a.addEventListener('dragend', () => {
      a.classList.remove('dragging');
      grid.querySelectorAll('.shortcut-item').forEach(el => el.classList.remove('drag-over'));
    });
    a.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      grid.querySelectorAll('.shortcut-item').forEach(el => el.classList.remove('drag-over'));
      if (i !== dragSrcIdx) a.classList.add('drag-over');
    });
    a.addEventListener('drop', (e) => {
      e.preventDefault();
      if (dragSrcIdx === null || dragSrcIdx === i) return;
      const moved = shortcuts.splice(dragSrcIdx, 1)[0];
      shortcuts.splice(i, 0, moved);
      chrome.storage.sync.set({ shortcuts });
      chrome.storage.local.set({ shortcuts });
      renderShortcuts();
      dragSrcIdx = null;
    });

    grid.appendChild(a);
  });
}

function openAddModal() {
  document.getElementById('sc-modal-title').textContent = 'Kısayol Ekle';
  document.getElementById('sc-edit-index').value = '-1';
  document.getElementById('sc-name').value = '';
  document.getElementById('sc-url').value  = '';
  selectedIcon = '';
  updateIconSelection('');
  document.getElementById('shortcut-modal').classList.remove('hidden');
  document.getElementById('sc-name').focus();
}

function openEditModal(idx) {
  const sc = shortcuts[idx];
  document.getElementById('sc-modal-title').textContent = 'Kısayol Düzenle';
  document.getElementById('sc-edit-index').value = idx;
  document.getElementById('sc-name').value = sc.name;
  document.getElementById('sc-url').value  = sc.url;
  selectedIcon = sc.customIcon || '';
  updateIconSelection(selectedIcon);
  document.getElementById('shortcut-modal').classList.remove('hidden');
  document.getElementById('sc-name').focus();
}

function updateIconSelection(iconPath) {
  document.querySelectorAll('.ott-icon-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.icon === iconPath);
  });
}

document.querySelectorAll('.ott-icon-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectedIcon = btn.dataset.icon;
    updateIconSelection(selectedIcon);
  });
});

document.getElementById('sc-save').addEventListener('click', () => {
  const name = document.getElementById('sc-name').value.trim();
  let   url  = document.getElementById('sc-url').value.trim();
  const idx  = parseInt(document.getElementById('sc-edit-index').value, 10);
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  // Sanitize the URL before saving to eliminate XSS surfaces
  const sanitizedUrl = sanitizeUrl(url);
  const sc = { name, url: sanitizedUrl, customIcon: selectedIcon || undefined };

  if (idx >= 0) {
    shortcuts[idx] = sc;
  } else {
    shortcuts.push(sc);
  }

  chrome.storage.sync.set({ shortcuts });
  chrome.storage.local.set({ shortcuts });
  renderShortcuts();
  document.getElementById('shortcut-modal').classList.add('hidden');
});

document.getElementById('sc-cancel').addEventListener('click', () => {
  document.getElementById('shortcut-modal').classList.add('hidden');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.getElementById('shortcut-modal').classList.add('hidden');
});

const addShortcutBtn = document.getElementById('add-shortcut-btn');
if (addShortcutBtn) {
  addShortcutBtn.addEventListener('click', openAddModal);
}

// Sol alt köşedeki ayarlar butonunun çalıştırılması
const settingsBtn = document.getElementById('settings-btn');
if (settingsBtn) {
  settingsBtn.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open('popup.html', '_blank');
    }
  });
}

// =============================================
// UYGULAMAYI BAŞLAT
// =============================================
document.addEventListener('DOMContentLoaded', initializeApp);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  initializeApp();
}