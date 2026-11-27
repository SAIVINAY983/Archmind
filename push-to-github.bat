@echo off
echo ========================================================
echo   ArchMind 2.0 - Git Commit & Push to GitHub
echo ========================================================
echo.

git status
echo.

set /p COMMIT_MSG="Enter commit message (Press Enter for default): "
if "%COMMIT_MSG%"=="" (
    set COMMIT_MSG=feat: ArchMind 2.0 - Landing page, modern auth, and enterprise dashboard upgrade
)

echo.
echo [1/3] Staging changes...
git add .

echo.
echo [2/3] Committing changes...
git commit -m "%COMMIT_MSG%"

echo.
echo [3/3] Pushing to GitHub (origin/main)...
git push origin main

echo.
echo ========================================================
echo   Push completed successfully!
echo ========================================================
pause
