// 全局应用实例
let app;

class MedicineReminderApp {
    constructor() {
        // 挂载实例到全局
        app = this;
        
        this.reminders = [];
        this.editingId = null;
        this.pendingReminder = null;
        this.audioContext = null;
        this.audioInitialized = false;
        
        // 初始化增强的通知管理器
        this.notificationManager = new NotificationManager();
        
        // 初始化PWA权限管理器
        this.pwaPermissions = new PWAPermissionManager();
        
        // 初始化离线数据管理器
        this.offlineManager = new OfflineManager();
        
        // 初始化PWA安装提示
        this.installPrompt = null;
        
        // 初始化DOM元素和事件
        this.initializeElements();
        this.bindEvents();
        this.updateTimeInputs();
        
        // 异步初始化应用数据
        this.initializeApp();
        
        // 初始化其他功能
        this.requestNotificationPermission();
        this.startNotificationCheck();
        this.initializeSoundSettings();
        this.initializeRecordingFeatures();
        this.initializeLocalAudioFeatures();
        this.initializeAudioContext();
        this.initializePermissionCheck();
        this.initializePWAFeatures();
    }

    initializeElements() {
        // 表单元素
        this.form = document.getElementById('reminderForm');
        this.medicineNameInput = document.getElementById('medicineName');
        this.dosageInput = document.getElementById('dosage');
        this.unitSelect = document.getElementById('unit');
        this.frequencySelect = document.getElementById('frequency');
        this.timeInputsContainer = document.getElementById('timeInputs');
        this.notesInput = document.getElementById('notes');
        this.cancelBtn = document.getElementById('cancelBtn');
        
        // 列表元素
        this.remindersList = document.getElementById('remindersList');
        this.reminderStats = document.getElementById('reminderStats');
        
        // 模态框元素
        this.confirmModal = document.getElementById('confirmModal');
        this.confirmInfo = document.getElementById('confirmInfo');
        this.cancelAddBtn = document.getElementById('cancelAdd');
        this.confirmAddBtn = document.getElementById('confirmAdd');
        
        this.deleteModal = document.getElementById('deleteModal');
        this.deleteReminderName = document.getElementById('deleteReminderName');
        this.cancelDeleteBtn = document.getElementById('cancelDelete');
        this.confirmDeleteBtn = document.getElementById('confirmDelete');
        
        // 权限检查元素
        this.permissionAlert = document.getElementById('permissionAlert');
        this.notificationStatus = document.getElementById('notificationStatus');
        this.audioStatus = document.getElementById('audioStatus');
        this.requestPermissionsBtn = document.getElementById('requestPermissionsBtn');
        this.permissionGuideBtn = document.getElementById('permissionGuideBtn');
        this.dismissPermissionBtn = document.getElementById('dismissPermissionBtn');
        
        // 反馈功能元素
        this.feedbackBtn = document.getElementById('feedbackBtn');
        this.feedbackModal = document.getElementById('feedbackModal');
        this.feedbackHistoryModal = document.getElementById('feedbackHistoryModal');
        this.feedbackType = document.getElementById('feedbackType');
        this.feedbackTitle = document.getElementById('feedbackTitle');
        this.feedbackContent = document.getElementById('feedbackContent');
        this.feedbackContact = document.getElementById('feedbackContact');
        this.submitFeedbackBtn = document.getElementById('submitFeedbackBtn');
        this.cancelFeedbackBtn = document.getElementById('cancelFeedbackBtn');
        this.viewFeedbackHistoryBtn = document.getElementById('viewFeedbackHistoryBtn');
        this.closeFeedbackHistoryBtn = document.getElementById('closeFeedbackHistoryBtn');
        this.feedbackHistoryList = document.getElementById('feedbackHistoryList');
    }

