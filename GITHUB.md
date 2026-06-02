# GitHub'a Yükleme

Proje yerelde commit edildi (`main` branch).

## 1. GitHub'a giriş (bir kez)

Terminalde:

```powershell
gh auth login
```

- **GitHub.com** seç
- **HTTPS** seç
- **Login with a web browser** seç
- Kodu tarayıcıda onayla

## 2. Repo oluştur ve push et

Proje klasöründe:

```powershell
cd "C:\Users\sezer\OneDrive\Masaüstü\bs\İttihat ve terakki"
gh repo create bushido-wildcats-jahrein-temasi --public --source=. --remote=origin --description "Bushido Wildcats — Jahrein Chrome MV3 yeni sekme teması ve dashboard" --push
```

Alternatif isim istersen `bushido-wildcats-jahrein-temasi` yerine kendi adını yaz.

## 3. Manuel yöntem (gh kullanmadan)

1. https://github.com/new → yeni public repo (README ekleme)
2. Sonra:

```powershell
git remote add origin https://github.com/KULLANICI_ADIN/bushido-wildcats-jahrein-temasi.git
git push -u origin main
```

## Notlar

- `dist/` ve `Cached Theme.pak` repoya **dahil değil** (`.gitignore`)
- Yayın ZIP'leri: `node scripts/package-release.js`
- GitHub Releases'e ZIP eklemek için: Releases → Draft → `dist/*.zip` yükle
