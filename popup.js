// =============================================
// ÖZEL MERKEZ POPUP — v1.0.0 (Web Store Ready)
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

const KEYS = [
  'searchEngine', 'bgOpacity', 'bgBlur', 'bgIndex',
  'colorFrame', 'colorToolbar', 'colorTabText', 'colorTabBgText', 'colorBookmark', 'colorNtpBg',
  'accentColor', 'accentColor2', 'prayerCity', 'clockMode'
];

const DEFAULTS = {
  searchEngine:   'google',
  bgOpacity:      100,
  bgBlur:         0,
  bgIndex:        0,
  colorFrame:     BW_PALETTE.bgFrame,
  colorToolbar:   BW_PALETTE.bgToolbar,
  colorTabText:   BW_PALETTE.goldBright,
  colorTabBgText: BW_PALETTE.goldMuted,
  colorBookmark:  BW_PALETTE.gold,
  colorNtpBg:     BW_PALETTE.bgDeep,
  accentColor:    BW_PALETTE.gold,
  accentColor2:   BW_PALETTE.crimson,
  prayerCity:     'Istanbul',
  clockMode:      'digital'
};

// =============================================
// 1. SEKMELİ NAVİGASYON
// =============================================
const tabBtns    = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + target).classList.add('active');
    chrome.storage.local.set({ activeTab: target });
  });
});

// Son aktif sekmeyi hatırla
chrome.storage.local.get(['activeTab'], (d) => {
  if (d.activeTab) {
    const btn = document.querySelector(`.tab-btn[data-tab="${d.activeTab}"]`);
    if (btn) btn.click();
  }
});

// =============================================
// 2. AYARLARI YÜKLE
// =============================================
chrome.storage.sync.get(KEYS, (data) => {
  KEYS.forEach(key => {
    const el = document.getElementById(key);
    if (!el) return;
    const val = data[key] !== undefined ? data[key] : DEFAULTS[key];
    el.value = val;
  });

  // clockMode radio
  const mode = data.clockMode || DEFAULTS.clockMode;
  const radioEl = document.querySelector(`input[name="clockMode"][value="${mode}"]`);
  if (radioEl) radioEl.checked = true;

  // Range etiketleri
  updateRangeLabels();
  updateBgThemeSelection(data.bgIndex !== undefined ? data.bgIndex : DEFAULTS.bgIndex);
});

function updateRangeLabels() {
  const opEl = document.getElementById('bgOpacity');
  const blEl = document.getElementById('bgBlur');
  if (opEl) document.getElementById('bgOpacityVal').textContent = opEl.value + '%';
  if (blEl) document.getElementById('bgBlurVal').textContent    = blEl.value + 'px';
}

document.getElementById('bgOpacity').addEventListener('input', updateRangeLabels);
document.getElementById('bgBlur').addEventListener('input', updateRangeLabels);

function updateBgThemeSelection(index) {
  const idx = Number(index) || 0;
  const hidden = document.getElementById('bgIndex');
  if (hidden) hidden.value = String(idx);
  document.querySelectorAll('.bg-theme-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.bgIndex) === idx);
  });
}

document.querySelectorAll('.bg-theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    updateBgThemeSelection(btn.dataset.bgIndex);
  });
});

// =============================================
// 3. KAYDET
// =============================================
function clearLocalCache(callback) {
  chrome.storage.local.remove([
    'cachedWeatherCity',
    'cachedWeatherTime',
    'cachedWeatherData'
  ], callback || (() => {}));
}

function collectAndSave(callback) {
  const settings = {};
  KEYS.forEach(key => {
    const el = document.getElementById(key);
    if (!el) return;
    settings[key] = el.type === 'range' || el.type === 'hidden' ? Number(el.value) : el.value;
  });
  const selectedMode = document.querySelector('input[name="clockMode"]:checked');
  if (selectedMode) settings.clockMode = selectedMode.value;

  clearLocalCache(() => {
    chrome.storage.sync.set(settings, () => {
      chrome.storage.local.set(settings, () => {
        chrome.tabs.query({ url: chrome.runtime.getURL('newtab.html') }, (tabs) => {
          tabs.forEach(tab => chrome.tabs.reload(tab.id));
        });
        showToast('✓ Kaydedildi!');
        if (callback) callback();
      });
    });
  });
}

document.getElementById('save-btn-gorunum').addEventListener('click', () => collectAndSave());
document.getElementById('save-btn-araclar').addEventListener('click', () => collectAndSave());

