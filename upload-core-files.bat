@echo off
chcp 65001 >nul
echo ========================================
echo 药点提醒助手 - 核心文件上传脚本
echo ========================================
echo.

echo 检查Git是否已安装...
git --version >nul 2>&1
if errorlevel 1 (
    echo 错误：未检测到Git，请先安装Git
    echo 下载地址：https://git-scm.com/download/win
    pause
    exit /b 1
)
echo Git已安装 ✓

echo.
echo 初始化Git仓库...
git init
git config user.name "Medicine Reminder"
git config user.email "medicine-reminder@example.com"

echo.
echo 添加核心文件到Git...
git add index.html
git add style.css  
git add app.js
git add sw.js
git add manifest.json

echo.
echo 提交核心文件...
git commit -m "Add core files for Medicine Reminder PWA"

echo.
echo ========================================
echo 核心文件已准备完成！
echo.
echo 接下来请手动完成以下步骤：
echo 1. 在GitHub创建新仓库（建议名称：medicine-reminder）
echo 2. 复制仓库URL
echo 3. 运行以下命令：
echo    git remote add origin [你的仓库URL]
echo    git branch -M main
echo    git push -u origin main
echo.
echo 4. 在GitHub仓库设置中启用GitHub Pages
echo 5. 选择Source为"Deploy from a branch"
echo 6. 选择Branch为"main"
echo 7. 点击Save保存
echo.
echo 完成后，你的应用将在以下地址可用：
echo https://[你的用户名].github.io/[仓库名称]
echo ========================================
pause