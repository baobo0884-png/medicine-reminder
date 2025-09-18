/**
 * 增强的通知兼容性解决方案
 * 支持多种通知方式，确保在不同浏览器和设备上都能正常工作
 */

class NotificationManager {
    constructor() {
        this.isSupported = this.checkSupport();
        this.permission = this.getPermissionStatus();
        this.fallbackMethods = [];
        this.initializeFallbacks();
    }

    /**
     * 检查浏览器通知支持情况
     */
    checkSupport() {
        const support = {
            webNotifications: 'Notification' in window,
            serviceWorker: 'serviceWorker' in navigator,
            pushManager: 'PushManager' in window,
            vibration: 'vibrate' in navigator,
            audio: 'Audio' in window || 'HTMLAudioElement' in window,
            visibility: 'visibilityState' in document
        };

        console.log('🔍 通知支持检查:', support);
        return support;
    }

    /**
     * 获取当前权限状态
     */
    getPermissionStatus() {
        if (!this.isSupported.webNotifications) {
            return 'not-supported';
        }
        return Notification.permission;
    }

    /**
     * 初始化备选通知方案
     */
    initializeFallbacks() {
        // 1. 页面内通知横幅
        this.fallbackMethods.push({
            name: 'banner',
            available: true,
            priority: 1,
            method: this.showBannerNotification.bind(this)
        });

        // 2. 震动提醒（移动设备）
        if (this.isSupported.vibration) {
            this.fallbackMethods.push({
                name: 'vibration',
                available: true,
                priority: 2,
                method: this.showVibrationNotification.bind(this)
            });
        }

        // 3. 音频提醒
        if (this.isSupported.audio) {
            this.fallbackMethods.push({
                name: 'audio',
                available: true,
                priority: 3,
                method: this.playAudioNotification.bind(this)
            });
        }

        // 4. 标题栏闪烁
        if (this.isSupported.visibility) {
            this.fallbackMethods.push({
                name: 'title-flash',
                available: true,
                priority: 4,
                method: this.flashTitle.bind(this)
            });
        }

        // 5. 浏览器原生通知（如果支持）
        if (this.isSupported.webNotifications) {
            this.fallbackMethods.push({
                name: 'web-notification',
                available: this.permission === 'granted',
                priority: 5,
                method: this.showWebNotification.bind(this)
            });
        }

        console.log('📋 可用的通知方法:', this.fallbackMethods.filter(m => m.available));
    }

    /**
     * 请求通知权限（增强版）
     */
    async requestPermission() {
        if (!this.isSupported.webNotifications) {
            return {
                success: false,
                reason: 'browser-not-supported',
                message: '您的浏览器不支持桌面通知，但我们会使用其他方式提醒您',
                alternatives: this.getAvailableAlternatives()
            };
        }

        if (this.permission === 'granted') {
            return {
                success: true,
                reason: 'already-granted',
                message: '通知权限已授予'
            };
        }

        if (this.permission === 'denied') {
            return {
                success: false,
                reason: 'permission-denied',
                message: '通知权限被拒绝，请在浏览器设置中手动开启，或使用其他提醒方式',
                alternatives: this.getAvailableAlternatives(),
                instructions: this.getBrowserInstructions()
            };
        }

        try {
            const permission = await Notification.requestPermission();
            this.permission = permission;
            
            if (permission === 'granted') {
                // 更新可用方法
                const webNotificationMethod = this.fallbackMethods.find(m => m.name === 'web-notification');
                if (webNotificationMethod) {
                    webNotificationMethod.available = true;
                }
                
                return {
                    success: true,
                    reason: 'permission-granted',
                    message: '通知权限已授予，您将收到桌面通知'
                };
            } else {
                return {
                    success: false,
                    reason: 'permission-denied',
                    message: '通知权限被拒绝，将使用其他方式提醒您',
                    alternatives: this.getAvailableAlternatives()
                };
            }
        } catch (error) {
            console.error('请求通知权限失败:', error);
            return {
                success: false,
                reason: 'request-failed',
                message: '无法请求通知权限，将使用其他方式提醒您',
                alternatives: this.getAvailableAlternatives(),
                error: error.message
            };
        }
    }

