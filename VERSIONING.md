# Sistem Versioning JC System

## Overview
Sistem ini menggunakan **Nerdbank.GitVersioning** untuk automatic versioning berdasarkan Git commit history dan configuration. Informasi versi ditampilkan di halaman login aplikasi.

## Cara Kerja

### 1. Versioning dengan Nerdbank.GitVersioning
Nerdbank.GitVersioning secara otomatis menghitung versi aplikasi berdasarkan:
- **version.json**: File konfigurasi yang menentukan base version
- **Git Height**: Jumlah commit sejak base version
- **Git Commit ID**: Hash dari commit saat ini
- **Branch**: Branch name mempengaruhi pre-release label

Format version: `{major}.{minor}.{height}+{commit-hash}`
Contoh: `1.0.42+gabc1234`

### 2. Informasi yang Ditampilkan
Di halaman login, akan ditampilkan:
- **Version**: Nomor versi lengkap (contoh: 1.0.42)
- **Commit**: 7 karakter pertama dari commit hash
- **Build Date**: Tanggal dan waktu build
- **Environment**: Development/Staging/Production (hanya di development mode)

## Cara Menggunakan

### Setup Awal

1. **File version.json sudah ada di root repository** dengan konfigurasi:
   ```json
   {
     "version": "1.0",
     "publicReleaseRefSpec": [
       "^refs/heads/main$",
       "^refs/heads/production$",
       "^refs/tags/v\\d+\\.\\d+\\.\\d+$"
     ]
   }
   ```

2. **Build Aplikasi**
   ```bash
   cd JC.Server
   dotnet build
   ```

### Membuat Release Baru

#### Option 1: Update version.json (Recommended)
Untuk increment major atau minor version:

```bash
# Edit version.json, ubah version dari "1.0" ke "1.1"
# Commit perubahan
git add version.json
git commit -m "Bump version to 1.1"
git push origin main
```

#### Option 2: Menggunakan nbgv CLI Tool
```bash
# Install nbgv tool
dotnet tool install -g nbgv

# Set version baru
nbgv set-version 1.1

# Atau increment otomatis
nbgv prepare-release

# Commit dan push
git add version.json
git commit -m "Prepare release 1.1"
git push origin main
```

#### Option 3: Tagging (untuk Stable Release)
```bash
# Tag current commit dengan version number
git tag v1.0.0
git push origin v1.0.0
```

### Versioning Strategy

