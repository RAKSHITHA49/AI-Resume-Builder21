@echo off
cd /d "%~dp0"
echo ========================================
echo  Adding AI Resume Builder to GitHub
echo ========================================
echo.

echo [1/6] Initializing Git...
git init
if errorlevel 1 (
    echo ERROR: Git not found. Install Git from https://git-scm.com
    pause
    exit /b 1
)

echo.
echo [2/6] Adding all files...
git add .

echo.
echo [3/6] Creating commit...
git commit -m "first commit"

echo.
echo [4/6] Setting main branch...
git branch -M main

echo.
echo [5/6] Adding remote origin...
git remote remove origin 2>nul
git remote add origin https://github.com/RAKSHITHA49/AI-Resume-Builder21.git

echo.
echo [6/6] Pushing to GitHub...
git push -u origin main

if errorlevel 1 (
    echo.
    echo ========================================
    echo  PUSH FAILED - Common fixes:
    echo ========================================
    echo  1. Create the repo on GitHub first:
    echo     https://github.com/new
    echo     Name: AI-Resume-Builder21
    echo     Leave it EMPTY (no README)
    echo.
    echo  2. Check your GitHub login - you may need to enter credentials
    echo.
    echo  3. If repo already has content, try:
    echo     git pull origin main --allow-unrelated-histories
    echo     git push -u origin main
) else (
    echo.
    echo SUCCESS! Your project is now on GitHub.
)

echo.
pause
