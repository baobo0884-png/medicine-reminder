// PWA权限管理模块
class PWAPermissionManager {
    constructor() {
        this.permissions = {
            notifications: false,
            audio: false,
            storage: false,
            camera: false,
            microphone: false
        };
        
        this.permissionCallbacks = new Map();
        this.installPrompt = null;
        
        this.init();
    }

    async init() {
        // 监听PWA安装提示
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.installPrompt = e;
            this.showInstallButton();
        });

        // 监听PWA安装完成
        window.addEventListener('appinstalled', () => {
            console.log('PWA安装成功');
            this.onAppInstalled();
        });

        // 检查当前权限状态
        await this.checkAllPermissions();
    }

    // 显示安装按钮
    showInstallButton() {
        const installBtn = document.getElementById('installPWABtn');
        if (installBtn) {
            installBtn.style.display = 'block';
            installBtn.addEventListener('click', () => this.promptInstall());
        }
    }

    // 提示安装PWA
    async promptInstall() {
        if (!this.installPrompt) return;

        try {
            // 显示安装提示
            const result = await this.installPrompt.prompt();
            console.log('安装提示结果:', result.outcome);

            if (result.outcome === 'accepted') {
                // 用户接受安装，请求权限
                await this.requestAllPermissions();
            }

            this.installPrompt = null;
        } catch (error) {
            console.error('安装提示失败:', error);
        }
    }

    // 应用安装完成后的处理
    async onAppInstalled() {
        // 隐藏安装按钮
        const installBtn = document.getElementById('installPWABtn');
        if (installBtn) {
            installBtn.style.display = 'none';
        }

        // 显示欢迎消息
        this.showWelcomeMessage();

        // 请求必要权限
        await this.requestAllPermissions();
    }

    // 显示欢迎消息
    showWelcomeMessage() {
        const welcomeModal = document.createElement('div');
        welcomeModal.className = 'modal active';
        welcomeModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🎉 欢迎使用药点提醒</h3>
                </div>
                <div class="modal-body">
                    <p>应用已成功安装到您的设备！</p>
                    <p>为了提供最佳体验，我们需要申请一些权限：</p>
                    <ul>
                        <li>📱 通知权限 - 及时提醒您服药</li>
                        <li>🔊 音频权限 - 播放提醒铃声</li>
                        <li>💾 存储权限 - 保存您的提醒数据</li>
                    </ul>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal').remove(); window.pwaPermissionManager.requestAllPermissions()">
                        授予权限
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">
                        稍后设置
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(welcomeModal);
    }

    // 检查所有权限状态
    async checkAllPermissions() {
        // 检查通知权限
        this.permissions.notifications = await this.checkNotificationPermission();
        
        // 检查音频权限
        this.permissions.audio = await this.checkAudioPermission();
        
        // 检查存储权限
        this.permissions.storage = await this.checkStoragePermission();
        
        // 更新UI显示
        this.updatePermissionUI();
        
        return this.permissions;
    }

    // 检查通知权限
    async checkNotificationPermission() {
        if (!('Notification' in window)) {
            return false;
        }
        
        return Notification.permission === 'granted';
    }

    // 检查音频权限
    async checkAudioPermission() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                return false;
            }
            
            // 检查是否已有音频权限
            const permissions = await navigator.permissions.query({name: 'microphone'});
            return permissions.state === 'granted';
        } catch (error) {
            return false;
        }
    }

    // 检查存储权限
    async checkStoragePermission() {
        try {
            // 检查持久化存储
            if ('storage' in navigator && 'persist' in navigator.storage) {
                return await navigator.storage.persisted();
            }
            return true; // 默认有基本存储权限
        } catch (error) {
            return false;
        }
    }

    // 请求所有权限
    async requestAllPermissions() {
        const results = {};
        
        // 请求通知权限
        results.notifications = await this.requestNotificationPermission();
        
        // 请求音频权限
        results.audio = await this.requestAudioPermission();
        
        // 请求存储权限
        results.storage = await this.requestStoragePermission();
        
        // 更新权限状态
        Object.assign(this.permissions, results);
        
        // 更新UI
        this.updatePermissionUI();
        
        // 显示权限结果
        this.showPermissionResults(results);
        
        return results;
    }

    // 请求通知权限
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            console.warn('此浏览器不支持通知');
            return false;
        }

        try {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        } catch (error) {
            console.error('请求通知权限失败:', error);
            return false;
        }
    }

    // 请求音频权限
    async requestAudioPermission() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                return false;
            }

            // 请求麦克风权限（用于音频播放）
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop()); // 立即停止
            return true;
        } catch (error) {
            console.warn('音频权限请求失败:', error);
            return false;
        }
    }

    // 请求存储权限
    async requestStoragePermission() {
        try {
            if ('storage' in navigator && 'persist' in navigator.storage) {
                return await navigator.storage.persist();
            }
            return true;
        } catch (error) {
            console.error('请求存储权限失败:', error);
            return false;
        }
    }

    // 更新权限UI显示
    updatePermissionUI() {
        // 更新通知状态
        const notificationStatus = document.getElementById('notificationStatus');
        if (notificationStatus) {
            notificationStatus.textContent = this.permissions.notifications ? '✅ 已授权' : '❌ 未授权';
            notificationStatus.className = this.permissions.notifications ? 'status-granted' : 'status-denied';
        }

        // 更新音频状态
        const audioStatus = document.getElementById('audioStatus');
        if (audioStatus) {
            audioStatus.textContent = this.permissions.audio ? '✅ 已授权' : '❌ 未授权';
            audioStatus.className = this.permissions.audio ? 'status-granted' : 'status-denied';
        }

        // 更新存储状态
        const storageStatus = document.getElementById('storageStatus');
        if (storageStatus) {
            storageStatus.textContent = this.permissions.storage ? '✅ 已授权' : '❌ 未授权';
            storageStatus.className = this.permissions.storage ? 'status-granted' : 'status-denied';
        }

        // 显示或隐藏权限警告
        this.updatePermissionAlert();
    }

    // 更新权限警告
    updatePermissionAlert() {
        const permissionAlert = document.getElementById('permissionAlert');
        if (!permissionAlert) return;

        const hasAllPermissions = this.permissions.notifications && this.permissions.storage;
        
        if (hasAllPermissions) {
            permissionAlert.style.display = 'none';
        } else {
            permissionAlert.style.display = 'block';
            
            const missingPermissions = [];
            if (!this.permissions.notifications) missingPermissions.push('通知');
            if (!this.permissions.audio) missingPermissions.push('音频');
            if (!this.permissions.storage) missingPermissions.push('存储');
            
            const alertText = document.querySelector('#permissionAlert .alert-text');
            if (alertText) {
                alertText.textContent = `缺少权限：${missingPermissions.join('、')}。请点击下方按钮授予权限以获得最佳体验。`;
            }
        }
    }

    // 显示权限请求结果
    showPermissionResults(results) {
        const granted = Object.values(results).filter(Boolean).length;
        const total = Object.keys(results).length;
        
        let message = '';
        let type = 'success';
        
        if (granted === total) {
            message = '🎉 所有权限已成功授予！您现在可以享受完整的应用功能。';
        } else if (granted > 0) {
            message = `⚠️ 已授予 ${granted}/${total} 个权限。部分功能可能受限。`;
            type = 'warning';
        } else {
            message = '❌ 未能获得任何权限。应用功能将受到限制。';
            type = 'error';
        }
        
        this.showToast(message, type);
    }

    // 显示提示消息
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'warning' ? '#FF9800' : type === 'error' ? '#F44336' : '#2196F3'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            max-width: 300px;
            font-size: 14px;
            line-height: 1.4;
        `;
        
        document.body.appendChild(toast);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }

    // 获取权限状态
    getPermissionStatus() {
        return { ...this.permissions };
    }

    // 注册权限变化回调
    onPermissionChange(callback) {
        const id = Date.now() + Math.random();
        this.permissionCallbacks.set(id, callback);
        return id;
    }

    // 移除权限变化回调
    removePermissionCallback(id) {
        this.permissionCallbacks.delete(id);
    }
}

// 全局实例
window.pwaPermissionManager = new PWAPermissionManager();