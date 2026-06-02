# Yayınlama Rehberi

Bushido Wildcats — Jahrein Teması · sürüm **1.1.0** (dashboard) + **1.4.0** (tema)

## 1. Yayın paketlerini oluştur

Proje kökünde:

```bash
node scripts/sync-theme.js
node scripts/package-release.js
```

Çıktı (`dist/` klasörü):

| Dosya | İçerik |
|-------|--------|
| `bushido-wildcats-dashboard-v1.1.0.zip` | Chrome Web Store — **Extension** |
| `bushido-wildcats-tema-v1.4.0.zip` | Chrome Web Store — **Theme** |
| `CHECKSUMS.txt` | SHA-256 özetleri |

ZIP içinde geliştirici dosyaları (`scripts/`, `theme-palette.js`, eski `Chrome'da v1.3.1/` vb.) **yoktur**.

## 2. Chrome Web Store — iki ayrı liste

Google, **tema** ve **uzantıyı** ayrı yüklemenizi ister.

### A) Dashboard (Extension)

1. [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. **Yeni öğe** → **Extension**
3. `dist/bushido-wildcats-dashboard-v1.1.0.zip` yükle
4. Kategori: **Productivity** veya **Fun**
5. Gizlilik politikası: eklenti içi `privacy.html` URL'si (yayın sonrası `chrome-extension://[ID]/privacy.html`) veya barındırdığınız bir HTTPS sayfası
6. Store metinleri için `store/LISTING.md` kullanın
7. İzin gerekçeleri için `store/PERMISSIONS.md` kullanın

### B) Tema (Theme)

1. **Yeni öğe** → **Theme**
2. `dist/bushido-wildcats-tema-v1.4.0.zip` yükle
3. Tema önizlemesi için ekran görüntüsü (sekme çubuğu + NTP) ekleyin
4. Ek izin yok — yalnızca renk ve görseller

## 3. Yayın öncesi kontrol listesi

- [ ] `node scripts/package-release.js` hatasız bitti
- [ ] Her iki ZIP ayrı ayrı "Paketlenmemiş öğe yükle" ile test edildi
- [ ] Yeni sekme dashboard açılıyor (saat, sosyal, İçerik Takibi, hava)
- [ ] Tema: sekme çubuğu altın/siyah palet
- [ ] `chrome://settings/appearance` profil rengi sıfırlandı (tema testi)
- [ ] Gizlilik politikası güncel (2 Haziran 2026)
- [ ] Store ekran görüntüleri hazır (1280×800 veya 640×400 önerilir)
- [ ] Tanıtım görseli 440×280 (store tile)

## 4. Ekran görüntüsü önerileri

`store/screenshots/` klasörüne koyun (manuel):

1. Tam yeni sekme (Jahrein arka plan + widget'lar)
2. Sağ panel yakın plan (Lord'un Fermanı, İçerik Takibi)
3. Popup ayarlar ekranı
4. Tema — sekme çubuğu ve adres çubuğu renkleri

## 5. Manuel dağıtım (Store dışı)

ZIP dosyalarını paylaşın. Alıcı ZIP'i açar ve klasörü geliştirici modunda yükler.

**Not:** Resmi dağıtım yolu Chrome Web Store'dur.

## 6. Sürüm artırma

1. `release.config.json` → sürüm numaralarını güncelle
2. `manifest.json` (kök) → `version`
3. `theme-palette.js` → `version`
4. `popup.html`, `about.html` metinleri
5. `node scripts/sync-theme.js && node scripts/package-release.js`

## 7. Repoda tutulmaması gerekenler

- `Tema_Renkleri/Cached Theme.pak`
- `Chrome'da v1.3.1/` (eski test kopyası)
- `dist/` (build çıktısı)

Bunlar `.gitignore` içindedir.
