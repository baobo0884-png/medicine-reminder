# 💊 药点提醒助手

一个智能的用药提醒PWA应用，帮助用户按时服药，保障健康。

## 🌟 功能特色

- 📅 **智能提醒** - 自定义用药时间和频率
- 🔔 **多种通知** - 声音、震动、桌面通知
- 📱 **PWA应用** - 可安装到手机桌面，离线使用
- 🎨 **现代界面** - 简洁美观的用户界面
- 🔒 **隐私保护** - 所有数据本地存储

## 🚀 在线体验

### 立即使用
访问：[https://用户名.github.io/medicine-reminder](https://用户名.github.io/medicine-reminder)

### 安装到手机
1. 用手机浏览器打开上述链接
2. 点击浏览器菜单中的"添加到主屏幕"
3. 确认安装，即可像原生应用一样使用

## 📦 本地部署

### 方法一：一键部署到GitHub Pages（推荐）

1. **克隆或下载项目**
   ```bash
   git clone https://github.com/用户名/medicine-reminder.git
   cd medicine-reminder
   ```

2. **运行一键部署脚本**
   ```bash
   # Windows用户
   github-deploy.bat
   
   # 或者手动执行
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/用户名/medicine-reminder.git
   git push -u origin main
   ```

3. **启用GitHub Pages**
   - 访问GitHub仓库设置页面
   - 找到"Pages"部分
   - Source选择"Deploy from a branch"
   - Branch选择"main"和"/ (root)"
   - 点击Save保存

4. **访问应用**
   - 几分钟后访问：`https://用户名.github.io/medicine-reminder`

### 方法二：本地服务器

```bash
# 启动本地服务器
node -e "const http = require('http'); const fs = require('fs'); const path = require('path'); const server = http.createServer((req, res) => { let filePath = '.' + req.url; if (filePath === './') filePath = './index.html'; const extname = String(path.extname(filePath)).toLowerCase(); const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }; const contentType = mimeTypes[extname] || 'application/octet-stream'; fs.readFile(filePath, (error, content) => { if (error) { res.writeHead(404); res.end('File not found'); } else { res.writeHead(200, { 'Content-Type': contentType }); res.end(content, 'utf-8'); } }); }); server.listen(3000, () => { console.log('服务器启动成功！访问 http://localhost:3000'); });"

# 访问 http://localhost:3000
```

## 🛠️ 技术栈

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **PWA**: Service Worker, Web App Manifest
- **通知**: Web Notifications API
- **存储**: LocalStorage
- **部署**: GitHub Pages, Vercel, Netlify

## 📱 支持平台

- ✅ Chrome (Android/Desktop)
- ✅ Safari (iOS/macOS)
- ✅ Firefox (Android/Desktop)
- ✅ Edge (Windows/Android)
- ✅ 微信内置浏览器
- ✅ 支付宝内置浏览器

## 🔧 开发指南

### 项目结构
```
medicine-reminder/
├── index.html          # 主页面
├── style.css           # 样式文件
├── app.js              # 主要逻辑
├── sw.js               # Service Worker
├── manifest.json       # PWA配置
├── github-deploy.bat   # 一键部署脚本
└── README.md           # 项目说明
```

### 本地开发
1. 克隆项目
2. 启动本地服务器
3. 在浏览器中打开 `http://localhost:3000`
4. 开始开发和测试

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交GitHub Issue
- 发送邮件至：your-email@example.com

---

💊 **药点提醒助手** - 让健康管理更简单！