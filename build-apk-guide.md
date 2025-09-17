# 📱 Android APK 构建指南

## 🎯 项目状态
✅ **Capacitor 项目已配置完成**  
✅ **Web 应用已同步到 Android 项目**  
✅ **Android 项目结构已准备就绪**  

## 📋 构建 APK 的方法

### 方法一：安装 Java 环境（推荐）

1. **下载并安装 Java JDK**
   ```
   下载地址：https://adoptium.net/
   推荐版本：JDK 11 或 JDK 17
   ```

2. **设置环境变量**
   ```
   JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-11.0.x.x-hotspot
   PATH=%JAVA_HOME%\bin;%PATH%
   ```

3. **构建 APK**
   ```bash
   cd android
   .\gradlew assembleDebug
   ```

4. **APK 文件位置**
   ```
   android\app\build\outputs\apk\debug\app-debug.apk
   ```

### 方法二：使用 Android Studio（图形界面）

1. **下载 Android Studio**
   ```
   https://developer.android.com/studio
   ```

2. **打开项目**
   ```
   File -> Open -> 选择 android 文件夹
   ```

3. **构建 APK**
   ```
   Build -> Build Bundle(s) / APK(s) -> Build APK(s)
   ```

### 方法三：在线构建服务

1. **使用 Capacitor Live Updates**
   ```bash
   npm install @capacitor/live-updates
   npx cap live-updates build
   ```

2. **使用 Ionic Appflow**
   ```
   注册：https://ionic.io/appflow
   连接项目并在线构建
   ```

## 🔧 当前项目配置

### Capacitor 配置 (capacitor.config.ts)
```typescript
{
  appId: 'com.example.medicineReminder',
  appName: '药点提醒',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
}
```

### Android 应用信息
- **包名**: com.example.medicineReminder
- **应用名**: 药点提醒
- **版本**: 1.0 (versionCode: 1)
- **最小 SDK**: 22
- **目标 SDK**: 34

## 📁 项目文件结构
```
android/
├── app/
│   ├── src/main/
│   │   ├── assets/public/     # Web 应用文件
│   │   ├── java/              # Java 源码
│   │   └── res/               # Android 资源
│   └── build.gradle           # 应用构建配置
├── gradle/                    # Gradle 包装器
├── build.gradle              # 项目构建配置
└── gradlew                   # Gradle 执行脚本
```

## ✨ 应用功能
- 💊 药物提醒管理
- 🔔 推送通知
- 🎵 声音提醒
- 📱 原生 Android 体验
- 💾 本地数据存储

## 🔐 权限配置说明

### 应用所需权限
应用已在 `android/app/src/main/AndroidManifest.xml` 中配置以下权限：

#### 必需权限
- **通知权限** (`POST_NOTIFICATIONS`)
  - 用途：发送用药提醒通知
  - 重要性：核心功能，必须开启
  
- **音频播放权限** (`MODIFY_AUDIO_SETTINGS`)
  - 用途：播放提醒音效
  - 重要性：确保用户能听到提醒

#### 重要权限
- **相机权限** (`CAMERA`)
  - 用途：扫描药品条码（未来功能）
  - 重要性：提升用户体验

- **存储权限** (`READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`)
  - 用途：保存用药记录和图片
  - 重要性：数据备份和恢复

#### 可选权限
- **麦克风权限** (`RECORD_AUDIO`)
  - 用途：语音备注功能（未来功能）
  - 重要性：增强功能，可选开启

### 权限检查机制
应用内置了智能权限检查功能：
- 🔍 **自动检测**：启动时自动检查权限状态
- 🎯 **友好提示**：显示权限开通指导
- 🔄 **实时更新**：动态更新权限状态
- ⏰ **定时提醒**：24小时后重新提醒未开通权限

## 🚀 安装说明
构建完成后，APK 文件可以：
1. 直接安装到 Android 设备
2. 分发给其他用户安装
3. 上传到应用商店

### 安装步骤
1. **允许未知来源**
   ```
   设置 → 安全 → 未知来源 → 开启
   ```

2. **安装 APK**
   ```
   点击 app-debug.apk 文件进行安装
   ```

3. **开通权限**
   ```
   首次启动时按照应用提示开通必要权限
   ```

## ⚠️ 注意事项
- 首次安装需要允许"未知来源"应用
- **必须授权通知权限**，否则无法收到提醒
- **必须授权音频权限**，否则无法播放提醒音效
- 建议添加到电池优化白名单，确保后台运行
- 支持 Android 5.1+ (API 22+)

## 📋 用户权限开通指南
为确保最佳使用体验，请提醒用户：

### Android 用户
1. **通知权限**：设置 → 应用 → 药点提醒 → 通知 → 允许
2. **音频权限**：设置 → 应用 → 药点提醒 → 权限 → 音频 → 允许
3. **电池优化**：设置 → 电池 → 电池优化 → 药点提醒 → 不优化

### 权限说明页面
应用内提供详细的权限说明页面：
- 📄 **权限说明**：`permissions-guide.html`
- 📖 **安装指南**：`install-guide.html`
- 📊 **构建状态**：`apk-status.html`

## 🔗 相关链接
- [Capacitor 官方文档](https://capacitorjs.com/)
- [Android 开发者指南](https://developer.android.com/)
- [Java JDK 下载](https://adoptium.net/)
- [Android Studio 下载](https://developer.android.com/studio)