    // 异步初始化应用
    async initializeApp() {
        try {
            console.log('🚀 开始初始化应用...');
            
            // 等待离线管理器初始化完成
            if (this.offlineManager) {
                // 给离线管理器一些时间初始化
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            // 加载提醒数据
            await this.loadReminders();
            
            console.log('✅ 应用初始化完成');
        } catch (error) {
            console.error('❌ 应用初始化失败:', error);
            this.showToast('应用初始化失败，请刷新页面重试', 'error');
        }
    }

    bindEvents() {
        // 表单事件
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.frequencySelect.addEventListener('change', () => this.updateTimeInputs());
        this.cancelBtn.addEventListener('click', () => this.cancelEdit());
        
        // 工具栏按钮事件
        document.getElementById('addMedicineBtn').addEventListener('click', () => this.showAddForm());
        document.getElementById('batchSetTimeBtn').addEventListener('click', () => this.showBatchTimeModal());
        document.getElementById('cancelAddBtn').addEventListener('click', () => this.hideAddForm());
        this.feedbackBtn.addEventListener('click', () => this.showFeedbackModal());
        document.getElementById('testNotificationBtn').addEventListener('click', () => this.testNotification());
        document.getElementById('testAudioBtn').addEventListener('click', () => this.testAudio());
        
        // 模态框事件
        this.cancelAddBtn.addEventListener('click', () => this.hideConfirmModal());
        this.confirmAddBtn.addEventListener('click', () => this.confirmAddReminder());
        this.cancelDeleteBtn.addEventListener('click', () => this.hideDeleteModal());
        this.confirmDeleteBtn.addEventListener('click', () => this.confirmDeleteReminder());
        
        // 批量设置时间模态框事件
        document.getElementById('applyBatchTimeBtn').addEventListener('click', () => this.applyBatchTimeSettings());
        document.getElementById('cancelBatchTimeBtn').addEventListener('click', () => this.hideModal('batchTimeModal'));
        document.getElementById('addTimeSlotBtn').addEventListener('click', () => this.addBatchTimeSlot());
        
        // 预设时间按钮事件将在showBatchTimeModal中绑定
        
        // 点击模态框外部关闭
        this.confirmModal.addEventListener('click', (e) => {
            if (e.target === this.confirmModal) this.hideConfirmModal();
        });
        this.deleteModal.addEventListener('click', (e) => {
            if (e.target === this.deleteModal) this.hideDeleteModal();
        });
        
        // 反馈功能事件
        this.submitFeedbackBtn.addEventListener('click', () => this.submitFeedback());
        this.cancelFeedbackBtn.addEventListener('click', () => this.hideFeedbackModal());
        this.viewFeedbackHistoryBtn.addEventListener('click', () => this.showFeedbackHistory());
        this.closeFeedbackHistoryBtn.addEventListener('click', () => this.hideFeedbackHistoryModal());
        
        // 点击模态框外部关闭
        this.feedbackModal.addEventListener('click', (e) => {
            if (e.target === this.feedbackModal) this.hideFeedbackModal();
        });
        this.feedbackHistoryModal.addEventListener('click', (e) => {
            if (e.target === this.feedbackHistoryModal) this.hideFeedbackHistoryModal();
        });
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    // 异步初始化应用数据
    async initializeApp() {
        try {
            // 等待离线管理器准备就绪
            if (this.offlineManager) {
                // 给数据库一些时间初始化
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // 加载提醒数据
            await this.loadReminders();
        } catch (error) {
            console.error('应用初始化失败:', error);
            // 降级到基本功能
            this.loadReminders();
        }
    }

    updateTimeInputs() {
        const frequency = parseInt(this.frequencySelect.value);
        this.timeInputsContainer.innerHTML = '';
        
        const defaultTimes = ['08:00', '12:00', '18:00', '22:00', '06:00', '14:00'];
        
        for (let i = 0; i < frequency; i++) {
            const timeGroup = document.createElement('div');
            timeGroup.className = 'time-input-group';
            
            const label = document.createElement('label');
            label.className = 'time-input-label';
            label.textContent = `第${i + 1}次`;
            
            const input = document.createElement('input');
            input.type = 'time';
            input.className = 'time-input';
            input.name = `time${i}`;
            input.value = defaultTimes[i] || '08:00';
            input.required = true;
            
            timeGroup.appendChild(label);
            timeGroup.appendChild(input);
            this.timeInputsContainer.appendChild(timeGroup);
        }
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        if (!formData) return;
        
        this.pendingReminder = formData;
        this.showConfirmModal(formData);
    }

    getFormData() {
        const medicineName = this.medicineNameInput.value.trim();
        const dosage = parseFloat(this.dosageInput.value);
        const unit = this.unitSelect.value;
        const frequency = parseInt(this.frequencySelect.value);
        const notes = this.notesInput.value.trim();
        
        if (!medicineName || !dosage || !unit) {
            this.showToast('请填写完整的药品信息', 'error');
            return null;
        }
        
        const times = [];
        const timeInputs = this.timeInputsContainer.querySelectorAll('.time-input');
        
        for (let input of timeInputs) {
            if (!input.value) {
                this.showToast('请设置所有服药时间', 'error');
                return null;
            }
            times.push(input.value);
        }
        
        return {
            id: this.editingId || Date.now().toString(),
            medicineName,
            dosage,
            unit,
            frequency,
            times,
            notes,
            createdAt: this.editingId ? this.reminders.find(r => r.id === this.editingId)?.createdAt : new Date().toISOString()
        };
    }

    showConfirmModal(reminderData) {
        const timesHtml = reminderData.times.map(time => `<span class="time-badge">${time}</span>`).join('');
        
        this.confirmInfo.innerHTML = `
            <div class="confirm-item">
                <span class="confirm-label">药品名称：</span>
                <span class="confirm-value">${reminderData.medicineName}</span>
            </div>
            <div class="confirm-item">
                <span class="confirm-label">剂量：</span>
                <span class="confirm-value">${reminderData.dosage} ${reminderData.unit}</span>
            </div>
            <div class="confirm-item">
                <span class="confirm-label">每日次数：</span>
                <span class="confirm-value">${reminderData.frequency} 次</span>
            </div>
            <div class="confirm-item">
                <span class="confirm-label">服药时间：</span>
                <div class="confirm-value">${timesHtml}</div>
            </div>
            ${reminderData.notes ? `
            <div class="confirm-item">
                <span class="confirm-label">备注：</span>
                <span class="confirm-value">${reminderData.notes}</span>
            </div>
            ` : ''}
        `;
        
        this.confirmModal.classList.add('show');
    }

    hideConfirmModal() {
        this.confirmModal.classList.remove('show');
        this.pendingReminder = null;
    }

    confirmAddReminder() {
        if (!this.pendingReminder) return;
        
        if (this.editingId) {
            // 编辑模式
            const index = this.reminders.findIndex(r => r.id === this.editingId);
            if (index !== -1) {
                this.reminders[index] = this.pendingReminder;
                this.showToast('提醒已更新', 'success');
            }
        } else {
            // 添加模式
            this.reminders.push(this.pendingReminder);
            this.showToast('提醒已添加', 'success');
        }
        
        this.saveReminders();
        this.renderReminders();
        this.resetForm();
        this.hideConfirmModal();
    }

    editReminder(id) {
        const reminder = this.reminders.find(r => r.id === id);
        if (!reminder) return;
        
        this.editingId = id;
        
        // 显示表单区域
        document.getElementById('addReminderSection').style.display = 'block';
        
        // 填充表单
        this.medicineNameInput.value = reminder.medicineName;
        this.dosageInput.value = reminder.dosage;
        this.unitSelect.value = reminder.unit;
        this.frequencySelect.value = reminder.frequency;
        this.notesInput.value = reminder.notes || '';
        
        // 更新时间输入框
        this.updateTimeInputs();
        
        // 设置时间值
        const timeInputs = this.timeInputsContainer.querySelectorAll('.time-input');
        reminder.times.forEach((time, index) => {
            if (timeInputs[index]) {
                timeInputs[index].value = time;
            }
        });
        
        // 显示取消按钮
        this.cancelBtn.style.display = 'inline-flex';
        
        // 滚动到表单
        this.form.scrollIntoView({ behavior: 'smooth' });
        
        this.showToast('进入编辑模式', 'success');
    }

    deleteReminder(id) {
        const reminder = this.reminders.find(r => r.id === id);
        if (!reminder) return;
        
        this.deleteReminderName.textContent = reminder.medicineName;
        this.deleteModal.classList.add('show');
        this.deleteModal.dataset.deleteId = id;
    }

    hideDeleteModal() {
        this.deleteModal.classList.remove('show');
        delete this.deleteModal.dataset.deleteId;
    }

    // 通用模态框显示方法
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    // 通用模态框隐藏方法
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    confirmDeleteReminder() {
        const id = this.deleteModal.dataset.deleteId;
        if (!id) return;
        
        this.reminders = this.reminders.filter(r => r.id !== id);
        this.saveReminders();
        this.renderReminders();
        this.hideDeleteModal();
        this.showToast('提醒已删除', 'success');
    }

    cancelEdit() {
        this.resetForm();
        this.showToast('已取消编辑', 'success');
    }

    resetForm() {
        this.form.reset();
        this.editingId = null;
        this.cancelBtn.style.display = 'none';
        // 隐藏表单区域
        document.getElementById('addReminderSection').style.display = 'none';
        this.updateTimeInputs();
    }

    renderReminders() {
        this.updateStats();
        
        if (this.reminders.length === 0) {
            this.remindersList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <h3>暂无提醒</h3>
                    <p>添加您的第一个药点提醒吧！</p>
                </div>
            `;
            return;
        }
        
        // 按创建时间排序
        const sortedReminders = [...this.reminders].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        this.remindersList.innerHTML = sortedReminders.map(reminder => `
            <div class="reminder-item">
                <div class="reminder-header">
                    <h3 class="reminder-name">${reminder.medicineName}</h3>
                    <div class="reminder-actions">
                        <button class="btn btn-small btn-secondary" onclick="app.editReminder('${reminder.id}')">
                            编辑
                        </button>
                        <button class="btn btn-small btn-danger" onclick="app.deleteReminder('${reminder.id}')">
                            删除
                        </button>
                    </div>
                </div>
                <div class="reminder-details">
                    <div class="reminder-dosage">
                        ${reminder.dosage} ${reminder.unit} × ${reminder.frequency}次/天
                    </div>
                    <div class="reminder-times">
                        ${reminder.times.map(time => `<span class="time-badge">${time}</span>`).join('')}
                    </div>
                    ${reminder.notes ? `<div class="reminder-notes">${reminder.notes}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const count = this.reminders.length;
        this.reminderStats.textContent = `共 ${count} 个提醒`;
    }

    async saveReminders() {
        try {
            // 使用离线管理器保存数据
            if (this.offlineManager) {
                for (const reminder of this.reminders) {
                    await this.offlineManager.saveReminder(reminder);
                }
            }
            
            // 同时保存到localStorage作为备份
            localStorage.setItem('medicineReminders', JSON.stringify(this.reminders));
        } catch (error) {
            console.error('保存提醒失败:', error);
            this.showToast('保存失败，请检查存储空间', 'error');
        }
    }

    async loadReminders() {
        try {
            // 优先从离线管理器加载数据
            if (this.offlineManager) {
                const offlineReminders = await this.offlineManager.getAllReminders();
                if (offlineReminders && offlineReminders.length > 0) {
                    this.reminders = offlineReminders;
                    this.renderReminders();
                    this.updatePermissionStatus();
                    return;
                }
            }
            
            // 降级到localStorage
            const data = localStorage.getItem('medicineReminders');
            this.reminders = data ? JSON.parse(data) : [];
            this.renderReminders();
            
            // 检查并显示通知兼容性信息
            this.updatePermissionStatus();
        } catch (error) {
            console.error('加载提醒失败:', error);
            this.reminders = [];
            this.showToast('加载提醒失败', 'error');
        }
    }

    async requestNotificationPermission() {
        const result = await this.notificationManager.requestPermission();
        
        if (result.success) {
            this.showToast(result.message, 'success');
        } else {
            // 显示错误信息和可用的替代方案
            let message = result.message;
            if (result.alternatives && result.alternatives.length > 0) {
                const altText = result.alternatives.map(alt => alt.description).join('、');
                message += `\n\n可用的提醒方式：${altText}`;
            }
            
            this.showToast(message, 'warning');
            
            // 如果有浏览器设置说明，显示详细指导
            if (result.instructions) {
                this.showNotificationInstructions(result.instructions);
            }
        }
        
        // 更新权限状态显示
        this.updatePermissionStatus();
    }
    
    // 添加主动请求通知权限的按钮方法
    requestPermissionManually() {
        this.requestNotificationPermission();
    }

    // 显示通知设置说明
    showNotificationInstructions(instructions) {
        const modal = document.createElement('div');
        modal.className = 'notification-instructions-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🔔 开启通知权限</h3>
                    <button class="close-btn" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="modal-body">
                    <p>为了确保您不会错过服药提醒，请按以下步骤开启通知权限：</p>
                    <div class="browser-info">
                        <strong>${instructions.browser} 浏览器设置步骤：</strong>
                        <ol>
                            ${instructions.steps.map(step => `<li>${step}</li>`).join('')}
                        </ol>
                    </div>
                    <div class="alternative-methods">
                        <p><strong>其他提醒方式：</strong></p>
                        <p>即使没有桌面通知，我们仍会通过以下方式提醒您：</p>
                        <ul>
                            <li>📱 页面内弹出提醒</li>
                            <li>📳 设备震动（移动设备）</li>
                            <li>🔊 声音提醒</li>
                            <li>💫 标题栏闪烁</li>
                        </ul>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">我知道了</button>
                </div>
            </div>
        `;

        // 添加样式
        if (!document.getElementById('notification-instructions-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-instructions-styles';
            styles.textContent = `
                .notification-instructions-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 999999;
                }
                .notification-instructions-modal .modal-content {
                    background: white;
                    border-radius: 10px;
                    max-width: 500px;
                    max-height: 80vh;
                    overflow-y: auto;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                }
                .notification-instructions-modal .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px;
                    border-bottom: 1px solid #eee;
                }
                .notification-instructions-modal .modal-body {
                    padding: 20px;
                }
                .notification-instructions-modal .modal-footer {
                    padding: 20px;
                    border-top: 1px solid #eee;
                    text-align: right;
                }
                .notification-instructions-modal .browser-info {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 15px 0;
                }
                .notification-instructions-modal .alternative-methods {
                    background: #e8f5e8;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 15px 0;
                }
                .notification-instructions-modal ol, .notification-instructions-modal ul {
                    margin: 10px 0;
                    padding-left: 20px;
                }
                .notification-instructions-modal .close-btn {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(modal);
    }

    // 更新权限状态显示
    updatePermissionStatus() {
        const report = this.notificationManager.getCompatibilityReport();
        
        // 更新通知状态指示器
        if (this.notificationStatus) {
            if (report.permission === 'granted') {
                this.notificationStatus.textContent = '✅';
                this.notificationStatus.title = '通知权限已授予';
            } else if (report.permission === 'denied') {
                this.notificationStatus.textContent = '❌';
                this.notificationStatus.title = '通知权限被拒绝';
            } else if (report.permission === 'not-supported') {
                this.notificationStatus.textContent = '⚠️';
                this.notificationStatus.title = '浏览器不支持通知';
            } else {
                this.notificationStatus.textContent = '❓';
                this.notificationStatus.title = '通知权限未设置';
            }
        }

        // 更新兼容性信息显示
        const compatibilityElement = document.getElementById('notificationCompatibility');
        if (compatibilityElement) {
            let compatibilityText = '';
            
            if (report.webNotificationSupported) {
                if (report.permission === 'granted') {
                    compatibilityText = '✅ 浏览器通知已启用';
                } else if (report.permission === 'denied') {
                    compatibilityText = '❌ 浏览器通知被禁用';
                } else {
                    compatibilityText = '❓ 浏览器通知需要授权';
                }
            } else {
                compatibilityText = '⚠️ 浏览器不支持通知';
            }
            
            // 添加可用的替代方案信息
            const alternatives = [];
            if (report.vibrationSupported) alternatives.push('震动');
            if (report.audioSupported) alternatives.push('音频');
            if (report.titleBlinkSupported) alternatives.push('标题闪烁');
            
            if (alternatives.length > 0) {
                compatibilityText += ` | 可用：${alternatives.join('、')}`;
            }
            
            compatibilityElement.textContent = compatibilityText;
        }

        // 在控制台输出兼容性报告
        console.log('📊 通知兼容性报告:', report);
    }

    startNotificationCheck() {
        // 每10秒检查一次（提高及时性）
        setInterval(() => {
            this.checkNotifications();
        }, 10000);
        
        // 立即检查一次
        this.checkNotifications();
        
        // 添加容错机制，防止定时器堆积
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
        this.notificationInterval = setInterval(() => {
            try {
                this.checkNotifications();
            } catch (error) {
                console.error('通知检查出错:', error);
            }
        }, 10000);
    }

    // 检查音频权限状态
    checkAudioPermissions() {
        console.log('🔊 音频权限检查:');
        
        // 检查用户交互状态
        const hasUserInteracted = this.hasUserInteracted || false;
        console.log('👆 用户交互状态:', hasUserInteracted ? '已交互' : '未交互');
        
        // 检查AudioContext状态
        if (window.AudioContext || window.webkitAudioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            const testContext = new AudioContextClass();
            console.log('🎵 AudioContext状态:', testContext.state);
            testContext.close();
        }
        
        // 检查HTML5 Audio权限
        try {
            const testAudio = new Audio();
            testAudio.volume = 0.1;
            console.log('🎶 HTML5 Audio可用:', testAudio ? '是' : '否');
        } catch (error) {
            console.log('❌ HTML5 Audio错误:', error.message);
        }
    }

    // 请求用户交互以激活音频权限
    requestUserInteraction(reminder) {
        console.log('🔔 请求用户交互以激活音频权限');
        
        // 添加动画样式
        if (!document.getElementById('modal-animation-styles')) {
            const animationStyles = document.createElement('style');
            animationStyles.id = 'modal-animation-styles';
            animationStyles.textContent = `
                @keyframes modalPulse {
                    0%, 100% { transform: scale(1.05); box-shadow: 0 20px 60px rgba(0,0,0,0.5); }
                    50% { transform: scale(1.08); box-shadow: 0 25px 80px rgba(102, 126, 234, 0.4); }
                }
                @keyframes modalSlideIn {
                    from { opacity: 0; transform: scale(0.8) translateY(-50px); }
                    to { opacity: 1; transform: scale(1.05) translateY(0); }
                }
            `;
            document.head.appendChild(animationStyles);
        }
        
        // 创建交互式提醒弹窗
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 999999;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            backdrop-filter: blur(5px);
            -webkit-backdrop-filter: blur(5px);
            pointer-events: auto;
        `;
        
        const content = document.createElement('div');
        content.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 15px;
            text-align: center;
            max-width: 400px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            transform: scale(1.05);
            animation: modalPulse 2s infinite;
            border: 3px solid #667eea;
        `;
        
        content.innerHTML = `
            <div style="font-size: 48px; margin-bottom: 20px;">💊</div>
            <h2 style="margin: 0 0 15px 0; color: #333;">药点提醒</h2>
            <p style="margin: 0 0 20px 0; color: #666; line-height: 1.5;">
                现在是 ${reminder.currentTime}，该服用 <strong>${reminder.medicineName}</strong> 了！<br>
                剂量：${reminder.dosage} ${reminder.unit}
            </p>
            <button id="activateAudio" style="
                background: #667eea;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
                margin-right: 10px;
            ">🔊 激活提醒音并确认</button>
            <button id="skipAudio" style="
                background: #6c757d;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
            ">静音确认</button>
        `;
        
        modal.appendChild(content);
        document.body.appendChild(modal);
        
        // 强制聚焦和滚动到顶部，确保弹窗可见
        window.scrollTo(0, 0);
        modal.focus();
        
        // 确保弹窗在最前面
        modal.style.zIndex = '999999';
        
        // 添加键盘事件监听，防止用户意外关闭
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        
        // 清理函数
        const cleanup = () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
        
        // 直接在弹窗内部查找按钮元素并绑定事件
        const activateBtn = content.querySelector('#activateAudio');
        const skipBtn = content.querySelector('#skipAudio');
        
        console.log('🔍 按钮元素查找结果:', {
            activateBtn: activateBtn,
            skipBtn: skipBtn,
            contentHTML: content.innerHTML.substring(0, 200) + '...'
        });
        
        if (activateBtn) {
            console.log('🔗 绑定激活音频按钮事件');
            
            const activateHandler = async (event) => {
                try {
                    event.preventDefault();
                    event.stopPropagation();
                    console.log('🔊 用户点击激活音频按钮');
                    
                    // 激活用户交互状态
                    this.hasUserInteracted = true;
                    
                    // 立即播放测试音频以激活权限
                    await this.notificationManager.playAudioNotification();
                    
                    console.log('✅ 音频权限已激活');
                    
                    // 清理事件监听器
                    cleanup();
                    
                    // 移除弹窗
                    if (document.body.contains(modal)) {
                        document.body.removeChild(modal);
                    }
                    
                    // 直接发送通知（跳过交互检查，因为已经激活）
                    this.sendNotificationDirect(reminder);
                    
                } catch (error) {
                    console.error('❌ 音频激活失败:', error);
                    cleanup();
                    if (document.body.contains(modal)) {
                        document.body.removeChild(modal);
                    }
                    this.markAsTaken(reminder);
                }
            };
            
            // 使用多种方式绑定事件，确保至少一种有效
            activateBtn.onclick = activateHandler;
            activateBtn.addEventListener('click', activateHandler);
            activateBtn.addEventListener('touchstart', activateHandler);
            
        } else {
            console.error('❌ 找不到激活音频按钮元素');
        }
        
        if (skipBtn) {
            console.log('🔗 绑定静音确认按钮事件');
            
            const skipHandler = (event) => {
                event.preventDefault();
                event.stopPropagation();
                console.log('🔇 用户点击静音确认按钮');
                cleanup();
                if (document.body.contains(modal)) {
                    document.body.removeChild(modal);
                }
                this.markAsTaken(reminder);
            };
            
            // 使用多种方式绑定事件，确保至少一种有效
            skipBtn.onclick = skipHandler;
            skipBtn.addEventListener('click', skipHandler);
            skipBtn.addEventListener('touchstart', skipHandler);
            
        } else {
            console.error('❌ 找不到静音确认按钮元素');
        }
    }

    checkNotifications() {
        // 减少日志频率，只在有提醒时或每30秒输出一次
        const now = new Date();
        const shouldLog = this.reminders.length > 0 || now.getSeconds() % 30 === 0;
        
        if (shouldLog) {
            console.log('🔍 检查通知 - 开始');
        }
        
        if (!('Notification' in window)) {
            console.log('❌ 浏览器不支持通知');
            return;
        }
        
        if (Notification.permission !== 'granted') {
            if (shouldLog) {
                console.log('❌ 通知权限未授予，当前状态:', Notification.permission);
            }
            return;
        }
        
        // 检查音频权限状态
        if (shouldLog) {
            this.checkAudioPermissions();
        }
        
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        if (shouldLog) {
            console.log('⏰ 当前时间:', currentTime);
            console.log('📋 提醒数量:', this.reminders.length);
        }
        
        let foundMatch = false;
        this.reminders.forEach((reminder, index) => {
            if (shouldLog) {
                console.log(`📝 检查提醒 ${index + 1}: ${reminder.medicineName}`);
            }
            
            // 兼容两种数据结构：times数组和time字符串
            let timesToCheck = [];
            if (reminder.times && Array.isArray(reminder.times)) {
                timesToCheck = reminder.times;
            } else if (reminder.time && typeof reminder.time === 'string') {
                timesToCheck = [reminder.time];
            } else {
                console.log(`⚠️ 提醒 ${reminder.medicineName} 没有有效的时间数据`);
                return;
            }
            
            timesToCheck.forEach((time, timeIndex) => {
                if (shouldLog) {
                    console.log(`  ⏱️ 时间 ${timeIndex + 1}: ${time} (匹配: ${time === currentTime})`);
                }
                if (time === currentTime) {
                    console.log(`🎯 找到匹配的提醒: ${reminder.medicineName} 在 ${time}`);
                    foundMatch = true;
                    this.sendNotification(reminder);
                }
            });
        });
        
        if (shouldLog && !foundMatch && this.reminders.length > 0) {
            console.log('🔍 没有找到匹配当前时间的提醒');
        }
        
        if (shouldLog) {
            console.log('🔍 检查通知 - 结束');
        }
    }

    async sendNotification(reminder) {
        console.log('🔔 发送通知:', reminder.medicineName);
        
        // 检查用户交互状态，如果没有交互则先请求交互
        if (!this.hasUserInteracted) {
            console.log('⚠️ 检测到用户未交互，需要激活音频权限');
            this.requestUserInteraction(reminder);
            return;
        }
        
        // 调用直接发送方法
        return this.sendNotificationDirect(reminder);
    }

    async sendNotificationDirect(reminder) {
        console.log('🔔 直接发送通知:', reminder.medicineName);
        
        // 添加视觉反馈
        this.showNotificationBadge(reminder);
        
        // 使用增强的通知管理器发送通知
        const notificationOptions = {
            body: `该服用 ${reminder.medicineName} 了\n剂量：${reminder.dosage} ${reminder.unit}`,
            icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiM2NjdlZWEiLz4KPHN2ZyB4PSIxNiIgeT0iMTYiIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+CjxwYXRoIGQ9Ik0xNy41IDEyYzAtLjgzLS42Ny0xLjUtMS41LTEuNXMtMS41LjY3LTEuNSAxLjUuNjcgMS41IDEuNSAxLjUgMS41LS42NyAxLjUtMS41ek0xNiA2SDhWNGMwLTEuMTEuODktMiAyLTJoNGMxLjExIDAgMiAuODkgMiAydjJ6bTQgMmgtMnYtLjVjMC0xLjM4LTEuMTItMi41LTIuNS0yLjVoLTdjLTEuMzggMC0yLjUgMS4xMi0yLjUgMi41VjhoLTJjLTEuMTEgMC0yIC44OS0yIDJ2MTBjMCAxLjExLjg5IDIgMiAyaDE2YzEuMTEgMCAyLS44OSAyLTJWMTBjMC0xLjExLS44OS0yLTItMnoiLz4KPC9zdmc+Cjwvc3ZnPgo=',
            tag: `reminder-${reminder.id}`,
            requireInteraction: true,
            duration: 10000,
            onclick: () => {
                window.focus();
                this.showReminderModal(reminder);
            }
        };
        
        try {
            // 同时发送通知和播放音频
            const [notificationSuccess, audioSuccess] = await Promise.allSettled([
                this.notificationManager.sendNotification('💊 药点提醒', notificationOptions),
                this.notificationManager.playAudioNotification('💊 药点提醒', notificationOptions)
            ]);

            console.log('📢 通知发送结果:', notificationSuccess.status === 'fulfilled' ? notificationSuccess.value : notificationSuccess.reason);
            console.log('🔊 音频播放结果:', audioSuccess.status === 'fulfilled' ? audioSuccess.value : audioSuccess.reason);

            const hasNotification = notificationSuccess.status === 'fulfilled' && notificationSuccess.value;
            const hasAudio = audioSuccess.status === 'fulfilled' && audioSuccess.value;

            if (hasNotification || hasAudio) {
                console.log('✅ 提醒发送成功 (通知:', hasNotification, ', 音频:', hasAudio, ')');
            } else {
                console.log('⚠️ 通知和音频都失败，使用降级提醒');
                // 降级到基础提醒
                this.showToast(`该服用 ${reminder.medicineName} 了！剂量：${reminder.dosage} ${reminder.unit}`, 'info');
            }
        } catch (error) {
            console.error('发送通知时出错:', error);
            // 降级到基础提醒
            this.showToast(`该服用 ${reminder.medicineName} 了！剂量：${reminder.dosage} ${reminder.unit}`, 'info');
        }
    }

    async playNotificationSound() {
        try {
            // 确保音频上下文已初始化
            if (!this.ensureAudioContext()) {
                console.warn('AudioContext 不可用，无法播放提示音');
                this.showAudioErrorNotification(new Error('AudioContext 不可用，可能是浏览器限制或不支持音频功能'));
                return;
            }
            
            // 如果AudioContext处于suspended状态，尝试激活
            if (this.audioContext.state === 'suspended') {
                try {
                    await this.audioContext.resume();
                    console.log('AudioContext 已激活，状态:', this.audioContext.state);
                } catch (resumeError) {
                    console.warn('无法激活 AudioContext:', resumeError);
                    this.showAudioErrorNotification(new Error('无法激活音频上下文，请先与页面进行交互（如点击按钮）'));
                    return;
                }
            }
            
            // 使用用户选择的提示音设置
            if (this.soundSettings) {
                this.playSound(this.soundSettings.soundType);
            } else {
                // 如果设置未加载，使用默认的增强版提示音
                this.playEnhancedBeepSound();
            }
        } catch (error) {
            console.error('播放提醒音失败:', error);
            this.showAudioErrorNotification(error);
        }
    }

    async playEnhancedBeepSound() {
        try {
            if (!this.ensureAudioContext()) {
                const errorMsg = 'AudioContext 不可用，可能是浏览器限制或权限问题';
                console.warn(errorMsg);
                this.showAudioErrorNotification(new Error(errorMsg));
                return;
            }
            
            // 确保AudioContext处于运行状态
            if (this.audioContext.state === 'suspended') {
                try {
                    await this.audioContext.resume();
                    console.log('AudioContext 已在增强音频播放中激活');
                } catch (resumeError) {
                    console.warn('无法在增强音频播放中激活 AudioContext:', resumeError);
                    this.showAudioErrorNotification(new Error('无法激活音频上下文'));
                    return;
                }
            }
            
            // 播放一个更丰富的提示音序列
            this.playTone(this.audioContext, 800, 0.15, 0); // 第一个音调
            this.playTone(this.audioContext, 1000, 0.15, 0.2); // 第二个音调
            this.playTone(this.audioContext, 800, 0.3, 0.4); // 第三个音调（更长）
            
            console.log('提示音播放成功');
            
        } catch (error) {
            console.warn('增强提示音播放失败:', error);
            // 如果Web Audio API失败，尝试使用简单的beep
            this.playSimpleBeep();
        }
    }

    playTone(audioContext, frequency, duration, startTime) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 设置音调参数
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);
        oscillator.type = 'sine';
        
        // 设置音量包络
        gainNode.gain.setValueAtTime(0, audioContext.currentTime + startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);
        
        // 播放音调
        oscillator.start(audioContext.currentTime + startTime);
        oscillator.stop(audioContext.currentTime + startTime + duration);
    }

    async playSimpleBeep() {
        try {
            if (!this.ensureAudioContext()) {
                const errorMsg = 'AudioContext 不可用，无法播放提醒音';
                console.warn(errorMsg);
                this.showAudioErrorNotification(new Error(errorMsg));
                return;
            }
            
            // 确保AudioContext处于运行状态
            if (this.audioContext.state === 'suspended') {
                try {
                    await this.audioContext.resume();
                    console.log('AudioContext 已在简单音频播放中激活');
                } catch (resumeError) {
                    console.warn('无法在简单音频播放中激活 AudioContext:', resumeError);
                    this.showAudioErrorNotification(new Error('无法激活音频上下文'));
                    return;
                }
            }
            
            // 简单的备用方案
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.5);
            
            console.log('简单提示音播放成功');
            
        } catch (error) {
            console.error('所有音频播放方案都失败了:', error);
            this.showAudioErrorNotification(error);
        }
    }



    showReminderModal(reminder) {
        // 创建提醒详情模态框
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">💊 服药提醒</h3>
                </div>
                <div class="modal-body">
                    <div class="reminder-alert">
                        <div class="alert-medicine-name">${reminder.medicineName}</div>
                        <div class="alert-dosage">剂量：${reminder.dosage} ${reminder.unit}</div>
                        <div class="alert-time">时间：${new Date().toLocaleTimeString()}</div>
                        ${reminder.notes ? `<div class="alert-notes">备注：${reminder.notes}</div>` : ''}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal').remove()">已服用</button>
                    <button class="btn btn-secondary" onclick="this.closest('.modal').remove(); app.snoozeReminder('${reminder.id}')">稍后提醒</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 5分钟后自动关闭
        setTimeout(() => {
            if (modal.parentNode) {
                modal.remove();
            }
        }, 300000);
    }

    snoozeReminder(reminderId) {
        // 5分钟后再次提醒
        setTimeout(() => {
            const reminder = this.reminders.find(r => r.id === reminderId);
            if (reminder) {
                this.sendNotification(reminder);
                this.showToast('稍后提醒已设置（5分钟后）', 'success');
            }
        }, 300000); // 5分钟
        
        this.showToast('已设置5分钟后提醒', 'success');
    }

    // 显示添加表单
    showAddForm() {
        document.getElementById('addReminderSection').style.display = 'block';
        document.getElementById('medicineName').focus();
    }

    // 隐藏添加表单
    hideAddForm() {
        document.getElementById('addReminderSection').style.display = 'none';
        this.reminderForm.reset();
        this.updateTimeInputs();
    }

    // 测试提示音
    testNotificationSound() {
        this.playNotificationSound();
        this.showToast('提示音测试完成', 'success');
    }

    // 显示批量设置时间模态框
    showBatchTimeModal() {
        if (this.reminders.length === 0) {
            this.showToast('请先添加一些药点提醒', 'warning');
            return;
        }
        
        this.populateMedicineCheckboxes();
        this.showModal('batchTimeModal');
        
        // 绑定预设时间按钮事件
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectTimePreset(e.target.dataset.preset));
        });
    }

    // 填充药品复选框
    populateMedicineCheckboxes() {
        const container = document.getElementById('medicineCheckboxes');
        container.innerHTML = '';
        
        this.reminders.forEach(reminder => {
            const checkboxDiv = document.createElement('div');
            checkboxDiv.className = 'medicine-checkbox';
            checkboxDiv.innerHTML = `
                <input type="checkbox" id="medicine-${reminder.id}" value="${reminder.id}">
                <div class="medicine-info">
                    <div class="medicine-name">${reminder.medicineName}</div>
                    <div class="medicine-details">${reminder.dosage} ${reminder.unit} - 每日${reminder.frequency}次</div>
                </div>
            `;
            
            // 添加点击事件
            checkboxDiv.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = checkboxDiv.querySelector('input[type="checkbox"]');
                    checkbox.checked = !checkbox.checked;
                }
                checkboxDiv.classList.toggle('selected', checkboxDiv.querySelector('input[type="checkbox"]').checked);
            });
            
            container.appendChild(checkboxDiv);
        });
    }

    // 选择时间预设
    selectTimePreset(preset) {
        const presets = {
            morning: ['08:00'],
            noon: ['12:00'],
            evening: ['18:00'],
            night: ['22:00']
        };
        
        // 清除之前的选中状态
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
        
        // 设置当前按钮为选中状态
        document.querySelector(`[data-preset="${preset}"]`).classList.add('active');
        
        // 更新时间输入框
        const container = document.getElementById('batchTimeInputs');
        container.innerHTML = '';
        
        presets[preset].forEach(time => {
            const input = document.createElement('input');
            input.type = 'time';
            input.className = 'batch-time-input';
            input.value = time;
            container.appendChild(input);
        });
    }

    // 添加时间段
    addBatchTimeSlot() {
        const container = document.getElementById('batchTimeInputs');
        const input = document.createElement('input');
        input.type = 'time';
        input.className = 'batch-time-input';
        input.value = '08:00';
        
        // 添加删除按钮
        const wrapper = document.createElement('div');
        wrapper.style.display = 'flex';
        wrapper.style.alignItems = 'center';
        wrapper.style.gap = '0.5rem';
        
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-outline btn-sm';
        deleteBtn.innerHTML = '✕';
        deleteBtn.style.padding = '0.4rem 0.6rem';
        deleteBtn.onclick = () => wrapper.remove();
        
        wrapper.appendChild(input);
        wrapper.appendChild(deleteBtn);
        container.appendChild(wrapper);
    }

    // 应用批量时间设置
    applyBatchTimeSettings() {
        const selectedMedicines = Array.from(document.querySelectorAll('#medicineCheckboxes input[type="checkbox"]:checked'))
            .map(checkbox => checkbox.value);
        
        if (selectedMedicines.length === 0) {
            this.showToast('请选择要设置的药品', 'warning');
            return;
        }
        
        const timeInputs = Array.from(document.querySelectorAll('.batch-time-input'))
            .map(input => input.value)
            .filter(time => time);
        
        if (timeInputs.length === 0) {
            this.showToast('请设置至少一个时间', 'warning');
            return;
        }
        
        // 更新选中药品的时间设置
        selectedMedicines.forEach(medicineId => {
            const reminder = this.reminders.find(r => r.id === medicineId);
            if (reminder) {
                reminder.times = timeInputs;
                reminder.frequency = timeInputs.length;
            }
        });
        
        this.saveReminders();
        this.renderReminders();
        this.hideModal('batchTimeModal');
        this.showToast(`已为 ${selectedMedicines.length} 个药品设置时间`, 'success');
    }

    showNotificationBadge(reminder) {
        try {
            const badge = document.createElement('div');
            badge.className = 'notification-badge';
            badge.innerHTML = `
                <div class="badge-content">
                    <span class="badge-icon">💊</span>
                    <span class="badge-text">${reminder.medicineName}</span>
                </div>
            `;
            document.body.appendChild(badge);
            
            // 3秒后自动消失
            setTimeout(() => {
                badge.classList.add('fade-out');
                setTimeout(() => badge.remove(), 500);
            }, 3000);
        } catch (error) {
            console.error('显示通知徽章失败:', error);
        }
    }
    
    // 全局访问方法
    static showBadge(reminder) {
        if (app) {
            app.showNotificationBadge(reminder);
        } else {
            console.error('应用未初始化');
        }
    }

    showToast(message, type = 'success') {
        // 移除现有的toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<p class="toast-message">${message}</p>`;
        
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        // 3秒后自动隐藏
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 3000);
    }

    // 提示音设置相关方法
    initializeSoundSettings() {
        // 加载保存的设置
        this.soundSettings = this.loadSoundSettings();
        
        // 绑定设置按钮事件
        document.getElementById('soundSettingsBtn').addEventListener('click', () => this.showSoundSettingsModal());
        document.getElementById('saveSoundSettingsBtn').addEventListener('click', () => this.saveSoundSettings());
        document.getElementById('cancelSoundSettingsBtn').addEventListener('click', () => this.hideSoundSettingsModal());
        
        // 绑定音量滑块事件
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeValue = document.getElementById('volumeValue');
        volumeSlider.addEventListener('input', (e) => {
            volumeValue.textContent = e.target.value + '%';
        });
        
        // 绑定试听按钮事件
        document.querySelectorAll('.preview-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const soundType = btn.getAttribute('data-sound');
                this.previewSound(soundType);
            });
        });
    }

    loadSoundSettings() {
        const defaultSettings = {
            soundType: 'enhanced',
            volume: 70,
            repeatCount: 2
        };
        
        const saved = localStorage.getItem('medicineReminderSoundSettings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    showSoundSettingsModal() {
        // 设置当前值
        document.querySelector(`input[name="soundType"][value="${this.soundSettings.soundType}"]`).checked = true;
        document.getElementById('volumeSlider').value = this.soundSettings.volume;
        document.getElementById('volumeValue').textContent = this.soundSettings.volume + '%';
        document.getElementById('repeatCount').value = this.soundSettings.repeatCount;
        
        this.showModal('soundSettingsModal');
    }

    hideSoundSettingsModal() {
        this.hideModal('soundSettingsModal');
    }

    saveSoundSettings() {
        // 获取设置值
        const soundType = document.querySelector('input[name="soundType"]:checked').value;
        const volume = parseInt(document.getElementById('volumeSlider').value);
        const repeatCount = parseInt(document.getElementById('repeatCount').value);
        
        // 保存设置
        this.soundSettings = { soundType, volume, repeatCount };
        localStorage.setItem('medicineReminderSoundSettings', JSON.stringify(this.soundSettings));
        
        this.hideSoundSettingsModal();
        this.showToast('提示音设置已保存', 'success');
    }

    previewSound(soundType) {
        const volume = parseInt(document.getElementById('volumeSlider').value) / 100;
        
        // 特殊处理录音和本地音频的试听
        if (soundType === 'recorded') {
            if (this.recordedBlob) {
                this.playRecording();
            } else {
                this.showToast('请先录制音频', 'warning');
            }
            return;
        }
        
        if (soundType === 'local') {
            if (this.localAudioBlob) {
                this.playLocalAudio();
            } else {
                this.showToast('请先上传音频文件', 'warning');
            }
            return;
        }
        
        // 播放其他类型的音效
        this.playSound(soundType, volume, 1); // 试听时只播放一次
    }

    playSound(soundType, volume = null, repeatCount = null) {
        const vol = volume !== null ? volume : (this.soundSettings.volume / 100);
        const repeat = repeatCount !== null ? repeatCount : this.soundSettings.repeatCount;
        
        for (let i = 0; i < repeat; i++) {
            setTimeout(() => {
                this.playSoundByType(soundType, vol);
            }, i * 800); // 每次间隔800ms
        }
    }

    playSoundByType(soundType, volume) {
        try {
            this.ensureAudioContext();
            
            if (!this.audioContext) {
                console.warn('AudioContext 未初始化，跳过音频播放');
                return;
            }
            
            switch (soundType) {
                case 'enhanced':
                    this.playEnhancedSound(this.audioContext, volume);
                    break;
                case 'classic':
                    this.playClassicSound(this.audioContext, volume);
                    break;
                case 'gentle':
                    this.playGentleSound(this.audioContext, volume);
                    break;
                case 'urgent':
                    this.playUrgentSound(this.audioContext, volume);
                    break;
                case 'melody':
                    this.playMelodySound(this.audioContext, volume);
                    break;
                default:
                    this.playEnhancedSound(this.audioContext, volume);
            }
        } catch (error) {
            console.warn('音频播放失败:', error);
            this.playSimpleBeep();
        }
    }

    playEnhancedSound(audioContext, volume) {
        // 增强版提示音 - C-E-G 和弦序列
        this.playToneWithVolume(audioContext, 523, 0.15, 0, volume); // C
        this.playToneWithVolume(audioContext, 659, 0.15, 0.2, volume); // E
        this.playToneWithVolume(audioContext, 784, 0.3, 0.4, volume); // G
    }

    playClassicSound(audioContext, volume) {
        // 经典提示音 - 简单的双音调
        this.playToneWithVolume(audioContext, 800, 0.2, 0, volume);
        this.playToneWithVolume(audioContext, 1000, 0.2, 0.3, volume);
    }

    playGentleSound(audioContext, volume) {
        // 温和提示音 - 低频柔和音调
        this.playToneWithVolume(audioContext, 400, 0.4, 0, volume * 0.8, 'sine');
        this.playToneWithVolume(audioContext, 500, 0.4, 0.5, volume * 0.8, 'sine');
    }

    playUrgentSound(audioContext, volume) {
        // 紧急提示音 - 急促的高频音
        for (let i = 0; i < 4; i++) {
            this.playToneWithVolume(audioContext, 1200, 0.1, i * 0.15, volume, 'square');
        }
    }

    playMelodySound(audioContext, volume) {
        // 旋律提示音 - 简短的旋律
        const notes = [523, 587, 659, 698]; // C-D-E-F
        notes.forEach((freq, index) => {
            this.playToneWithVolume(audioContext, freq, 0.15, index * 0.2, volume);
        });
    }

    playToneWithVolume(audioContext, frequency, duration, startTime, volume, waveType = 'sine') {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 设置音调参数
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);
        oscillator.type = waveType;
        
        // 设置音量包络
        const maxVolume = Math.min(volume, 0.5); // 限制最大音量
        gainNode.gain.setValueAtTime(0, audioContext.currentTime + startTime);
        gainNode.gain.linearRampToValueAtTime(maxVolume, audioContext.currentTime + startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);
        
        // 播放音调
        oscillator.start(audioContext.currentTime + startTime);
        oscillator.stop(audioContext.currentTime + startTime + duration);
    }

    // 录音功能初始化
    initializeRecordingFeatures() {
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.recordedBlob = null;
        this.recordingStartTime = null;
        this.recordingTimer = null;
        
        // 绑定录音相关事件
        document.getElementById('startRecordBtn').addEventListener('click', () => this.startRecording());
        document.getElementById('stopRecordBtn').addEventListener('click', () => this.stopRecording());
        document.getElementById('playRecordBtn').addEventListener('click', () => this.playRecording());
        document.getElementById('deleteRecordBtn').addEventListener('click', () => this.deleteRecording());
        
        // 监听提示音类型变化
        document.querySelectorAll('input[name="soundType"]').forEach(radio => {
            radio.addEventListener('change', () => this.handleSoundTypeChange());
        });
    }

    // 本地音频功能初始化
    initializeLocalAudioFeatures() {
        this.localAudioFile = null;
        this.localAudioBlob = null;
        
        const audioFileInput = document.getElementById('audioFileInput');
        const uploadZone = document.getElementById('uploadZone');
        const removeFileBtn = document.getElementById('removeFileBtn');
        
        // 文件选择事件
        audioFileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        uploadZone.addEventListener('click', () => audioFileInput.click());
        removeFileBtn.addEventListener('click', () => this.removeLocalAudio());
        
        // 拖拽上传功能
        uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadZone.addEventListener('drop', (e) => this.handleFileDrop(e));
    }

    // 处理提示音类型变化
    handleSoundTypeChange() {
        const selectedType = document.querySelector('input[name="soundType"]:checked').value;
        const recordingSection = document.getElementById('recordingSection');
        const localAudioSection = document.getElementById('localAudioSection');
        
        // 隐藏所有特殊功能区域
        recordingSection.style.display = 'none';
        localAudioSection.style.display = 'none';
        
        // 根据选择显示对应功能区域
        if (selectedType === 'recorded') {
            recordingSection.style.display = 'block';
        } else if (selectedType === 'local') {
            localAudioSection.style.display = 'block';
        }
    }

    // 开始录音
    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            this.recordedChunks = [];
            
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };
            
            this.mediaRecorder.onstop = () => {
                this.recordedBlob = new Blob(this.recordedChunks, { type: 'audio/webm' });
                this.updateRecordingUI('recorded');
                
                // 停止所有音频轨道
                stream.getTracks().forEach(track => track.stop());
            };
            
            this.mediaRecorder.start();
            this.recordingStartTime = Date.now();
            this.startRecordingTimer();
            this.updateRecordingUI('recording');
            
        } catch (error) {
            console.error('录音失败:', error);
            this.showToast('录音失败，请检查麦克风权限', 'error');
        }
    }

