#!/usr/bin/env node
/**
 * Yayın paketlerini doğrular ve dist/ altına ZIP oluşturur.
 *
 * Kullanım:
 *   node scripts/sync-theme.js
 *   node scripts/package-release.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const STAGING = path.join(DIST, '_staging');

const releaseConfig = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'release.config.json'), 'utf8')
);

const DASHBOARD_VERSION = releaseConfig.dashboardVersion;
const THEME_VERSION = releaseConfig.themeVersion;

const DASHBOARD_FILES = [
  'manifest.json',
  'newtab.html',
  'newtab.js',
  'newtab.css',
  'popup.html',
  'popup.js',
  'popup.css',
  'assets.js',
  'about.html',
  'privacy.html',
  'KURULUM.txt',
];

const DASHBOARD_DIRS = ['images'];

const THEME_FILES = ['manifest.json', 'KURULUM.txt'];
const THEME_DIRS = ['images'];

function rmrf(target) {
  if (!fs.existsSync(target)) return;
  fs.rmSync(target, { recursive: true, force: true });
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function copyDir(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Eksik klasör: ${srcDir}`);
  }
  ensureDir(destDir);
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function validateManifest(manifestPath, expectedVersion) {
  const manifest = readJson(manifestPath);
  if (manifest.manifest_version !== 3) {
    throw new Error(`${manifestPath}: manifest_version 3 olmalı`);
  }
  if (manifest.version !== expectedVersion) {
    throw new Error(
      `${manifestPath}: sürüm ${expectedVersion} olmalı (şu an ${manifest.version}). release.config.json ile eşleştirin.`
    );
  }

  const icons = manifest.icons || {};
  for (const rel of Object.values(icons)) {
    const iconPath = path.join(path.dirname(manifestPath), rel);
    if (!fs.existsSync(iconPath)) {
      throw new Error(`${manifestPath}: eksik ikon ${rel}`);
    }
  }

  if (manifest.theme?.images) {
    for (const rel of Object.values(manifest.theme.images)) {
      const imagePath = path.join(path.dirname(manifestPath), rel);
      if (!fs.existsSync(imagePath)) {
        throw new Error(`${manifestPath}: eksik tema görseli ${rel}`);
      }
    }
  }

  return manifest;
}

function assertNoCachedPak(dir) {
  const pak = path.join(dir, 'Cached Theme.pak');
  if (fs.existsSync(pak)) {
    throw new Error(`${pak} bulundu — önce node scripts/sync-theme.js çalıştırın`);
  }
}

function stageDashboard() {
  const out = path.join(STAGING, 'dashboard');
  rmrf(out);
  ensureDir(out);

  for (const file of DASHBOARD_FILES) {
    const src = path.join(ROOT, file);
    if (!fs.existsSync(src)) {
      throw new Error(`Dashboard dosyası eksik: ${file}`);
    }
    copyFile(src, path.join(out, file));
  }

  for (const dir of DASHBOARD_DIRS) {
    copyDir(path.join(ROOT, dir), path.join(out, dir));
  }

  validateManifest(path.join(out, 'manifest.json'), DASHBOARD_VERSION);
  console.log(`✓ Dashboard paketi doğrulandı (v${DASHBOARD_VERSION})`);
  return out;
}

function stageTheme() {
  const temaRoot = path.join(ROOT, 'Tema_Renkleri');
  const out = path.join(STAGING, 'tema');
  rmrf(out);
  ensureDir(out);

  assertNoCachedPak(temaRoot);

  for (const file of THEME_FILES) {
    const src = path.join(temaRoot, file);
    if (!fs.existsSync(src)) {
      throw new Error(`Tema dosyası eksik: Tema_Renkleri/${file}`);
    }
    copyFile(src, path.join(out, file));
  }

  for (const dir of THEME_DIRS) {
    copyDir(path.join(temaRoot, dir), path.join(out, dir));
  }

  validateManifest(path.join(out, 'manifest.json'), THEME_VERSION);
  console.log(`✓ Tema paketi doğrulandı (v${THEME_VERSION})`);
  return out;
}

function zipFolder(sourceDir, zipPath) {
  rmrf(zipPath);
  ensureDir(path.dirname(zipPath));

  // Windows 10+ tar supports ZIP; PowerShell path encoding sorunlarından kaçınır
  execFileSync(
    'tar',
    ['-a', '-cf', zipPath, '-C', sourceDir, '.'],
    { stdio: 'inherit' }
  );
}

function sha256(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  console.log('Bushido Wildcats — yayın paketi oluşturuluyor...\n');

  ensureDir(DIST);
  rmrf(STAGING);

  const dashboardDir = stageDashboard();
  const themeDir = stageTheme();

  const dashboardZip = path.join(
    DIST,
    `bushido-wildcats-dashboard-v${DASHBOARD_VERSION}.zip`
  );
  const themeZip = path.join(
    DIST,
    `bushido-wildcats-tema-v${THEME_VERSION}.zip`
  );

  zipFolder(dashboardDir, dashboardZip);
  zipFolder(themeDir, themeZip);

  const checksumLines = [
    `# Bushido Wildcats — SHA-256 (${releaseConfig.releaseDate})`,
    `${path.basename(dashboardZip)}  ${sha256(dashboardZip)}  (${formatBytes(fs.statSync(dashboardZip).size)})`,
    `${path.basename(themeZip)}  ${sha256(themeZip)}  (${formatBytes(fs.statSync(themeZip).size)})`,
    '',
  ];

  fs.writeFileSync(path.join(DIST, 'CHECKSUMS.txt'), checksumLines.join('\n'));

  rmrf(STAGING);

  console.log('\nYayın paketleri hazır:');
  console.log(`  ${dashboardZip}`);
  console.log(`  ${themeZip}`);
  console.log(`  ${path.join(DIST, 'CHECKSUMS.txt')}`);
  console.log('\nSonraki adım: YAYINLAMA.md');
}

try {
  main();
} catch (err) {
  console.error('\nHATA:', err.message || err);
  process.exit(1);
}
