@echo off
cd /d "d:\AI Resume Builder"

echo ========================================
echo  Push to https://github.com/RAKSHITHA49/AI-Resume-Builder21
echo ========================================
echo.

echo [1] Remove old .git if corrupted...
if exist .git (
    rmdir /s /q .git
)

echo [2] Initialize fresh git repo...
git init

echo [3] Add all files...
git add .

echo [4] Commit...
git commit -m "first commit - AI Resume Builder"

echo [5] Set main branch and add remote...
git branch -M main
git remote add origin https://github.com/RAKSHITHA49/AI-Resume-Builder21.git

echo [6] Push to GitHub...
git push -u origin main

echo.
echo Done! Check: https://github.com/RAKSHITHA49/AI-Resume-Builder21
pause