    /**
     * 发送通知（智能选择最佳方式）
     */
    async sendNotification(title, options = {}) {
        const availableMethods = this.fallbackMethods
            .filter(method => method.available)
            .sort((a, b) => b.priority - a.priority);

        if (availableMethods.length === 0) {
            console.warn('⚠️ 没有可用的通知方法');
            return false;
        }

        const results = [];
        
        // 尝试使用所有可用的方法（除了Web通知，其他方法可以同时使用）
        for (const method of availableMethods) {
            try {
                const result = await method.method(title, options);
                results.push({ method: method.name, success: true, result });
                
                // 如果是Web通知且成功，就不需要其他方法了
                if (method.name === 'web-notification' && result) {
                    break;
                }
            } catch (error) {
                console.error(`通知方法 ${method.name} 失败:`, error);
                results.push({ method: method.name, success: false, error: error.message });
            }
        }

        console.log('📢 通知发送结果:', results);
        return results.some(r => r.success);
    }

    /**
     * 页面内横幅通知
     */
    showBannerNotification(title, options = {}) {
        return new Promise((resolve) => {
            // 创建通知横幅
            const banner = document.createElement('div');
            banner.className = 'notification-banner';
            banner.innerHTML = `
                <div class="notification-content">
                    <div class="notification-icon">💊</div>
                    <div class="notification-text">
                        <div class="notification-title">${title}</div>
                        <div class="notification-body">${options.body || ''}</div>
                    </div>
                    <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
                </div>
            `;

            // 添加样式
            if (!document.getElementById('notification-banner-styles')) {
                const styles = document.createElement('style');
                styles.id = 'notification-banner-styles';
                styles.textContent = `
                    .notification-banner {
                        position: fixed;
                        top: 20px;
                        right: 20px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 15px;
                        border-radius: 10px;
                        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                        z-index: 999999;
                        max-width: 350px;
                        animation: slideInRight 0.3s ease-out;
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        pointer-events: auto;
                    }
                    .notification-content {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                    .notification-icon {
                        font-size: 24px;
                        flex-shrink: 0;
                    }
                    .notification-text {
                        flex: 1;
                    }
                    .notification-title {
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    .notification-body {
                        font-size: 14px;
                        opacity: 0.9;
                    }
                    .notification-close {
                        background: none;
                        border: none;
                        color: white;
                        font-size: 20px;
                        cursor: pointer;
                        padding: 0;
                        width: 24px;
                        height: 24px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        transition: background-color 0.2s;
                    }
                    .notification-close:hover {
                        background-color: rgba(255,255,255,0.2);
                    }
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `;
                document.head.appendChild(styles);
            }

            document.body.appendChild(banner);

            // 自动关闭
            setTimeout(() => {
                if (banner.parentElement) {
                    banner.style.animation = 'slideInRight 0.3s ease-out reverse';
                    setTimeout(() => banner.remove(), 300);
                }
            }, options.duration || 5000);

            resolve(true);
        });
    }

    /**
     * 震动通知
     */
    showVibrationNotification(title, options = {}) {
        if (!this.isSupported.vibration) {
            return Promise.resolve(false);
        }

        try {
            // 震动模式：短-长-短
            navigator.vibrate([200, 100, 200, 100, 200]);
            return Promise.resolve(true);
        } catch (error) {
            console.error('震动通知失败:', error);
            return Promise.resolve(false);
        }
    }

