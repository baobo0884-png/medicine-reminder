@echo off
chcp 65001 >nul
echo.
echo ========================================
echo           Git 安装验证工具
echo ========================================
echo.

echo 🔍 正在检查Git安装状态...
echo.

:: 检查Git是否在PATH中
git --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Git命令可用
    echo 📋 版本信息：
    git --version
    echo.
    
    echo 🔧 Git配置信息：
    echo 用户名：
    git config --global user.name 2>nul || echo   [未配置]
    echo 邮箱：
    git config --global user.email 2>nul || echo   [未配置]
    echo.
    
    echo 📍 Git安装路径：
    where git 2>nul
    echo.
    
    echo 🎉 恭喜！Git安装成功！
    echo.
    echo 📋 下一步操作：
    echo    1. 如果用户信息未配置，可以运行：
    echo       git config --global user.name "你的姓名"
    echo       git config --global user.email "你的邮箱"
    echo.
    echo    2. 现在可以运行部署脚本：
    echo       deploy-github-pages.bat
    echo.
    
) else (
    echo ❌ Git命令不可用
    echo.
    echo 🔧 可能的解决方案：
    echo    1. 重新启动命令行窗口
    echo    2. 重新启动计算机
    echo    3. 检查Git是否正确安装
    echo    4. 验证环境变量PATH设置
    echo.
    echo 📋 详细安装指南：
    echo    请查看 git-install-steps.md 文件
    echo    或访问 http://localhost:3000/git-install-guide.html
    echo.
)

echo ========================================
echo 按任意键退出...
pause >nul