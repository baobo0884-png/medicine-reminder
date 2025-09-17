# Git安装详细步骤指南

## 🎯 目标
为药点提醒应用配置Git环境，实现一键自动化部署到GitHub Pages。

## 📋 安装前准备

### 系统要求
- ✅ Windows 7/8/10/11 (推荐64位)
- ✅ 至少300MB可用磁盘空间
- ✅ 稳定的网络连接

### 预计时间
- 下载：2-5分钟（取决于网络速度）
- 安装：3-5分钟
- 验证：1分钟
- **总计：约7分钟**

## 📥 步骤1：下载Git安装包

### 官方下载（推荐）
1. 访问Git官网：https://git-scm.com/download/win
2. 页面会自动检测系统并推荐合适版本
3. 点击下载按钮，获取最新稳定版

### 国内镜像（网络较慢时使用）
如果官网下载速度较慢，可使用以下镜像：

**清华大学镜像**
- 网址：https://mirrors.tuna.tsinghua.edu.cn/git-for-windows/
- 选择最新版本的 `.exe` 文件

**华为云镜像**
- 网址：https://mirrors.huaweicloud.com/git-for-windows/
- 下载速度通常较快

### 文件信息
- 文件名：`Git-x.x.x-64-bit.exe`（x.x.x为版本号）
- 大小：约50-60MB
- 类型：Windows可执行文件

## 🔧 步骤2：安装Git

### 启动安装程序
1. 找到下载的 `.exe` 文件
2. **右键点击** → **以管理员身份运行**
3. 如果出现用户账户控制提示，点击"是"

### 安装向导设置

#### 2.1 许可协议
- 阅读许可协议
- 点击 **"Next"** 继续

#### 2.2 选择安装位置
- 默认路径：`C:\Program Files\Git`
- **建议：保持默认**，点击 **"Next"**

#### 2.3 选择组件
默认已选中推荐组件，包括：
- ✅ Git Bash Here（右键菜单集成）
- ✅ Git GUI Here（图形界面）
- ✅ Git LFS（大文件支持）
- ✅ Associate .git* configuration files with the default text editor
- ✅ Associate .sh files to be run with Bash

**操作：直接点击 "Next"**

#### 2.4 开始菜单文件夹
- 默认：Git
- **操作：直接点击 "Next"**

#### 2.5 选择默认编辑器
- 推荐选择：**Use Notepad as Git's default editor**
- 或保持默认的 Vim
- **操作：点击 "Next"**

#### 2.6 调整PATH环境变量
**重要设置！** 选择：
- ✅ **Git from the command line and also from 3rd-party software**

这个选项会：
- 将Git添加到系统PATH
- 允许在命令提示符中使用git命令
- 不会覆盖Windows工具

**操作：确保选中此选项，点击 "Next"**

#### 2.7 选择HTTPS传输后端
- 推荐：**Use the OpenSSL library**
- **操作：保持默认，点击 "Next"**

#### 2.8 配置行尾转换
- 推荐：**Checkout Windows-style, commit Unix-style line endings**
- **操作：保持默认，点击 "Next"**

#### 2.9 配置终端模拟器
- 推荐：**Use Windows' default console window**
- **操作：保持默认，点击 "Next"**

#### 2.10 配置默认pull行为
- 推荐：**Default (fast-forward or merge)**
- **操作：保持默认，点击 "Next"**

#### 2.11 选择凭据助手
- 推荐：**Git Credential Manager**
- **操作：保持默认，点击 "Next"**

#### 2.12 配置额外选项
默认选项：
- ✅ Enable file system caching
- ✅ Enable symbolic links

**操作：保持默认，点击 "Next"**

#### 2.13 实验性功能
- 通常不需要启用
- **操作：保持默认（不选中），点击 "Install"**

### 安装过程
- 等待安装完成（约2-3分钟）
- 看到"Completing the Git Setup Wizard"表示安装成功
- **可选：** 勾选"Launch Git Bash"体验Git命令行
- 点击 **"Finish"** 完成安装

