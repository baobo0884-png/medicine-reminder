@echo off
echo ========================================
echo    药点提醒 Android APK 构建脚本
echo ========================================
echo.

echo 检查 Java 环境...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 Java 环境
    echo.
    echo 请先安装 Java JDK：
    echo https://adoptium.net/
    echo.
    echo 或查看构建指南：build-apk-guide.md
    pause
    exit /b 1
)

echo ✅ Java 环境检查通过
echo.

echo 同步 Web 应用到 Android...
call npx cap sync android
if %errorlevel% neq 0 (
    echo ❌ 同步失败
    pause
    exit /b 1
)

echo ✅ 同步完成
echo.

echo 开始构建 APK...
cd android
call gradlew assembleDebug
if %errorlevel% neq 0 (
    echo ❌ 构建失败
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo 🎉 APK 构建成功！
echo ========================================
echo.
echo APK 文件位置：
echo android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo 文件大小：
for %%A in ("android\app\build\outputs\apk\debug\app-debug.apk") do echo %%~zA 字节
echo.
echo 您现在可以：
echo 1. 将 APK 文件传输到 Android 设备安装
echo 2. 通过 ADB 安装：adb install android\app\build\outputs\apk\debug\app-debug.apk
echo 3. 分享给其他用户安装
echo.
pause