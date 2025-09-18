@echo off
echo Medicine Reminder PWA - GitHub Pages Deploy
echo ==========================================
echo.

:: Check if Git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo Error: Git not found. Please install Git first.
    echo Download: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo Git is installed.
echo.

:: Initialize Git repository if needed
if not exist ".git" (
    echo Initializing Git repository...
    git init
    echo Git repository initialized.
) else (
    echo Git repository already exists.
)

:: Add all files
echo Adding project files...
git add .

:: Commit changes
echo Committing changes...
git commit -m "Medicine Reminder PWA - Deploy to GitHub Pages"

:: Check if remote origin exists
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo.
    echo Please enter your GitHub repository URL:
    echo Example: https://github.com/username/medicine-reminder.git
    set /p repo_url="Repository URL: "
    
    if "%repo_url%"=="" (
        echo Error: Repository URL cannot be empty.
        pause
        exit /b 1
    )
    
    echo Adding remote origin...
    git remote add origin %repo_url%
    echo Remote origin added.
) else (
    echo Remote origin already exists.
)

:: Push to GitHub
echo Pushing to GitHub...
git branch -M main
git push -u origin main

echo.
echo ========================================
echo Deployment completed!
echo.
echo To enable GitHub Pages:
echo 1. Go to your repository on GitHub
echo 2. Click Settings
echo 3. Scroll to Pages section
echo 4. Select source: Deploy from a branch
echo 5. Select branch: main
echo 6. Click Save
echo.
echo Your PWA will be available at:
echo https://username.github.io/repository-name/
echo.
echo Visit the URL and install the PWA app!
echo ========================================
pause