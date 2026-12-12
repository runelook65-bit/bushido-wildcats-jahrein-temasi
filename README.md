# Bushido Wildcats — Jahrein Teması

<p>
  <img src="https://img.shields.io/badge/Chrome%20%2F%20Brave-Manifest%20V3-dc2626" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Dashboard-v1.1.0-111827" alt="Dashboard v1.1.0">
  <img src="https://img.shields.io/badge/Tema-v1.4.0-b91c1c" alt="Tema v1.4.0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisans-MIT-blue" alt="MIT License"></a>
</p>

Jahrein ve Bushido Wildcats espor takımından ilham alınmış **Chrome / Brave** tarayıcı teması ve özel yeni sekme dashboard'u.

## Sürüm

| Paket | Sürüm | Klasör |
|-------|-------|--------|
| Dashboard eklentisi | **1.1.0** | Proje kökü |
| Tarayıcı teması (renkler) | **1.4.0** | `Tema_Renkleri/` |

Yayın ZIP dosyaları: `dist/` klasörü (`node scripts/package-release.js` ile üretilir).

## İki ayrı eklenti

| Paket | Ne yapar? |
|-------|-----------|
| **Tema_Renkleri/** | Sekme çubuğu, adres çubuğu, çerçeve (`frame.png`), NTP arka planı |
| **Kök manifest** | Yeni sekme dashboard: saat, sosyal linkler, İçerik Takibi, hava, söz |

Her ikisini de ayrı yüklemeniz gerekir.

## Hızlı kurulum

1. `chrome://extensions` → **Geliştirici modu** açık
2. **Paketlenmemiş öğe yükle** → `Tema_Renkleri/` klasörünü seç
3. Tekrar **Paketlenmemiş öğe yükle** → proje **kök** klasörünü seç

Detaylı adımlar: `KURULUM.txt` ve `Tema_Renkleri/KURULUM.txt`

## Özellikler (dashboard v1.1.0)

- Dijital / analog saat
- Sosyal medya linkleri (Kick, YouTube, Instagram, X, Reddit)
- **İçerik Takibi** — YouTube, Kick, X son paylaşımlar
- **Lord'un Fermanı** — günün Jahrein sözü
- 10 Türk şehri hava durumu (Open-Meteo)
- Sürükle-bırak kısayollar
- 4 arka plan teması
- Ayar içe/dışa aktarma

## Tema geliştirme

```bash
node scripts/sync-theme.js
```

Renk paleti: `theme-palette.js` → `Tema_Renkleri/manifest.json`

## Yayınlama

Chrome Web Store ve manuel dağıtım için: **`YAYINLAMA.md`**

Store listeleme metinleri: **`store/LISTING.md`**

## İzinler (dashboard)

- `storage` — ayarlar
- `tabs` — ayar kaydında sekmeleri yenileme
- `host_permissions` — Open-Meteo, Google favicon, YouTube RSS, Kick API, FxTwitter

Tema paketi ek izin gerektirmez (yalnızca görseller + renkler).

## Geliştirme

Düz HTML, CSS, vanilla JavaScript. Build aracı yok.

| Komut | Açıklama |
|-------|----------|
| `node scripts/sync-theme.js` | Tema paketini senkronize et |
| `node scripts/package-release.js` | Doğrula + `dist/` ZIP oluştur |

## GitHub

```powershell
gh auth login
gh repo create bushido-wildcats-jahrein-temasi --public --source=. --remote=origin --push
```

Ayrıntılar: **`GITHUB.md`**
