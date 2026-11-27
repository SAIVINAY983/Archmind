# ArchMind 2.0 - PowerShell Git Helper Script
param (
    [string]$Message = "feat: ArchMind 2.0 - Landing page, modern auth, and enterprise dashboard upgrade"
)

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  ArchMind 2.0 - Git Commit & Push to GitHub" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Current Git Status:" -ForegroundColor Yellow
git status --short
Write-Host ""

Write-Host "[1/3] Staging modified and new files..." -ForegroundColor Green
git add .

Write-Host "[2/3] Committing with message: '$Message'..." -ForegroundColor Green
git commit -m $Message

Write-Host "[3/3] Pushing to GitHub origin main..." -ForegroundColor Green
git push origin main

Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Changes successfully pushed to GitHub repository!" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
