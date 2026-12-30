param(
    [string]$Output = (Join-Path $env:TEMP 'reagansoft-production-upload.zip'),
    [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $env:TEMP ('rsi-deploy-' + [guid]::NewGuid().ToString('N'))

if (-not $SkipBuild) {
    Write-Host 'Building React frontend...'
    Push-Location (Join-Path $root 'frontend')
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
    }
    finally {
        Pop-Location
    }
}

if (-not (Test-Path -LiteralPath (Join-Path $root 'app\index.html'))) {
    throw 'app/index.html is missing. Run the build first.'
}

New-Item -ItemType Directory -Path $stage -Force | Out-Null

$directories = @('app', 'assets', 'api', 'config', 'inc', 'admin', 'client', 'sql', 'tools')
$files = @(
    '.htaccess',
    'spa.php',
    'sw.js',
    'manifest.json',
    'robots.txt',
    'sitemap.xml',
    'HOSTING_DATABASE_REPAIR.md',
    '.env.hosting.example',
    'README.md',
    'README.txt'
)

foreach ($dir in $directories) {
    $src = Join-Path $root $dir
    if (Test-Path -LiteralPath $src) {
        Copy-Item -LiteralPath $src -Destination $stage -Recurse -Force
    }
}

foreach ($file in $files) {
    $src = Join-Path $root $file
    if (Test-Path -LiteralPath $src) {
        Copy-Item -LiteralPath $src -Destination $stage -Force
    }
}

Get-ChildItem -LiteralPath $root -Filter '*.php' -File | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $stage -Force
}

# Remove files that must never leave the private local environment.
foreach ($forbidden in @('.env', '.env.local', '.env.production', 'config\env.php', 'config\env.local.php')) {
    $candidate = Join-Path $stage $forbidden
    if (Test-Path -LiteralPath $candidate) { Remove-Item -LiteralPath $candidate -Force }
}

$deployDir = Join-Path $stage 'deploy'
New-Item -ItemType Directory -Path $deployDir -Force | Out-Null
foreach ($file in @('nginx.conf.example', 'web.config', 'PRODUCTION-REPORT.md')) {
    $src = Join-Path $root ('deploy\' + $file)
    if (Test-Path -LiteralPath $src) {
        Copy-Item -LiteralPath $src -Destination $deployDir -Force
    }
}

$readme = @'
Reagansoft Innovation Limited - production upload package

Upload the CONTENTS of this folder to the website document root. Do not upload
the folder itself as a subdirectory.

This package does NOT contain .env, storage/ or uploads/. Keep the private
.env already on the host (project root, next to config/). If it is missing,
create it from .env.hosting.example and enter the exact database values shown
in cPanel. Never commit or paste those values anywhere public.

Required server settings
- PHP 8.1 or newer with pdo_mysql, mbstring, openssl and fileinfo.
- Apache/LiteSpeed with mod_rewrite and AllowOverride All, or use the
  equivalent Nginx/IIS configuration in deploy/.
- HTTPS enabled.

After upload (run from the project root with the hosting PHP runtime)
1. Keep a backup of the current live site and both databases.
2. Run the read-only connection check:  php tools/db-check.php
3. Apply the additive migrations (safe to re-run):
   php tools/apply-public-service-migration.php
   php tools/apply-visitor-migration.php
   php tools/apply-reviews-migration.php
4. Clear LiteSpeed/Cloudflare/browser caches.
5. Verify:
   - GET /api/v1/public/site returns 200 (not 503)
   - GET /api/v1/public/services/hotel-management-systems returns 200
   - GET /api/v1/public/reviews returns 200
   - POST /api/v1/auth/login returns 200/401, never 503
   - /, /reviews, /services, /login, /console/reviews open directly
6. Open /console/reviews as an administrator to moderate customer reviews.
   New submissions are "pending" until approved there.

If any endpoint still returns 503, the primary database connection is failing
on the host. Check .env, database user privileges and storage/logs/app.log.
See HOSTING_DATABASE_REPAIR.md for the full checklist.
'@
Set-Content -LiteralPath (Join-Path $stage 'UPLOAD-README.txt') -Value $readme -Encoding ASCII

if (Test-Path -LiteralPath $Output) { Remove-Item -LiteralPath $Output -Force }
# Build the archive with forward-slash entry names so Linux/cPanel extractors
# create real directories instead of files whose names contain backslashes.
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($Output, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $stageFull = (Get-Item -LiteralPath $stage).FullName.TrimEnd('\')
    Get-ChildItem -LiteralPath $stage -Recurse -File | ForEach-Object {
        $relative = $_.FullName.Substring($stageFull.Length + 1).Replace('\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $relative, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
}
finally {
    $zip.Dispose()
}
Remove-Item -LiteralPath $stage -Recurse -Force

$size = [math]::Round((Get-Item -LiteralPath $Output).Length / 1MB, 2)
Write-Host "Created $Output ($size MB)"