    /**
     * 播放音频通知（带重试机制）
     */
    async playAudioNotification(title, options = {}, retryCount = 0, maxRetries = 2) {
        try {
            console.log(`🔊 尝试播放音频通知... (尝试 ${retryCount + 1}/${maxRetries + 1})`);
            
            // 检查用户交互状态
            const hasUserInteraction = this.checkUserInteraction();
            console.log('👆 用户交互状态:', hasUserInteraction ? '已交互' : '未交互');
            
            if (!hasUserInteraction) {
                console.warn('⚠️ 浏览器可能需要用户交互才能播放音频');
                // 仍然尝试播放，某些浏览器可能允许
            }
            
            const results = {
                webAudio: false,
                htmlAudio: false,
                systemBeep: false
            };
            
            // 方法1: 尝试使用Web Audio API
            console.log('🎵 尝试 Web Audio API...');
            if (await this.tryWebAudioAPI()) {
                console.log('✅ Web Audio API 播放成功');
                results.webAudio = true;
                return true;
            }
            
            // 方法2: 尝试使用HTML5 Audio
            console.log('🎵 尝试 HTML5 Audio...');
            if (await this.tryHTMLAudio()) {
                console.log('✅ HTML5 Audio 播放成功');
                results.htmlAudio = true;
                return true;
            }
            
            // 方法3: 尝试使用系统提示音
            console.log('🎵 尝试系统提示音...');
            if (await this.trySystemBeep()) {
                console.log('✅ 系统提示音播放成功');
                results.systemBeep = true;
                return true;
            }
            
            console.log('❌ 所有音频播放方式都失败了');
            
            // 如果还有重试次数，等待一段时间后重试
            if (retryCount < maxRetries) {
                console.log(`⏳ 音频播放失败，${1000}ms后重试...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                return this.playAudioNotification(title, options, retryCount + 1, maxRetries);
            }
            
            // 如果所有方法都失败，记录失败原因
            if (!results.webAudio && !results.htmlAudio) {
                await this.logAudioFailureReasons(results);
            }
            
            return false;
            
        } catch (error) {
            console.error('音频通知失败:', error);
            
            // 如果还有重试次数，等待一段时间后重试
            if (retryCount < maxRetries) {
                console.log(`⏳ 音频播放异常，${1000}ms后重试...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                return this.playAudioNotification(title, options, retryCount + 1, maxRetries);
            }
            
            return false;
        }
    }

    /**
     * 检查用户交互状态
     */
    checkUserInteraction() {
        // 检查多种用户交互指标
        const hasStoredActivation = document.hasStoredUserActivation;
        const userActivationActive = document.userActivation?.hasBeenActive;
        const userActivationIsActive = document.userActivation?.isActive;
        const hasUserInteracted = this.hasUserInteracted;
        
        // 检查页面可见性
        const isPageVisible = !document.hidden;
        const visibilityState = document.visibilityState;
        
        // 检查焦点状态
        const hasFocus = document.hasFocus();
        
        // 检查音频上下文状态
        let audioContextState = null;
        if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                audioContextState = audioContext.state;
            } catch (e) {
                audioContextState = 'error';
            }
        }
        
        // 综合判断
        const hasUserInteraction = hasStoredActivation || 
                                 userActivationActive ||
                                 userActivationIsActive ||
                                 hasUserInteracted ||
                                 (audioContextState === 'running');
        
        const interactionInfo = {
            hasStoredUserActivation: hasStoredActivation,
            userActivationActive: userActivationActive,
            userActivationIsActive: userActivationIsActive,
            hasUserInteracted: hasUserInteracted,
            isPageVisible: isPageVisible,
            visibilityState: visibilityState,
            hasFocus: hasFocus,
            audioContextState: audioContextState,
            result: hasUserInteraction
        };
        
        console.log('🔍 用户交互状态检查:', interactionInfo);
        
        if (!hasUserInteraction) {
            console.warn('⚠️ 缺少用户交互，音频播放可能被阻止');
            console.log('💡 建议：请先点击页面任意位置，然后再尝试播放音频');
        }
        