function showToast(msg) {
  const toast = document.getElementById('saved-toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2000);
}

// =============================================
// 4. TEMA İÇE / DIŞA AKTARMA
// =============================================

// Dışa Aktar
document.getElementById('export-btn').addEventListener('click', () => {
  chrome.storage.sync.get(null, (allData) => {
    const json = JSON.stringify(allData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `bushido-wildcats-tema-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📦 Tema dışa aktarıldı!');
  });
});

// İçe Aktar
document.getElementById('import-file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const imported = JSON.parse(evt.target.result);
      clearLocalCache(() => {
        chrome.storage.sync.set(imported, () => {
          chrome.storage.local.set(imported, () => {
            // Formu güncelle
            KEYS.forEach(key => {
              const el = document.getElementById(key);
              if (!el || imported[key] === undefined) return;
              el.value = imported[key];
            });
            if (imported.clockMode) {
              const r = document.querySelector(`input[name="clockMode"][value="${imported.clockMode}"]`);
              if (r) r.checked = true;
            }
            updateRangeLabels();
            if (imported.bgIndex !== undefined) updateBgThemeSelection(imported.bgIndex);
            showToast('✓ Tema yüklendi!');
            // Yeni sekmeleri yenile
            chrome.tabs.query({ url: chrome.runtime.getURL('newtab.html') }, (tabs) => {
              tabs.forEach(tab => chrome.tabs.reload(tab.id));
            });
          });
        });
      });
    } catch {
      showToast('⚠ Dosya okunamadı');
    }
    e.target.value = '';
  };
  reader.readAsText(file);
});

// =============================================
// 5. KISAYOLLAR (POPUP İÇİNDEN YÖNETİM)
// =============================================
let popupShortcuts = [];

function getFaviconUrl(url) {
  try { return `https://www.google.com/s2/favicons?domain=${new URL(url).origin}&sz=32`; }
  catch { return ''; }
}

function renderPopupShortcuts() {
  const list = document.getElementById('popup-shortcuts-list');
  list.innerHTML = '';
  if (!popupShortcuts.length) {
    list.innerHTML = `<p style="font-size:11px;color:var(--text-dim);text-align:center;padding:12px 0;">Henüz kısayol yok</p>`;
    return;
  }
  popupShortcuts.forEach((sc, i) => {
    const row = document.createElement('div');
    row.className = 'popup-sc-item';

    const icon = document.createElement('img');
    icon.className = 'popup-sc-favicon';
    icon.src = sc.customIcon || getFaviconUrl(sc.url);
    icon.alt = sc.name[0];
    icon.onerror = () => { icon.style.display = 'none'; };

    const name = document.createElement('span');
    name.className   = 'popup-sc-name';
    name.textContent = sc.name;

    const url = document.createElement('span');
    url.className   = 'popup-sc-url';
    try { url.textContent = new URL(sc.url).hostname; } catch { url.textContent = sc.url; }

    const del = document.createElement('button');
    del.className   = 'popup-sc-del';
    del.textContent = '✕';
    del.title       = 'Sil';
    del.addEventListener('click', () => {
      popupShortcuts.splice(i, 1);
      chrome.storage.sync.set({ shortcuts: popupShortcuts });
      chrome.storage.local.set({ shortcuts: popupShortcuts });
      renderPopupShortcuts();
    });

    row.appendChild(icon);
    row.appendChild(name);
    row.appendChild(url);
    row.appendChild(del);
    list.appendChild(row);
  });
}

// Kısayol ekle
document.getElementById('popup-sc-add').addEventListener('click', () => {
  const nameEl = document.getElementById('popup-sc-name');
  const urlEl  = document.getElementById('popup-sc-url');
  const name   = nameEl.value.trim();
  let   url    = urlEl.value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  
  const sanitizedUrl = sanitizeUrl(url);
  popupShortcuts.push({ name, url: sanitizedUrl });
  chrome.storage.sync.set({ shortcuts: popupShortcuts });
  chrome.storage.local.set({ shortcuts: popupShortcuts });
  renderPopupShortcuts();
  nameEl.value = '';
  urlEl.value  = '';
});

// Kısayol girişinde Enter desteği
document.getElementById('popup-sc-url').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('popup-sc-add').click();
});

// Storage'dan yükle
chrome.storage.sync.get(['shortcuts'], (d) => {
  popupShortcuts = d.shortcuts || [];
  renderPopupShortcuts();
});

// =============================================
// 6. DİNAMİK TEMA MANİFEST DERLEYİCİSİ
// =============================================
const manifestBtn = document.getElementById('theme-manifest-btn');
if (manifestBtn) {
  manifestBtn.addEventListener('click', () => {
    const colorFrame = document.getElementById('colorFrame')?.value || DEFAULTS.colorFrame;
    const colorToolbar = document.getElementById('colorToolbar')?.value || DEFAULTS.colorToolbar;
    const colorTabText = document.getElementById('colorTabText')?.value || DEFAULTS.colorTabText;
    const colorTabBgText = document.getElementById('colorTabBgText')?.value || DEFAULTS.colorTabBgText;
    const colorBookmark = document.getElementById('colorBookmark')?.value || DEFAULTS.colorBookmark;
    const colorNtpBg = document.getElementById('colorNtpBg')?.value || DEFAULTS.colorNtpBg;

    const themeManifest = buildChromeThemeManifest({
      frame:     colorFrame,
      toolbar:   colorToolbar,
      tabText:   colorTabText,
      tabBgText: colorTabBgText,
      bookmark:  colorBookmark,
      ntpBg:     colorNtpBg
    });

    const json = JSON.stringify(themeManifest, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'manifest.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥 manifest.json indirildi! Tema_Renkleri klasörüne kopyalayıp temayı yenileyin.');
  });
}

document.getElementById('open-extensions-btn')?.addEventListener('click', () => {
  chrome.tabs.create({ url: 'chrome://extensions' });
});