**Development Builds:**
- Branch: feature/*, develop, atau non-public branch
- Format: `1.0.{height}-{branch}.{shortCommitId}`
- Contoh: `1.0.42-feature-login.gabc1234`

**Public Release (main/production branch):**
- Branch: main, production
- Format: `1.0.{height}`
- Contoh: `1.0.42`

**Tagged Release:**
- Tag: v1.0.0, v1.1.0, v2.0.0
- Format: `{tag-version}`
- Contoh: `1.0.0`

### Semantic Versioning

File `version.json` menggunakan format `{major}.{minor}`:
- **MAJOR** (1.x): Breaking changes - edit manual di version.json
- **MINOR** (x.1): New features - edit manual atau gunakan `nbgv set-version`
- **PATCH** (x.x.{height}): Otomatis dari Git height (jumlah commit)

Contoh workflow:
```bash
# Feature release (minor bump)
nbgv set-version 1.1
git add version.json
git commit -m "Bump to version 1.1 for new features"
git push

# Breaking change (major bump)
nbgv set-version 2.0
git add version.json
git commit -m "Bump to version 2.0 - breaking changes"
git push

# Patch otomatis dari commit count
# Tidak perlu action manual - setiap commit increment patch number
```

## Development

**Current Version Tanpa Build:**
```bash
# Install nbgv tool jika belum
dotnet tool install -g nbgv

# Lihat version info
nbgv get-version

# Lihat simple version saja
nbgv get-version -v SimpleVersion

# Lihat commit ID
nbgv get-version -v GitCommitId
```

**Version Info Details:**
```bash
nbgv get-version
# Output:
# Version:                      1.0.42
# AssemblyVersion:              1.0.0
# AssemblyInformationalVersion: 1.0.42+gabc1234567890
# NuGetPackageVersion:          1.0.42
# GitCommitId:                  abc1234567890abcdef
# GitCommitIdShort:             abc1234
# GitCommitDate:                2024-01-15
```

## API Endpoints

### Get Full Version Info
```
GET /api/version
```

Response:
```json
{
  "version": "1.0.42",
  "commitHash": "abc1234567890abcdef",
  "buildDate": "2024-01-15 10:30:00 UTC",
  "environment": "Production"
}
```

### Get Simple Version
```
GET /api/version/simple
```

Response:
```json
{
  "version": "1.0.42"
}
```

## GitHub Actions Workflow

File: `.github/workflows/build-deploy.yml`

### Trigger Events:
- Push ke branch `main` atau `production`
- Push tag dengan format `v*.*.*`
- Pull request ke `main`

### Build Process:
1. Checkout code dengan full git history
2. Setup .NET dan Node.js
3. Install nbgv tool
4. Get version info dari Nerdbank.GitVersioning
5. Update appsettings.json dengan build date
6. Build frontend (React)
7. Build backend (.NET)
8. Publish application
9. Upload artifacts dengan version number
10. (Opsional) Deploy ke production

### Environment Variables:
```yaml
VERSION:              Full version (1.0.42)
SIMPLE_VERSION:       Simple version (1.0.42)
ASSEMBLY_VERSION:     Assembly version (1.0.0)
GIT_COMMIT_ID:        Full commit hash
GIT_COMMIT_ID_SHORT:  7-char commit hash
BUILD_DATE:           Build timestamp (UTC)
```

## Konfigurasi version.json

File: `version.json` di root repository

```json
{
  "$schema": "https://raw.githubusercontent.com/dotnet/Nerdbank.GitVersioning/main/src/NerdBank.GitVersioning/version.schema.json",
  "version": "1.0",
  "publicReleaseRefSpec": [
    "^refs/heads/main$",
    "^refs/heads/production$",
    "^refs/tags/v\\d+\\.\\d+\\.\\d+$"
  ],
  "cloudBuild": {
    "buildNumber": {
      "enabled": true,
      "includeCommitId": {
        "when": "nonPublicReleaseOnly",
        "where": "buildMetadata"
      }
    }
  },
  "release": {
    "branchName": "release/v{version}",
    "versionIncrement": "minor",
    "firstUnstableTag": "preview"
  }
}
```

### Key Configuration:

- **version**: Base version (major.minor) - edit untuk bump version
- **publicReleaseRefSpec**: Branches/tags yang dianggap "public release" (tanpa pre-release suffix)
- **cloudBuild**: Configuration untuk CI/CD builds
- **release**: Configuration untuk release branches

## Production Deployment

### Manual Deployment
1. Build dan publish aplikasi
   ```bash
   cd JC.Server
   dotnet publish -c Release -o ./publish
   ```
2. Copy folder `JC.Server/publish/` ke server production
3. Restart aplikasi

### Automated Deployment (GitHub Actions)
Uncomment section "Deploy to production" di `build-deploy.yml` dan tambahkan deployment commands sesuai dengan infrastructure Anda.

Contoh deployment methods:
- **Azure**: Azure CLI atau Azure Web App Deploy Action
- **AWS**: AWS CLI atau AWS Elastic Beanstalk
- **VPS**: rsync, scp, atau FTP
- **Docker**: Build dan push Docker image

## Tips

### 1. Version Bump Workflow
```bash
# Check current version
nbgv get-version -v SimpleVersion

# Bump minor version (1.0 -> 1.1)
nbgv set-version 1.1

# Commit version change
git add version.json
git commit -m "Bump version to 1.1"
git push

# Create release tag (optional)
git tag v1.1.0
git push origin v1.1.0
```

### 2. Prepare Release
```bash
# Automatically create release branch and bump version
nbgv prepare-release

# Follow the prompts to:
# - Create release branch
# - Update version.json
# - Commit changes
```

### 3. Install nbgv Tool Locally
```bash
# Global install
dotnet tool install -g nbgv

# Local install (per project)
dotnet tool install nbgv

# Update tool
dotnet tool update -g nbgv
```

### 4. CI/CD Integration
Nerdbank.GitVersioning otomatis terdeteksi oleh berbagai CI/CD platforms:
- GitHub Actions (sudah configured)
- Azure DevOps
- GitLab CI
- Jenkins
- AppVeyor

### 5. Version di Assembly
Version otomatis diset di assembly attributes:
```csharp
// AssemblyVersion: 1.0.0 (stable for binding)
// AssemblyFileVersion: 1.0.42
// AssemblyInformationalVersion: 1.0.42+gabc1234
```

## Troubleshooting

### Version tidak berubah setelah commit
- Pastikan git history lengkap (bukan shallow clone)
- Jalankan: `git fetch --unshallow`
- Check: `nbgv get-version`

### Build date tidak update
- Pastikan GitHub Actions workflow running
- Manual: Edit `appsettings.json` dan set `BuildDate`

### Version tidak muncul di login page
- Cek browser console untuk errors
- Pastikan backend API `/api/version` bisa diakses
- Cek CORS settings
- Restart development server

### "Git directory not found" error
- Pastikan di dalam Git repository
- Check `.git` folder exists
- Run dari root directory project

### Version format tidak sesuai
- Edit `version.json` untuk custom format
- Dokumentasi: https://github.com/dotnet/Nerdbank.GitVersioning/blob/main/doc/versionJson.md

## Migrasi dari MinVer

Jika sebelumnya menggunakan MinVer:

1. **Uninstall MinVer**
   ```bash
   dotnet remove package MinVer
   ```

2. **Install Nerdbank.GitVersioning**
   ```bash
   dotnet add package Nerdbank.GitVersioning
   ```

3. **Buat version.json**
   ```bash
   nbgv install
   ```

4. **Update code** yang menggunakan assembly version attributes (biasanya tidak perlu, sudah compatible)

5. **Test build**
   ```bash
   dotnet build
   nbgv get-version
   ```

## Referensi

- [Nerdbank.GitVersioning Documentation](https://github.com/dotnet/Nerdbank.GitVersioning)
- [version.json Schema](https://github.com/dotnet/Nerdbank.GitVersioning/blob/main/doc/versionJson.md)
- [nbgv CLI Tool](https://github.com/dotnet/Nerdbank.GitVersioning/blob/main/doc/nbgv-cli.md)
- [Semantic Versioning](https://semver.org/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

## Advanced Features

### Custom Version Format
Edit `version.json`:
```json
{
  "version": "1.0",
  "versionFormat": "{version}-{branchName}",
  "semVer1NumericIdentifierPadding": 4
}
```

### Version Height Offset
```json
{
  "version": "1.0",
  "versionHeightOffset": 100
}
```
Version akan start dari 1.0.100 instead of 1.0.0

### Path Filters
Only increment version untuk changes di specific paths:
```json
{
  "version": "1.0",
  "pathFilters": [
    "./src",
    ":/docs"
  ]
}
```

### Multiple Projects
Share version across multiple projects dengan inherit:
```json
{
  "inherit": true
}
```

Buat di subdirectory dan akan inherit dari parent version.json
