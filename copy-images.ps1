# copy-images.ps1
# Run this script to copy AI-generated custom spa images to the img/ folder
# Right-click this file and choose "Run with PowerShell"

$brainDir = "$env:USERPROFILE\.gemini\antigravity\brain\5451bb21-2b26-4cc2-8f37-c8d11776ea57"
$imgDir   = "$PSScriptRoot"

$map = @{
    "hero-bg.jpg"            = "spa_hero_bg_1785415926090.jpg"
    "massage-room.jpg"       = "spa_massage_room_1785415937394.jpg"
    "facial-treatment.jpg"   = "spa_facial_treatment_1785415956252.jpg"
    "salon-interior.jpg"     = "spa_salon_interior_1785415968228.jpg"
    "body-scrub.jpg"         = "spa_body_scrub_1785415984912.jpg"
    "couple-package.jpg"     = "spa_couple_package_1785415995947.jpg"
}

Write-Host "Amenj Spa – AI Image Installer" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

foreach ($dst in $map.Keys) {
    $src = Join-Path $brainDir $map[$dst]
    $dstPath = Join-Path $imgDir $dst
    if (Test-Path $src) {
        Copy-Item $src $dstPath -Force
        Write-Host "✓ Copied $dst" -ForegroundColor Green
    } else {
        Write-Host "✗ Source not found: $($map[$dst])" -ForegroundColor Yellow
    }
}

Write-Host "`nDone! Open index.html in your browser." -ForegroundColor Cyan
Read-Host "Press Enter to exit"
