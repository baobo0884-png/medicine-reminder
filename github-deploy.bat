@echo off
chcp 65001 >nul
echo ========================================
echo    药点提醒助手 - GitHub Pages 一键部署
echo ========================================
echo.

:: 检查Git是否安装
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误：未检测到Git，请先安装Git
    echo 📥 下载地址：https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo ✅ Git已安装
echo.

:: 检查是否已经是Git仓库
if not exist ".git" (
    echo 🔧 初始化Git仓库...
    git init
    echo ✅ Git仓库初始化完成
) else (
    echo ✅ 已存在Git仓库
)

:: 添加所有文件
echo 📦 添加项目文件...
git add .

:: 提交更改
echo 💾 提交更改...
git commit -m "药点提醒助手 - 准备GitHub Pages部署"

:: 检查是否已添加远程仓库
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo.
    echo 🔗 请输入您的GitHub仓库地址（例如：https://github.com/用户名/medicine-reminder.git）
    set /p repo_url="仓库地址: "
    
    if "!repo_url!"=="" (
        echo ❌ 错误：仓库地址不能为空
        pause
        exit /b 1
    )
    
    echo 🔗 添加远程仓库...
    git remote add origin !repo_url!
    echo ✅ 远程仓库添加完成
) else (
    echo ✅ 远程仓库已存在
)

:: 推送到GitHub
echo 🚀 推送到GitHub...
git branch -M main
git push -u origin main

if errorlevel 1 (
    echo.
    echo ❌ 推送失败，可能的原因：
    echo    1. 仓库地址错误
    echo    2. 没有推送权限
    echo    3. 网络连接问题
    echo.
    echo 💡 解决方案：
    echo    1. 检查仓库地址是否正确
    echo    2. 确保已登录GitHub账户
    echo    3. 检查网络连接
    echo.
    pause
    exit /b 1
)

echo.
echo 🎉 代码已成功推送到GitHub！
echo.
echo 📋 接下来的步骤：
echo    1. 访问您的GitHub仓库
echo    2. 点击 Settings（设置）
echo    3. 滚动到 Pages 部分
echo    4. Source 选择 "Deploy from a branch"
echo    5. Branch 选择 "main" 和 "/ (root)"
echo    6. 点击 Save（保存）
echo.
echo 🌐 几分钟后，您的应用将在以下地址可用：
echo    https://用户名.github.io/仓库名
echo.
echo 📱 用户可以直接访问该网址并安装PWA应用！
echo.
pause