@echo off
title ArchMind 2.0 Localhost Launcher
echo ========================================================
echo        ArchMind 2.0 - Localhost Development Server
echo ========================================================
echo.
echo Starting Backend API on http://localhost:5000 ...
start "ArchMind Backend (Port 5000)" cmd /k "cd backend && npm run dev"

echo Waiting 2 seconds for backend initialization...
timeout /t 2 /nobreak >nul

echo Starting Frontend on http://localhost:5566 ...
start "ArchMind Frontend (Port 5566)" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo Application is running!
echo - Frontend: http://localhost:5566
echo - Backend:  http://localhost:5000
echo ========================================================
