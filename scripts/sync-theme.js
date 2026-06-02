#!/usr/bin/env node
/**
 * Tema_Renkleri paketini günceller:
 * - Görselleri images/ klasörüne kopyalar
 * - theme-palette.js → Tema_Renkleri/manifest.json üretir
 * - Manifest'teki görselleri doğrular
 * - Cached Theme.pak önbelleğini temizler
 *
 * Kullanım: node scripts/sync-theme.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const temaDir = path.join(root, 'Tema_Renkleri');
const temaImages = path.join(temaDir, 'images');
const srcImages = path.join(root, 'images');

const THEME_ASSETS = [
  'frame.png',
  'background.png',
  'logo.png',
  'icon-16.png',
  'icon-48.png',
  'icon-128.png'
];

const { execFileSync } = require('child_process');

const renderScript = path.join(__dirname, 'render-frame.py');
try {
  execFileSync('python', [renderScript], { stdio: 'inherit' });
} catch {
  console.warn('Uyarı: render-frame.py çalıştırılamadı, mevcut frame.png kullanılacak.');
}

const cachedPak = path.join(temaDir, 'Cached Theme.pak');
if (fs.existsSync(cachedPak)) {
  fs.unlinkSync(cachedPak);
  console.log('Silindi: Cached Theme.pak (eski önbellek)');
}

if (!fs.existsSync(temaImages)) {
  fs.mkdirSync(temaImages, { recursive: true });
}

const missing = [];
for (const file of THEME_ASSETS) {
  const src = path.join(srcImages, file);
  if (!fs.existsSync(src)) {
    missing.push(`images/${file} (kaynak: ${src})`);
    continue;
  }
  fs.copyFileSync(src, path.join(temaImages, file));
  console.log(`Kopyalandı: ${file}`);
}

if (missing.length) {
  console.error('Hata: Eksik tema görselleri:\n  ' + missing.join('\n  '));
  process.exit(1);
}

const paletteCode = fs.readFileSync(path.join(root, 'theme-palette.js'), 'utf8');
eval(paletteCode);

const manifest = getDefaultChromeThemeManifest();
const manifestPath = path.join(temaDir, 'manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('Tema_Renkleri/manifest.json güncellendi (MV3).');

const themeImages = manifest.theme?.images || {};
const manifestMissing = [];
for (const relPath of Object.values(themeImages)) {
  const fullPath = path.join(temaDir, relPath.replace(/\//g, path.sep));
  if (!fs.existsSync(fullPath)) {
    manifestMissing.push(relPath);
  }
}

if (manifestMissing.length) {
  console.error('Hata: Manifest\'te referans var ama dosya yok:\n  ' + manifestMissing.join('\n  '));
  process.exit(1);
}

console.log('Tüm tema görselleri doğrulandı.');
