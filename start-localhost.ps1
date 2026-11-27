# ArchMind 2.0 Localhost Launcher for Windows PowerShell
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       ArchMind 2.0 - Localhost Development Server" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$workspace = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Backend on http://localhost:5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$workspace\backend'; npm run dev"

Start-Sleep -Seconds 2

Write-Host "Starting Frontend on http://localhost:5566..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$workspace\frontend'; npm run dev"

Write-Host ""
Write-Host "Application is running!" -ForegroundColor Cyan
Write-Host "  Frontend URL: http://localhost:5566" -ForegroundColor Green
Write-Host "  Backend URL:  http://localhost:5000" -ForegroundColor Yellow
