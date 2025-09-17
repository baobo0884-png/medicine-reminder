@echo off
chcp 65001 >nul
echo ========================================
echo    药点提醒 - GitHub Pages 部署脚本
echo ========================================
echo.

:: 检查Git是否安装
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误：未检测到Git，请先安装Git
    echo 下载地址：https://git-scm.com/download/win
    pause
    exit /b 1
)

:: 检查是否在Git仓库中
if not exist ".git" (
    echo ⚠️  当前目录不是Git仓库，正在初始化...
    git init
    echo ✅ Git仓库初始化完成
)

:: 检查是否有远程仓库
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo.
    echo ⚠️  未检测到远程仓库，请先添加GitHub仓库：
    echo.
    echo 1. 在GitHub上创建新仓库（建议命名：medicine-reminder-app）
    echo 2. 复制仓库URL（例如：https://github.com/username/medicine-reminder-app.git）
    echo.
    set /p repo_url="请输入GitHub仓库URL: "
    
    if "!repo_url!"=="" (
        echo ❌ 未输入仓库URL，部署取消
        pause
        exit /b 1
    )
    
    git remote add origin !repo_url!
    echo ✅ 远程仓库添加成功
)

echo.
echo 📋 开始部署流程...
echo.

:: 1. 添加所有文件到Git
echo 1️⃣ 添加文件到Git...
git add .
if errorlevel 1 (
    echo ❌ 添加文件失败
    pause
    exit /b 1
)
echo ✅ 文件添加完成

:: 2. 提交更改
echo.
echo 2️⃣ 提交更改...
set commit_msg=Deploy medicine reminder app to GitHub Pages - %date% %time%
git commit -m "%commit_msg%"
if errorlevel 1 (
    echo ⚠️  没有新的更改需要提交，或提交失败
)
echo ✅ 提交完成

:: 3. 推送到GitHub
echo.
echo 3️⃣ 推送到GitHub...
git push -u origin main
if errorlevel 1 (
    echo ⚠️  推送失败，尝试推送到master分支...
    git push -u origin master
    if errorlevel 1 (
        echo ❌ 推送失败，请检查：
        echo   - 网络连接
        echo   - GitHub认证信息
        echo   - 仓库权限
        pause
        exit /b 1
    )
)
echo ✅ 推送完成

:: 4. 创建gh-pages分支（如果不存在）
echo.
echo 4️⃣ 设置GitHub Pages...
git checkout -b gh-pages 2>nul
if errorlevel 1 (
    git checkout gh-pages
)

:: 推送gh-pages分支
git push -u origin gh-pages
if errorlevel 1 (
    echo ⚠️  gh-pages分支推送失败，将使用main分支部署
)

:: 切换回主分支
git checkout main 2>nul
if errorlevel 1 (
    git checkout master
)

echo.
echo ========================================
echo           🎉 部署完成！
echo ========================================
echo.
echo 📝 接下来的步骤：
echo.
echo 1. 访问您的GitHub仓库
echo 2. 进入 Settings → Pages
echo 3. 在Source中选择：
echo    - Deploy from a branch
echo    - Branch: main (或 gh-pages)
echo    - Folder: / (root)
echo 4. 点击Save保存设置
echo.
echo 🌐 几分钟后，您的应用将在以下地址可用：
echo    https://[您的用户名].github.io/[仓库名称]
echo.
echo 💡 提示：
echo    - 首次部署可能需要5-10分钟生效
echo    - 后续更新通常在1-2分钟内生效
echo    - 可以在仓库的Actions标签查看部署状态
echo.

:: 尝试打开GitHub仓库页面
for /f "tokens=2 delims= " %%i in ('git remote get-url origin') do set repo_url=%%i
if defined repo_url (
    echo 🔗 正在打开GitHub仓库页面...
    start "" "%repo_url%"
)

echo 按任意键退出...
pause >nul