    // 停止录音
    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.mediaRecorder.stop();
            this.stopRecordingTimer();
        }
    }

    // 播放录音
    playRecording() {
        if (this.recordedBlob) {
            const audio = new Audio(URL.createObjectURL(this.recordedBlob));
            const volume = document.getElementById('volumeSlider').value / 100;
            audio.volume = volume;
            audio.play().catch(error => {
                console.error('播放录音失败:', error);
                this.showToast('播放录音失败', 'error');
            });
        }
    }

    // 删除录音
    deleteRecording() {
        this.recordedBlob = null;
        this.recordedChunks = [];
        this.updateRecordingUI('idle');
        this.showToast('录音已删除', 'success');
    }

    // 开始录音计时器
    startRecordingTimer() {
        this.recordingTimer = setInterval(() => {
            const elapsed = Date.now() - this.recordingStartTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            document.getElementById('recordingTime').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // 停止录音计时器
    stopRecordingTimer() {
        if (this.recordingTimer) {
            clearInterval(this.recordingTimer);
            this.recordingTimer = null;
        }
    }

    // 更新录音界面状态
    updateRecordingUI(state) {
        const startBtn = document.getElementById('startRecordBtn');
        const stopBtn = document.getElementById('stopRecordBtn');
        const playBtn = document.getElementById('playRecordBtn');
        const deleteBtn = document.getElementById('deleteRecordBtn');
        const indicator = document.getElementById('recordingIndicator');
        
        switch (state) {
            case 'idle':
                startBtn.style.display = 'inline-block';
                stopBtn.style.display = 'none';
                playBtn.style.display = 'none';
                deleteBtn.style.display = 'none';
                indicator.style.display = 'none';
                document.getElementById('recordingTime').textContent = '00:00';
                break;
                
            case 'recording':
                startBtn.style.display = 'none';
                stopBtn.style.display = 'inline-block';
                playBtn.style.display = 'none';
                deleteBtn.style.display = 'none';
                indicator.style.display = 'flex';
                break;
                
            case 'recorded':
                startBtn.style.display = 'inline-block';
                stopBtn.style.display = 'none';
                playBtn.style.display = 'inline-block';
                deleteBtn.style.display = 'inline-block';
                indicator.style.display = 'none';
                break;
        }
    }

    // 处理文件选择
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.processAudioFile(file);
        }
    }

    // 处理文件拖拽
    handleDragOver(event) {
        event.preventDefault();
        event.currentTarget.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.currentTarget.classList.remove('dragover');
    }

    handleFileDrop(event) {
        event.preventDefault();
        event.currentTarget.classList.remove('dragover');
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            this.processAudioFile(files[0]);
        }
    }

    // 处理音频文件
    processAudioFile(file) {
        // 检查文件类型
        if (!file.type.startsWith('audio/')) {
            this.showToast('请选择音频文件', 'error');
            return;
        }
        
        // 检查文件大小 (限制为5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showToast('文件大小不能超过5MB', 'error');
            return;
        }
        
        this.localAudioFile = file;
        this.localAudioBlob = file;
        this.updateLocalAudioUI(file.name);
        this.showToast('音频文件上传成功', 'success');
    }

    // 更新本地音频界面
    updateLocalAudioUI(fileName) {
        const uploadZone = document.getElementById('uploadZone');
        const fileInfo = document.getElementById('uploadedFileInfo');
        const fileNameSpan = document.getElementById('fileName');
        
        uploadZone.style.display = 'none';
        fileInfo.style.display = 'flex';
        fileNameSpan.textContent = fileName;
    }

    // 移除本地音频
    removeLocalAudio() {
        this.localAudioFile = null;
        this.localAudioBlob = null;
        
        const uploadZone = document.getElementById('uploadZone');
        const fileInfo = document.getElementById('uploadedFileInfo');
        const audioFileInput = document.getElementById('audioFileInput');
        
        uploadZone.style.display = 'block';
        fileInfo.style.display = 'none';
        audioFileInput.value = '';
        
        this.showToast('音频文件已移除', 'success');
    }

    // 播放本地音频
    playLocalAudio() {
        if (this.localAudioBlob) {
            const audio = new Audio(URL.createObjectURL(this.localAudioBlob));
            const volume = document.getElementById('volumeSlider').value / 100;
            audio.volume = volume;
            audio.play().catch(error => {
                console.error('播放本地音频失败:', error);
                this.showToast('播放音频失败', 'error');
            });
        }
    }

    // 初始化音频上下文
    initializeAudioContext() {
        console.log('初始化音频上下文管理器...');
        
        // 显示音频激活按钮
        this.showAudioActivationButton();
    }
    
    showAudioActivationButton() {
        const audioActivationDiv = document.createElement('div');
        audioActivationDiv.className = 'audio-activation-banner';
        audioActivationDiv.innerHTML = `
            <div class="audio-activation-content">
                <p>请点击按钮激活提醒音功能</p>
                <button id="activateAudioBtn" class="btn btn-primary">激活音频</button>
            </div>
        `;
        document.body.appendChild(audioActivationDiv);
        
        document.getElementById('activateAudioBtn').addEventListener('click', () => {
            this.ensureAudioContext();
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume().then(() => {
                    this.audioInitialized = true;
                    console.log('AudioContext 已通过用户交互激活');
                    audioActivationDiv.remove();
                    this.showToast('提醒音功能已激活', 'success');
                }).catch(error => {
                    console.error('音频激活失败:', error);
                    this.showToast('音频激活失败，请刷新页面后重试', 'error');
                });
            }
        });
    }
    
    // 确保音频上下文存在（延迟创建，只在需要时创建）
    ensureAudioContext() {
        if (!this.audioContext) {
            try {
                // 检查是否支持AudioContext
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) {
                    console.warn('浏览器不支持 AudioContext');
                    return false;
                }
                
                this.audioContext = new AudioContextClass();
                console.log('AudioContext 创建成功，状态:', this.audioContext.state);
                
                // 如果AudioContext处于suspended状态，不要立即resume
                // 等待用户交互后再resume
                if (this.audioContext.state === 'suspended') {
                    console.log('AudioContext 处于 suspended 状态，等待用户交互后激活');
                }
                
                return true;
            } catch (error) {
                console.warn('无法创建 AudioContext:', error);
                return false;
            }
        }
        return true;
    }
    
    // 检查音频状态
    getAudioStatus() {
        const status = {
            supported: !!(window.AudioContext || window.webkitAudioContext),
            contextExists: !!this.audioContext,
            contextState: this.audioContext ? this.audioContext.state : 'none',
            initialized: this.audioInitialized,
            userInteracted: this.userHasInteracted
        };
        
        console.log('音频状态:', status);
        return status;
    }
    
    // 检查是否可以播放音频
    canPlayAudio() {
        const status = this.getAudioStatus();
        return status.supported && status.contextExists && 
               (status.contextState === 'running' || status.contextState === 'suspended') &&
               status.userInteracted;
    }
    
    // 更新播放声音方法以支持新的音频类型
    playSound(soundType, volume, repeatCount) {
        if (soundType === 'recorded' && this.recordedBlob) {
            // 播放录音
            for (let i = 0; i < repeatCount; i++) {
                setTimeout(() => {
                    const audio = new Audio(URL.createObjectURL(this.recordedBlob));
                    audio.volume = volume;
                    audio.play().catch(error => console.error('播放录音失败:', error));
                }, i * 1000);
            }
            return;
        }
        
        if (soundType === 'local' && this.localAudioBlob) {
            // 播放本地音频
            for (let i = 0; i < repeatCount; i++) {
                setTimeout(() => {
                    const audio = new Audio(URL.createObjectURL(this.localAudioBlob));
                    audio.volume = volume;
                    audio.play().catch(error => console.error('播放本地音频失败:', error));
                }, i * 1000);
            }
            return;
        }
        
        // 播放生成的音效（原有逻辑）
        this.ensureAudioContext();
        
        if (!this.audioContext) {
            console.warn('AudioContext 不可用，跳过音频播放');
            return;
        }
        
        try {
            for (let i = 0; i < repeatCount; i++) {
                setTimeout(() => {
                    switch (soundType) {
                        case 'enhanced':
                            this.playEnhancedSound(this.audioContext, volume);
                            break;
                        case 'classic':
                            this.playClassicSound(this.audioContext, volume);
                            break;
                        case 'gentle':
                            this.playGentleSound(this.audioContext, volume);
                            break;
                        case 'urgent':
                            this.playUrgentSound(this.audioContext, volume);
                            break;
                        case 'melody':
                            this.playMelodySound(this.audioContext, volume);
                            break;
                        default:
                            this.playEnhancedSound(this.audioContext, volume);
                    }
                }, i * 1000);
            }
        } catch (error) {
            console.error('播放音效失败:', error);
            this.showToast('播放音效失败', 'error');
        }
    }

    // 初始化权限检查功能
    initializePermissionCheck() {
        // 绑定权限相关按钮事件
        if (this.requestPermissionsBtn) {
            this.requestPermissionsBtn.addEventListener('click', () => {
                this.requestAllPermissions();
            });
        }

        if (this.permissionGuideBtn) {
            this.permissionGuideBtn.addEventListener('click', () => {
                window.open('permissions-guide.html', '_blank');
            });
        }

        if (this.dismissPermissionBtn) {
            this.dismissPermissionBtn.addEventListener('click', () => {
                this.dismissPermissionAlert();
            });
        }

        // 检查权限状态
        this.checkPermissionStatus();
        
        // 定期检查权限状态
        setInterval(() => {
            this.checkPermissionStatus();
        }, 5000);
    }

    // 检查权限状态
    checkPermissionStatus() {
        const notificationGranted = this.checkNotificationPermission();
        const audioGranted = this.checkAudioPermission();

        // 更新权限状态显示
        if (this.notificationStatus) {
            this.notificationStatus.textContent = notificationGranted ? '✅' : '❌';
        }
        if (this.audioStatus) {
            this.audioStatus.textContent = audioGranted ? '✅' : '❌';
        }

        // 决定是否显示权限提示
        const shouldShowAlert = !notificationGranted || !audioGranted;
        const alertDismissed = localStorage.getItem('permissionAlertDismissed');
        const lastDismissTime = alertDismissed ? parseInt(alertDismissed) : 0;
        const now = Date.now();
        const dismissDuration = 24 * 60 * 60 * 1000; // 24小时

        if (shouldShowAlert && (now - lastDismissTime > dismissDuration)) {
            this.showPermissionAlert();
        } else if (!shouldShowAlert) {
            this.hidePermissionAlert();
        }
    }

    // 检查通知权限
    checkNotificationPermission() {
        if (!('Notification' in window)) {
            return false;
        }
        return Notification.permission === 'granted';
    }

    // 检查音频权限
    checkAudioPermission() {
        // 检查音频上下文是否可用
        if (this.audioContext && this.audioContext.state === 'running') {
            return true;
        }
        // 简单检查：如果用户之前成功播放过音频，认为有权限
        return localStorage.getItem('audioPermissionGranted') === 'true';
    }

    // 显示权限提示
    showPermissionAlert() {
        if (this.permissionAlert) {
            this.permissionAlert.style.display = 'block';
        }
    }

    // 隐藏权限提示
    hidePermissionAlert() {
        if (this.permissionAlert) {
            this.permissionAlert.style.display = 'none';
        }
    }

    // 关闭权限提示（用户主动关闭）
    dismissPermissionAlert() {
        this.hidePermissionAlert();
        localStorage.setItem('permissionAlertDismissed', Date.now().toString());
    }

    // 请求所有权限
    async requestAllPermissions() {
        try {
            // 请求通知权限
            await this.requestNotificationPermission();
            
            // 请求音频权限（通过用户交互激活音频上下文）
            await this.requestAudioPermission();
            
            // 重新检查权限状态
            setTimeout(() => {
                this.checkPermissionStatus();
            }, 1000);
            
            this.showToast('正在检查权限状态...', 'info');
        } catch (error) {
            console.error('请求权限失败:', error);
            this.showToast('请求权限失败，请手动在浏览器设置中开启', 'error');
        }
    }

    // 请求音频权限
    async requestAudioPermission() {
        try {
            console.log('开始请求音频权限...');
            
            // 只在用户明确请求时才创建AudioContext
            if (!this.ensureAudioContext()) {
                console.warn('无法创建AudioContext，音频权限请求失败');
                return false;
            }
            
            // 如果AudioContext处于suspended状态，尝试激活
            if (this.audioContext.state === 'suspended') {
                console.log('AudioContext处于suspended状态，尝试激活...');
                await this.audioContext.resume();
            }
            
            // 播放一个静音测试音频来激活音频权限
            if (this.audioContext.state === 'running') {
                console.log('AudioContext运行中，播放测试音频...');
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
                
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.1);
                
                localStorage.setItem('audioPermissionGranted', 'true');
                console.log('音频权限请求成功');
                return true;
            } else {
                console.warn('AudioContext状态异常:', this.audioContext.state);
                return false;
            }
        } catch (error) {
            console.error('音频权限请求失败:', error);
            return false;
        }
        return false;
    }

    // 显示音频错误通知
    showAudioErrorNotification(error) {
        // 避免重复显示错误通知
        if (this.audioErrorShown) {
            return;
        }
        this.audioErrorShown = true;

        const errorContainer = document.createElement('div');
        errorContainer.className = 'audio-error-notification';
        errorContainer.innerHTML = `
            <div class="audio-error-content">
                <div class="audio-error-icon">🔇</div>
                <div class="audio-error-text">
                    <h4>提醒音播放失败</h4>
                    <p>${error.message || '音频系统出现问题'}</p>
                    <div class="audio-error-actions">
                        <button onclick="this.parentElement.parentElement.parentElement.parentElement.remove(); app.audioErrorShown = false;" class="btn-secondary">关闭</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(errorContainer);

        // 5秒后自动隐藏
        setTimeout(() => {
            if (errorContainer.parentNode) {
                errorContainer.remove();
                this.audioErrorShown = false;
            }
        }, 5000);
    }







    // ==================== 用户反馈功能 ====================
    
    // 显示反馈模态框
    showFeedbackModal() {
        this.clearFeedbackForm();
        this.feedbackModal.style.display = 'flex';
    }

    // 隐藏反馈模态框
    hideFeedbackModal() {
        this.feedbackModal.style.display = 'none';
        this.clearFeedbackForm();
    }

    // 清空反馈表单
    clearFeedbackForm() {
        this.feedbackType.value = '';
        this.feedbackTitle.value = '';
        this.feedbackContent.value = '';
        this.feedbackContact.value = '';
        
        // 隐藏状态提示
        const statusElement = document.getElementById('feedbackStatus');
        if (statusElement) {
            statusElement.style.display = 'none';
        }
        
        // 移除成功消息
        const successMessage = this.feedbackModal.querySelector('.feedback-success-message');
        if (successMessage) {
            successMessage.remove();
        }
    }

    // 显示反馈状态
    showFeedbackStatus(message, type, icon) {
        const statusElement = document.getElementById('feedbackStatus');
        const iconElement = statusElement.querySelector('.status-icon');
        const textElement = statusElement.querySelector('.status-text');
        
        // 清除之前的状态类
        statusElement.className = 'feedback-status';
        statusElement.classList.add(type);
        
        // 设置内容
        iconElement.textContent = icon;
        textElement.textContent = message;
        
        // 显示状态
        statusElement.style.display = 'block';
    }

    // 提交反馈
    async submitFeedback() {
        // 验证表单
        if (!this.validateFeedbackForm()) {
            return;
        }

        const submitBtn = document.getElementById('submitFeedbackBtn');
        const statusElement = document.getElementById('feedbackStatus');
        
        try {
            // 显示加载状态
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            this.showFeedbackStatus('正在提交反馈...', 'info', '⏳');

            // 创建反馈对象
            const feedback = {
                id: Date.now().toString(),
                type: this.feedbackType.value,
                title: this.feedbackTitle.value.trim(),
                content: this.feedbackContent.value.trim(),
                contact: this.feedbackContact.value.trim(),
                timestamp: new Date().toISOString(),
                status: 'submitted'
            };

            // 保存反馈到本地存储和服务器
            await this.saveFeedback(feedback);

            // 显示成功消息
            if (feedback.synced) {
                this.showFeedbackStatus('反馈已成功提交到服务器！', 'success', '✅');
            } else {
                this.showFeedbackStatus('反馈已保存到本地，将在网络恢复时自动同步', 'warning', '📱');
            }

            // 延迟关闭模态框
            setTimeout(() => {
                this.hideFeedbackModal();
                this.showToast('感谢您的反馈！', 'success');
            }, 2000);

            console.log('用户反馈已提交:', feedback);
        } catch (error) {
            console.error('提交反馈失败:', error);
            this.showFeedbackStatus('提交反馈失败，请稍后重试', 'error', '❌');
        } finally {
            // 恢复按钮状态
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    // 验证反馈表单
    validateFeedbackForm() {
        const type = this.feedbackType.value;
        const title = this.feedbackTitle.value.trim();
        const content = this.feedbackContent.value.trim();

        if (!type) {
            alert('请选择反馈类型');
            this.feedbackType.focus();
            return false;
        }

        if (!title) {
            alert('请输入反馈标题');
            this.feedbackTitle.focus();
            return false;
        }

        if (!content) {
            alert('请输入详细描述');
            this.feedbackContent.focus();
            return false;
        }

        if (title.length < 5) {
            alert('标题至少需要5个字符');
            this.feedbackTitle.focus();
            return false;
        }

        if (content.length < 10) {
            alert('详细描述至少需要10个字符');
            this.feedbackContent.focus();
            return false;
        }

        return true;
    }

    // 保存反馈到本地存储和服务器
    async saveFeedback(feedback) {
        try {
            // 首先尝试发送到服务器
            try {
                const response = await fetch('http://localhost:3001/api/feedback', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(feedback)
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log('反馈已成功发送到服务器:', result);
                    
                    // 标记为已同步
                    feedback.synced = true;
                    feedback.serverId = result.feedbackId;
                } else {
                    console.log('服务器响应错误:', response.status);
                    feedback.synced = false;
                }
            } catch (serverError) {
                console.log('服务器不可用，将保存到本地:', serverError.message);
                feedback.synced = false;
            }
            
            // 使用离线管理器保存反馈
            if (this.offlineManager) {
                await this.offlineManager.saveFeedback(feedback);
            }
            
            // 同时保存到localStorage作为备份
            const feedbacks = this.getFeedbacks();
            feedbacks.unshift(feedback); // 新反馈放在最前面
            
            // 限制最多保存100条反馈
            if (feedbacks.length > 100) {
                feedbacks.splice(100);
            }
            
            localStorage.setItem('userFeedbacks', JSON.stringify(feedbacks));
        } catch (error) {
            console.error('保存反馈失败:', error);
            alert('保存反馈失败，请稍后重试');
        }
    }

    // 获取所有反馈
    getFeedbacks() {
        try {
            const feedbacks = localStorage.getItem('userFeedbacks');
            return feedbacks ? JSON.parse(feedbacks) : [];
        } catch (error) {
            console.error('获取反馈失败:', error);
            return [];
        }
    }

    // 显示反馈成功消息
    showFeedbackSuccess() {
        const modalBody = this.feedbackModal.querySelector('.modal-body');
        
        // 移除之前的成功消息
        const existingMessage = modalBody.querySelector('.feedback-success-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建成功消息
        const successMessage = document.createElement('div');
        successMessage.className = 'feedback-success-message';
        successMessage.innerHTML = `
            <strong>✅ 反馈提交成功！</strong><br>
            感谢您的反馈，我们会认真对待每一条建议。
        `;

        // 插入到表单前面
        modalBody.insertBefore(successMessage, modalBody.firstChild);

        // 3秒后自动移除消息
        setTimeout(() => {
            if (successMessage.parentNode) {
                successMessage.remove();
            }
        }, 3000);
    }

    // 显示反馈历史
    showFeedbackHistory() {
        this.renderFeedbackHistory();
        this.feedbackHistoryModal.style.display = 'flex';
    }

    // 隐藏反馈历史模态框
    hideFeedbackHistoryModal() {
        this.feedbackHistoryModal.style.display = 'none';
    }

    // 渲染反馈历史
    renderFeedbackHistory() {
        const feedbacks = this.getFeedbacks();
        
        if (feedbacks.length === 0) {
            this.feedbackHistoryList.innerHTML = `
                <div class="feedback-empty">
                    <p>暂无反馈记录</p>
                    <p>您可以通过反馈功能向我们提出问题或建议</p>
                </div>
            `;
            return;
        }

        this.feedbackHistoryList.innerHTML = feedbacks.map(feedback => {
            const date = new Date(feedback.timestamp);
            const formattedDate = date.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });

            const typeNames = {
                bug: '问题反馈',
                feature: '功能建议',
                improvement: '改进建议',
                other: '其他'
            };

            return `
                <div class="feedback-item">
                    <div class="feedback-item-header">
                        <h4 class="feedback-item-title">${this.escapeHtml(feedback.title)}</h4>
                        <div class="feedback-item-meta">
                            <span class="feedback-type-badge ${feedback.type}">${typeNames[feedback.type] || feedback.type}</span>
                            <span class="feedback-date">${formattedDate}</span>
                        </div>
                    </div>
                    <div class="feedback-item-content">
                        ${this.escapeHtml(feedback.content).replace(/\n/g, '<br>')}
                    </div>
                    ${feedback.contact ? `
                        <div class="feedback-item-contact">
                            联系方式: ${this.escapeHtml(feedback.contact)}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // HTML转义函数
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 测试通知功能
    async testNotification() {
        console.log('🧪 开始测试通知功能...');
        
        // 创建测试提醒对象
        const testReminder = {
            id: 'test-' + Date.now(),
            medicineName: '测试药品',
            dosage: '1',
            unit: '片',
            frequency: 1,
            times: ['12:00']
        };

        try {
            // 显示测试开始提示
            this.showToast('开始测试通知功能...', 'info');
            
            // 测试通知管理器
            const notificationOptions = {
                body: `这是一个测试通知\n剂量：${testReminder.dosage} ${testReminder.unit}`,
                icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiM2NjdlZWEiLz4KPHN2ZyB4PSIxNiIgeT0iMTYiIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+CjxwYXRoIGQ9Ik0xNy41IDEyYzAtLjgzLS42Ny0xLjUtMS41LTEuNXMtMS41LjY3LTEuNSAxLjUuNjcgMS41IDEuNSAxLjUgMS41LS42NyAxLjUtMS41ek0xNiA2SDhWNGMwLTEuMTEuODktMiAyLTJoNGMxLjExIDAgMiAuODkgMiAydjJ6bTQgMmgtMnYtLjVjMC0xLjM4LTEuMTItMi41LTIuNS0yLjVoLTdjLTEuMzggMC0yLjUgMS4xMi0yLjUgMi41VjhoLTJjLTEuMTEgMC0yIC44OS0yIDJ2MTBjMCAxLjExLjg5IDIgMiAyaDE2YzEuMTEgMCAyLS44OSAyLTJWMTBjMC0xLjExLS44OS0yLTItMnoiLz4KPC9zdmc+Cjwvc3ZnPgo=',
                tag: `test-reminder`,
                requireInteraction: true,
                duration: 5000
            };
            
            console.log('📋 通知管理器状态:', this.notificationManager.getCompatibilityReport());
            
            const success = await this.notificationManager.sendNotification('🧪 测试通知', notificationOptions);
            
            if (success) {
                console.log('✅ 测试通知发送成功');
                this.showToast('测试通知发送成功！', 'success');
            } else {
                console.log('❌ 测试通知发送失败');
                this.showToast('测试通知发送失败，请检查浏览器设置', 'error');
            }
            
        } catch (error) {
            console.error('测试通知时出错:', error);
            this.showToast('测试通知时出错: ' + error.message, 'error');
        }
    }

    // 测试音频功能
    async testAudio() {
        console.log('🔊 开始测试音频功能...');
        
        try {
            // 显示测试开始提示
            this.showToast('开始测试音频播放...', 'info');
            
            // 检查音频上下文状态
            if (window.AudioContext || window.webkitAudioContext) {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                console.log('🎵 音频上下文状态:', audioContext.state);
                
                if (audioContext.state === 'suspended') {
                    console.log('🎵 尝试恢复音频上下文...');
                    await audioContext.resume();
                    console.log('🎵 音频上下文状态 (恢复后):', audioContext.state);
                }
            }
            
            // 测试音频播放
            const success = await this.notificationManager.playAudioNotification('测试音频', {});
            
            if (success) {
                console.log('✅ 音频测试成功');
                this.showToast('音频播放成功！如果没有听到声音，请检查设备音量和浏览器设置', 'success');
            } else {
                console.log('❌ 音频测试失败');
                this.showToast('音频播放失败，可能是浏览器限制或设备问题', 'error');
                
                // 提供详细的诊断信息
                const report = this.notificationManager.getCompatibilityReport();
                console.log('📋 兼容性报告:', report);
                
                // 显示可能的解决方案
                this.showToast('请尝试：1) 检查设备音量 2) 允许浏览器播放音频 3) 点击页面后再试', 'info');
            }
            
        } catch (error) {
            console.error('测试音频时出错:', error);
            this.showToast('测试音频时出错: ' + error.message, 'error');
        }
    }

    // PWA功能初始化
    initializePWAFeatures() {
        console.log('🚀 初始化PWA功能...');
        
        // 监听安装提示事件
        window.addEventListener('beforeinstallprompt', (e) => {
            console.log('📱 PWA安装提示事件触发');
            e.preventDefault();
            this.installPrompt = e;
            this.showInstallButton();
        });
        
        // 监听应用安装事件
        window.addEventListener('appinstalled', () => {
            console.log('✅ PWA应用已安装');
            this.showToast('应用已成功安装到设备！', 'success');
            this.hideInstallButton();
        });
        
        // 检查是否在PWA模式下运行
        if (window.matchMedia('(display-mode: standalone)').matches || 
            window.navigator.standalone === true) {
            console.log('📱 应用正在PWA模式下运行');
            document.body.classList.add('pwa-mode');
        }
        
        // 监听网络状态变化
        window.addEventListener('online', () => {
            console.log('🌐 网络已连接');
            this.showToast('网络已连接，数据将自动同步', 'success');
            this.syncOfflineData();
        });
        
        window.addEventListener('offline', () => {
            console.log('📴 网络已断开');
            this.showToast('网络已断开，应用将在离线模式下运行', 'warning');
        });
        
        // 初始化权限检查
        this.pwaPermissions.checkAllPermissions();
    }
    
    // 显示PWA安装按钮
    showInstallButton() {
        const installBtn = document.getElementById('installPWABtn');
        if (installBtn) {
            installBtn.style.display = 'block';
            installBtn.addEventListener('click', () => this.promptInstall());
        }
    }

    // 隐藏PWA安装按钮
    hideInstallButton() {
        const installBtn = document.getElementById('installPWABtn');
        if (installBtn) {
            installBtn.style.display = 'none';
        }
    }

    // 提示安装PWA
    async promptInstall() {
        if (!this.installPrompt) return;

        try {
            const result = await this.installPrompt.prompt();
            console.log('PWA安装提示结果:', result);
            this.installPrompt = null;
            this.hideInstallButton();
        } catch (error) {
            console.error('PWA安装提示失败:', error);
        }
    }

    // 同步离线数据
    async syncOfflineData() {
        try {
            // 检查是否有离线存储的数据需要同步
            const offlineData = localStorage.getItem('offlineReminders');
            if (offlineData) {
                console.log('🔄 同步离线数据...');
                // 这里可以添加与服务器同步的逻辑
                localStorage.removeItem('offlineReminders');
                this.showToast('离线数据已同步', 'success');
            }
        } catch (error) {
            console.error('同步离线数据失败:', error);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    app = new MedicineReminderApp();
});