        return hasUserInteraction;
    }

    /**
     * 检查音频权限和环境
     */
    async checkAudioPermissions() {
        const permissions = {
            webAudioSupported: !!(window.AudioContext || window.webkitAudioContext),
            htmlAudioSupported: !!window.Audio,
            userInteraction: this.checkUserInteraction(),
            pageVisible: !document.hidden,
            hasFocus: document.hasFocus(),
            audioContextState: null,
            mediaPermissions: null
        };

        // 检查音频上下文状态
        if (permissions.webAudioSupported) {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                permissions.audioContextState = audioContext.state;
            } catch (e) {
                permissions.audioContextState = 'error: ' + e.message;
            }
        }

        // 检查媒体权限（如果支持）
        if (navigator.permissions) {
            try {
                const result = await navigator.permissions.query({name: 'microphone'});
                permissions.mediaPermissions = result.state;
            } catch (e) {
                permissions.mediaPermissions = 'not_supported';
            }
        }

        console.log('🔍 音频权限和环境检查:', permissions);
        return permissions;
    }

    /**
     * 记录音频失败的详细原因
     */
    async logAudioFailureReasons(results) {
        console.log('🔍 音频播放失败原因分析:');
        
        if (!results.webAudio && !results.htmlAudio) {
            console.log('❌ 所有音频播放方式都失败了');
            
            // 获取详细的权限信息
            const permissions = await this.checkAudioPermissions();
            
            // 检查浏览器支持
            if (!permissions.webAudioSupported) {
                console.log('  - Web Audio API 不被支持');
            }
            
            if (!permissions.htmlAudioSupported) {
                console.log('  - HTML5 Audio 不被支持');
            }
            
            // 检查用户交互
            if (!permissions.userInteraction) {
                console.log('  - 缺少用户交互，音频被浏览器阻止');
                console.log('  - 解决方案：用户需要先与页面交互（点击、触摸等）');
            }
            
            // 检查页面状态
            if (!permissions.pageVisible) {
                console.log('  - 页面处于后台状态');
            }
            
            if (!permissions.hasFocus) {
                console.log('  - 页面失去焦点');
            }

            // 检查音频上下文状态
            if (permissions.audioContextState && permissions.audioContextState !== 'running') {
                console.log('  - 音频上下文状态异常:', permissions.audioContextState);
            }

            // 提供解决建议
            console.log('💡 解决建议:');
            console.log('  1. 确保页面处于前台并获得焦点');
            console.log('  2. 用户需要先点击页面任意位置');
            console.log('  3. 检查浏览器音频设置');
            console.log('  4. 尝试刷新页面重新加载');
        }
    }

    /**
     * 尝试使用Web Audio API
     */
    async tryWebAudioAPI() {
        try {
            if (!window.AudioContext && !window.webkitAudioContext) {
                console.log('❌ Web Audio API 不支持');
                return false;
            }

            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('🎵 音频上下文初始状态:', audioContext.state);
            
            // 如果音频上下文被暂停，尝试恢复
            if (audioContext.state === 'suspended') {
                console.log('🎵 尝试恢复音频上下文...');
                try {
                    await audioContext.resume();
                    console.log('🎵 音频上下文恢复后状态:', audioContext.state);
                } catch (resumeError) {
                    console.error('❌ 音频上下文恢复失败:', resumeError);
                    return false;
                }
            }

            // 检查音频上下文是否可用
            if (audioContext.state !== 'running') {
                console.log('❌ 音频上下文状态不是running:', audioContext.state);
                return false;
            }

            // 生成双音调提醒音
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // 设置音调变化 (更明显的提醒音)
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A5
            oscillator.frequency.setValueAtTime(660, audioContext.currentTime + 0.15); // E5
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime + 0.3); // A5
            
            // 设置音量包络
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            console.log('🎵 开始播放 Web Audio API 音频...');
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            
            // 等待音频播放完成
            await new Promise(resolve => setTimeout(resolve, 600));
            
            console.log('✅ Web Audio API 播放完成');
            return true;
        } catch (error) {
            console.error('❌ Web Audio API 失败:', error);
            return false;
        }
    }

    /**
     * 尝试使用HTML5 Audio
     */
    async tryHTMLAudio() {
        try {
            if (!window.Audio) {
                console.log('❌ HTML5 Audio 不支持');
                return false;
            }

            console.log('🎵 创建音频数据...');
            // 创建音频数据URL (简单的提示音)
            const audioData = this.generateAudioDataURL();
            const audio = new Audio(audioData);
            
            audio.volume = 0.5;
            console.log('🎵 音频音量设置为:', audio.volume);
            
            return new Promise((resolve) => {
                let resolved = false;
                
                const resolveOnce = (result) => {
                    if (!resolved) {
                        resolved = true;
                        resolve(result);
                    }
                };

                audio.oncanplaythrough = () => {
                    console.log('🎵 HTML5 Audio 可以播放，开始播放...');
                    audio.play().then(() => {
                        console.log('✅ HTML5 Audio 播放成功');
                        resolveOnce(true);
                    }).catch((playError) => {
                        console.error('❌ HTML5 Audio 播放失败:', playError);
                        resolveOnce(false);
                    });
                };
                
                audio.onerror = (error) => {
                    console.error('❌ HTML5 Audio 加载错误:', error);
                    resolveOnce(false);
                };

                audio.onloadstart = () => {
                    console.log('🎵 HTML5 Audio 开始加载...');
                };

                audio.onended = () => {
                    console.log('✅ HTML5 Audio 播放结束');
                };
                
                // 超时处理
                setTimeout(() => {
                    console.log('⏰ HTML5 Audio 播放超时');
                    resolveOnce(false);
                }, 2000);

                // 尝试加载音频
                console.log('🎵 开始加载 HTML5 Audio...');
                audio.load();
            });
            
        } catch (error) {
            console.error('❌ HTML5 Audio 失败:', error);
            return false;
        }
    }

    /**
     * 生成音频数据URL
     */
    generateAudioDataURL() {
        // 生成简单的WAV格式提示音
        const sampleRate = 44100;
        const duration = 0.3;
        const samples = sampleRate * duration;
        const buffer = new ArrayBuffer(44 + samples * 2);
        const view = new DataView(buffer);
        
        // WAV文件头
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + samples * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, samples * 2, true);
        
        // 生成音频数据 (简单的正弦波)
        for (let i = 0; i < samples; i++) {
            const sample = Math.sin(2 * Math.PI * 800 * i / sampleRate) * 0.3;
            view.setInt16(44 + i * 2, sample * 32767, true);
        }
        
        const blob = new Blob([buffer], { type: 'audio/wav' });
        return URL.createObjectURL(blob);
    }

    /**
     * 尝试系统提示音
     */
    async trySystemBeep() {
        try {
            // 在某些浏览器中，这可能会触发系统提示音
            if (window.speechSynthesis) {
                const utterance = new SpeechSynthesisUtterance('');
                utterance.volume = 0;
                utterance.rate = 10;
                utterance.pitch = 0;
                window.speechSynthesis.speak(utterance);
                return true;
            }
            return false;
        } catch (error) {
            console.error('系统提示音失败:', error);
            return false;
        }
    }

    /**
     * 标题栏闪烁
     */
    flashTitle(title, options = {}) {
        const originalTitle = document.title;
        let flashCount = 0;
        const maxFlashes = 6;
        
        const flashInterval = setInterval(() => {
            document.title = flashCount % 2 === 0 ? `🔔 ${title}` : originalTitle;
            flashCount++;
            
            if (flashCount >= maxFlashes) {
                clearInterval(flashInterval);
                document.title = originalTitle;
            }
        }, 500);

        return Promise.resolve(true);
    }

    /**
     * Web通知
     */
    showWebNotification(title, options = {}) {
        if (!this.isSupported.webNotifications || this.permission !== 'granted') {
            return Promise.resolve(false);
        }

        try {
            const notification = new Notification(title, {
                body: options.body,
                icon: options.icon || './icons/app-icon.svg',
                badge: options.badge || './icons/app-icon.svg',
                tag: options.tag || 'medicine-reminder',
                requireInteraction: options.requireInteraction || false,
                ...options
            });

            if (options.onclick) {
                notification.onclick = options.onclick;
            }

            // 自动关闭
            setTimeout(() => {
                notification.close();
            }, options.duration || 5000);

            return Promise.resolve(notification);
        } catch (error) {
            console.error('Web通知失败:', error);
            return Promise.resolve(false);
        }
    }

    /**
     * 获取可用的替代方案
     */
    getAvailableAlternatives() {
        return this.fallbackMethods
            .filter(method => method.available && method.name !== 'web-notification')
            .map(method => ({
                name: method.name,
                description: this.getMethodDescription(method.name)
            }));
    }

    /**
     * 获取方法描述
     */
    getMethodDescription(methodName) {
        const descriptions = {
            'banner': '页面内弹出提醒',
            'vibration': '设备震动提醒',
            'audio': '声音提醒',
            'title-flash': '标题栏闪烁提醒'
        };
        return descriptions[methodName] || methodName;
    }

    /**
     * 获取浏览器设置说明
     */
    getBrowserInstructions() {
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (userAgent.includes('chrome')) {
            return {
                browser: 'Chrome',
                steps: [
                    '点击地址栏左侧的锁形图标',
                    '在弹出菜单中找到"通知"选项',
                    '选择"允许"',
                    '刷新页面'
                ]
            };
        } else if (userAgent.includes('firefox')) {
            return {
                browser: 'Firefox',
                steps: [
                    '点击地址栏左侧的盾牌图标',
                    '找到"通知"权限设置',
                    '选择"允许"',
                    '刷新页面'
                ]
            };
        } else if (userAgent.includes('safari')) {
            return {
                browser: 'Safari',
                steps: [
                    '打开Safari偏好设置',
                    '选择"网站"标签',
                    '在左侧选择"通知"',
                    '找到本网站并设置为"允许"'
                ]
            };
        } else {
            return {
                browser: '浏览器',
                steps: [
                    '在浏览器设置中找到"隐私和安全"',
                    '找到"网站权限"或"通知"设置',
                    '允许本网站发送通知',
                    '刷新页面'
                ]
            };
        }
    }

    /**
     * 获取兼容性报告
     */
    getCompatibilityReport() {
        return {
            browser: this.getBrowserInfo(),
            support: this.isSupported,
            permission: this.permission,
            availableMethods: this.getAvailableAlternatives(),
            recommendations: this.getRecommendations()
        };
    }

    /**
     * 获取浏览器信息
     */
    getBrowserInfo() {
        const userAgent = navigator.userAgent;
        const platform = navigator.platform;
        
        return {
            userAgent,
            platform,
            isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
            isIOS: /iPad|iPhone|iPod/.test(userAgent),
            isAndroid: /Android/.test(userAgent)
        };
    }

    /**
     * 获取建议
     */
    getRecommendations() {
        const recommendations = [];
        
        if (!this.isSupported.webNotifications) {
            recommendations.push('建议升级到支持Web通知的现代浏览器');
        }
        
        if (this.permission === 'denied') {
            recommendations.push('建议在浏览器设置中开启通知权限以获得最佳体验');
        }
        
        if (this.getBrowserInfo().isMobile) {
            recommendations.push('移动设备建议将网站添加到主屏幕以获得更好的通知体验');
        }
        
        return recommendations;
    }
}

// 导出给全局使用
window.NotificationManager = NotificationManager;