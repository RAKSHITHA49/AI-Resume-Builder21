# Push AI Resume Builder to GitHub
# Run this in PowerShell from the project folder

Set-Location $PSScriptRoot

Write-Host "Step 1: Initializing git..." -ForegroundColor Cyan
if (-not (Test-Path .git)) {
    git init
} else {
    Write-Host "  Git already initialized" -ForegroundColor Green
}

Write-Host "`nStep 2: Adding all files..." -ForegroundColor Cyan
git add .
$status = git status --short
if ($status) {
    Write-Host "  Files to commit:" -ForegroundColor Green
    Write-Host $status
} else {
    Write-Host "  WARNING: No files to add! Check if you're in the right folder." -ForegroundColor Yellow
    Write-Host "  Current folder: $(Get-Location)" -ForegroundColor Yellow
    exit 1
}

Write-Host "`nStep 3: Committing..." -ForegroundColor Cyan
git commit -m "first commit"

Write-Host "`nStep 4: Setting up main branch and remote..." -ForegroundColor Cyan
git branch -M main
git remote remove origin 2>$null
git remote add origin https://github.com/RAKSHITHA49/AI-Resume-Builder21.git

Write-Host "`nStep 5: Pushing to GitHub..." -ForegroundColor Cyan
git push -u origin main

Write-Host "`nDone!" -ForegroundColor Green
