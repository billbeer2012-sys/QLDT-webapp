$srcDir = 'e:\antigravity.google\QLDT-app\client\src\assets\fonts'
$dstDir = 'e:\antigravity.google\QLDT-app\Web_app_public\DangKyXetTuyen\fonts'
New-Item -Path $dstDir -ItemType Directory -Force | Out-Null

$files = @('TimesNewRoman-Normal','TimesNewRoman-Bold','TimesNewRoman-Italic')
foreach($f in $files) {
    $src = Join-Path $srcDir "$f.js"
    $dst = Join-Path $dstDir "$f.js"
    $content = Get-Content $src -Raw
    $content = $content -replace 'export const (\w+)', 'var $1'
    Set-Content $dst $content -NoNewline
    Write-Host "Copied: $f"
}
