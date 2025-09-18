class MedicineReminderApp {
    constructor() {
        this.reminders = [];
        this.editingId = null;
        this.pendingReminder = null;
        this.audioContext = null;
        this.audioInitialized = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadReminders();
        this.updateTimeInputs();
        this.requestNotificationPermission();
        this.startNotificationCheck();
        this.initializeSoundSettings();
        this.initializeRecordingFeatures();
        this.initializeLocalAudioFeatures();
        this.initializeAudioContext();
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
    }

    bindEvents() {
        // 表单事件
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.frequencySelect.addEventListener('change', () => this.updateTimeInputs());
        this.cancelBtn.addEventListener('click', () => this.cancelEdit());
        
        // 工具栏按钮事件
        document.getElementById('addMedicineBtn').addEventListener('click', () => this.showAddForm());
        document.getElementById('batchSetTimeBtn').addEventListener('click', () => this.showBatchTimeModal());
        document.getElementById('feedbackBtn').addEventListener('click', () => this.showFeedbackModal());
        document.getElementById('cancelAddBtn').addEventListener('click', () => this.hideAddForm());
        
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
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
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

    saveReminders() {
        try {
            localStorage.setItem('medicineReminders', JSON.stringify(this.reminders));
        } catch (error) {
            console.error('保存提醒失败:', error);
            this.showToast('保存失败，请检查存储空间', 'error');
        }
    }

    loadReminders() {
        try {
            const data = localStorage.getItem('medicineReminders');
            this.reminders = data ? JSON.parse(data) : [];
            this.renderReminders();
        } catch (error) {
            console.error('加载提醒失败:', error);
            this.reminders = [];
            this.showToast('加载提醒失败', 'error');
        }
    }

    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            this.showToast('您的浏览器不支持通知功能', 'error');
            return;
        }
        
        // 如果已经授予权限，直接返回
        if (Notification.permission === 'granted') {
            return;
        }
        
        // 如果被拒绝过，显示更友好的提示
        if (Notification.permission === 'denied') {
            const shouldRetry = confirm('您之前拒绝了通知权限，这将导致无法收到服药提醒。\n\n是否前往浏览器设置重新开启权限？');
            if (shouldRetry) {
                this.showToast('请在浏览器设置中开启通知权限后刷新页面', 'info');
            }
            return;
        }
        
        // 首次请求或未决定时
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            this.showToast('通知权限已开启，您将收到服药提醒', 'success');
        } else if (permission === 'denied') {
            this.showToast('您已拒绝通知权限，将无法收到服药提醒', 'error');
        }
    }
    
    // 添加主动请求通知权限的按钮方法
    requestPermissionManually() {
        this.requestNotificationPermission();
    }

    startNotificationCheck() {
        // 每分钟检查一次（生产环境推荐）
        setInterval(() => {
            this.checkNotifications();
        }, 60000);
        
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
        }, 60000);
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

    sendNotification(reminder) {
        console.log('🔔 发送通知:', reminder.medicineName);
        
        // 播放提示音
        try {
            this.playNotificationSound();
            console.log('🔊 提示音播放成功');
        } catch (error) {
            console.error('🔊 提示音播放失败:', error);
        }
        
        let notification = null;
        try {
            notification = new Notification('药点提醒', {
                body: `该服用 ${reminder.medicineName} 了\n剂量：${reminder.dosage} ${reminder.unit}`,
                icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiM2NjdlZWEiLz4KPHN2ZyB4PSIxNiIgeT0iMTYiIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+CjxwYXRoIGQ9Ik0xNy41IDEyYzAtLjgzLS42Ny0xLjUtMS41LTEuNXMtMS41LjY3LTEuNSAxLjUuNjcgMS41IDEuNSAxLjUgMS41LS42NyAxLjUtMS41ek0xNiA2SDhWNGMwLTEuMTEuODktMiAyLTJoNGMxLjExIDAgMiAuODkgMiAydjJ6bTQgMmgtMnYtLjVjMC0xLjM4LTEuMTItMi41LTIuNS0yLjVoLTdjLTEuMzggMC0yLjUgMS4xMi0yLjUgMi41VjhoLTJjLTEuMTEgMC0yIC44OS0yIDJ2MTBjMCAxLjExLjg5IDIgMiAyaDE2YzEuMTEgMCAyLS44OSAyLTJWMTBjMC0xLjExLS44OS0yLTItMnoiLz4KPC9zdmc+Cjwvc3ZnPgo=',
                tag: `reminder-${reminder.id}`,
                requireInteraction: true,
                silent: false
            });
            console.log('✅ 通知创建成功');
            
            // 点击通知时的处理
            notification.onclick = () => {
                window.focus();
                this.showReminderModal(reminder);
                notification.close();
            };
            
            // 10秒后自动关闭通知
            setTimeout(() => {
                if (notification) {
                    notification.close();
                }
            }, 10000);
            
        } catch (error) {
            console.error('❌ 创建通知失败:', error);
        }
    }

    playNotificationSound() {
        // 确保音频上下文已初始化
        this.ensureAudioContext();
        
        // 使用用户选择的提示音设置
        if (this.soundSettings) {
            this.playSound(this.soundSettings.soundType);
        } else {
            // 如果设置未加载，使用默认的增强版提示音
            this.playEnhancedBeepSound();
        }
    }

    playEnhancedBeepSound() {
        try {
            this.ensureAudioContext();
            
            if (!this.audioContext) {
                console.warn('AudioContext 不可用，跳过音频播放');
                return;
            }
            
            // 播放一个更丰富的提示音序列
            this.playTone(this.audioContext, 800, 0.15, 0); // 第一个音调
            this.playTone(this.audioContext, 1000, 0.15, 0.2); // 第二个音调
            this.playTone(this.audioContext, 800, 0.3, 0.4); // 第三个音调（更长）
            
            console.log('提示音播放成功');
            
        } catch (error) {
            console.warn('提示音播放失败:', error);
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

    playSimpleBeep() {
        try {
            this.ensureAudioContext();
            
            if (!this.audioContext) {
                console.warn('AudioContext 不可用，跳过音频播放');
                return;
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
            
        } catch (error) {
            console.error('所有音频播放方案都失败了:', error);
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
        // 添加用户交互监听器来初始化音频上下文
        const initAudio = () => {
            if (!this.audioInitialized) {
                this.ensureAudioContext();
                if (this.audioContext && this.audioContext.state === 'suspended') {
                    this.audioContext.resume().then(() => {
                        this.audioInitialized = true;
                        console.log('AudioContext 已激活');
                    }).catch(error => {
                        console.warn('AudioContext 激活失败:', error);
                        // 失败后重置初始化状态，允许下次交互重试
                        this.audioInitialized = false;
                    });
                }
            }
        };
        
        // 监听各种用户交互事件（移除once:true，允许多次尝试）
        ['click', 'touchstart', 'keydown'].forEach(eventType => {
            document.addEventListener(eventType, initAudio);
        });
    }
    
    // 确保音频上下文存在
    ensureAudioContext() {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (error) {
                console.warn('无法创建 AudioContext:', error);
            }
        }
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

    // 反馈功能方法
    showFeedbackModal() {
        const feedbackModal = document.getElementById('feedbackModal');
        if (feedbackModal) {
            feedbackModal.classList.add('show');
            
            // 绑定提交按钮事件（如果还没绑定）
            const submitBtn = document.getElementById('submitFeedbackBtn');
            const cancelBtn = document.getElementById('cancelFeedbackBtn');
            
            if (submitBtn && !submitBtn.hasAttribute('data-bound')) {
                submitBtn.addEventListener('click', () => this.submitFeedback());
                submitBtn.setAttribute('data-bound', 'true');
            }
            
            if (cancelBtn && !cancelBtn.hasAttribute('data-bound')) {
                cancelBtn.addEventListener('click', () => this.hideFeedbackModal());
                cancelBtn.setAttribute('data-bound', 'true');
            }
        }
    }

    hideFeedbackModal() {
        const feedbackModal = document.getElementById('feedbackModal');
        if (feedbackModal) {
            feedbackModal.classList.remove('show');
            // 清空表单
            const form = feedbackModal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    async submitFeedback() {
        const feedbackType = document.getElementById('feedbackType')?.value;
        const feedbackContent = document.getElementById('feedbackContent')?.value;
        const contactInfo = document.getElementById('contactInfo')?.value;

        if (!feedbackContent || feedbackContent.trim() === '') {
            this.showToast('请填写反馈内容', 'error');
            return;
        }

        const feedbackData = {
            type: feedbackType || 'general',
            content: feedbackContent.trim(),
            contact: contactInfo?.trim() || '',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        try {
            // 发送到后台服务器
            const response = await fetch('http://localhost:3001/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(feedbackData)
            });

            if (response.ok) {
                this.showToast('反馈提交成功，感谢您的建议！', 'success');
                this.hideFeedbackModal();
            } else {
                throw new Error('服务器响应错误');
            }
        } catch (error) {
            console.error('提交反馈失败:', error);
            // 如果后台服务器不可用，保存到本地存储
            this.saveFeedbackLocally(feedbackData);
            this.showToast('反馈已保存到本地，将在服务器可用时同步', 'warning');
            this.hideFeedbackModal();
        }
    }

    saveFeedbackLocally(feedbackData) {
        try {
            const localFeedbacks = JSON.parse(localStorage.getItem('localFeedbacks') || '[]');
            localFeedbacks.push(feedbackData);
            localStorage.setItem('localFeedbacks', JSON.stringify(localFeedbacks));
        } catch (error) {
            console.error('保存本地反馈失败:', error);
        }
    }

    // 尝试同步本地反馈到服务器
    async syncLocalFeedbacks() {
        try {
            const localFeedbacks = JSON.parse(localStorage.getItem('localFeedbacks') || '[]');
            if (localFeedbacks.length === 0) return;

            for (const feedback of localFeedbacks) {
                try {
                    const response = await fetch('http://localhost:3001/api/feedback', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(feedback)
                    });

                    if (response.ok) {
                        // 同步成功，从本地删除
                        const updatedFeedbacks = localFeedbacks.filter(f => f.timestamp !== feedback.timestamp);
                        localStorage.setItem('localFeedbacks', JSON.stringify(updatedFeedbacks));
                    }
                } catch (error) {
                    console.error('同步反馈失败:', error);
                    break; // 如果一个失败，停止同步其他的
                }
            }
        } catch (error) {
            console.error('同步本地反馈失败:', error);
        }
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MedicineReminderApp();
});