## ✅ 步骤3：验证安装

### 3.1 重启命令行
**重要：** 安装完成后必须重新打开命令行窗口，以便加载新的PATH环境变量。

### 3.2 打开命令行
选择以下任一方式：

**方法1：命令提示符**
- 按 `Win + R`
- 输入 `cmd`
- 按回车

**方法2：PowerShell**
- 按 `Win + X`
- 选择"Windows PowerShell"

**方法3：在项目文件夹中**
- 在项目文件夹中按住 `Shift + 右键`
- 选择"在此处打开PowerShell窗口"

### 3.3 测试Git命令
在命令行中输入：

```bash
git --version
```

### 3.4 预期结果
如果安装成功，会显示类似：
```
git version 2.42.0.windows.1
```

### 3.5 故障排除
如果显示"'git' 不是内部或外部命令"：

1. **重启计算机**（最简单有效）
2. **检查PATH环境变量**：
   - 右键"此电脑" → "属性"
   - "高级系统设置" → "环境变量"
   - 在"系统变量"中找到"Path"
   - 确认包含：`C:\Program Files\Git\cmd`

3. **重新安装Git**：
   - 卸载当前版本
   - 重新下载并安装
   - 确保选择"Git from the command line and also from 3rd-party software"

## 🚀 步骤4：运行自动化部署

### 4.1 返回项目目录
确保在药点提醒项目文件夹中：
```bash
cd C:\Users\1\comate-zulu-demo-1757941690977
```

### 4.2 运行部署脚本
```bash
deploy-github-pages.bat
```

### 4.3 脚本功能
自动化脚本会：
1. 🔧 初始化Git仓库
2. 📁 添加所有项目文件
3. 💾 创建初始提交
4. 🌐 添加GitHub远程仓库
5. ⬆️ 推送代码到GitHub
6. 🔗 配置GitHub Pages
7. ✅ 提供访问链接

### 4.4 预期结果
- 脚本执行成功
- 获得GitHub Pages访问链接
- 应用在线可访问

## 📚 后续操作

### Git基础配置（可选）
```bash
# 配置用户信息
git config --global user.name "你的姓名"
git config --global user.email "你的邮箱"

# 查看配置
git config --list
```

### 常用Git命令
```bash
# 查看状态
git status

# 添加文件
git add .

# 提交更改
git commit -m "更新说明"

# 推送到远程
git push origin main
```

## 🔧 常见问题解决

### Q1: 下载速度很慢
**解决方案：**
- 使用国内镜像站点
- 尝试不同时间段下载
- 使用下载工具（如IDM）

### Q2: 安装时提示权限不足
**解决方案：**
- 右键安装程序，选择"以管理员身份运行"
- 确保当前用户有管理员权限

### Q3: 安装后找不到git命令
**解决方案：**
1. 重启命令行窗口
2. 重启计算机
3. 检查环境变量PATH
4. 重新安装Git

### Q4: 杀毒软件阻止安装
**解决方案：**
- 临时关闭杀毒软件
- 将Git安装程序添加到白名单
- 使用官方下载链接

### Q5: 网络连接问题
**解决方案：**
- 检查防火墙设置
- 尝试使用VPN
- 使用移动热点

## 📞 获取帮助

如果遇到其他问题：

1. **查看错误信息**：仔细阅读错误提示
2. **重试操作**：很多问题重试即可解决
3. **重启系统**：解决大部分环境变量问题
4. **查看日志**：检查安装日志文件
5. **寻求帮助**：提供具体错误信息

## 🎉 安装完成

恭喜！Git安装成功后，你将拥有：

- ✅ 强大的版本控制工具
- ✅ 一键自动化部署能力
- ✅ 与GitHub无缝集成
- ✅ 团队协作基础设施

现在可以享受高效的开发和部署流程了！

---

**下一步：** 运行 `deploy-github-pages.bat` 开始部署你的药点提醒应用！