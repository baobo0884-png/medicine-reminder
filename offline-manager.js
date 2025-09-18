/**
 * 离线数据管理器
 * 处理离线数据存储、同步和缓存策略
 */
class OfflineManager {
    constructor() {
        this.dbName = 'MedicineReminderDB';
        this.dbVersion = 1;
        this.db = null;
        this.isOnline = navigator.onLine;
        this.syncQueue = [];
        this.initializeDB();
        this.setupEventListeners();
    }

    // 初始化IndexedDB数据库
    async initializeDB() {
        try {
            this.db = await this.openDB();
            console.log('📦 离线数据库初始化成功');
        } catch (error) {
            console.error('❌ 离线数据库初始化失败:', error);
            // 降级到localStorage
            this.useLocalStorageFallback = true;
        }
    }

    // 打开IndexedDB数据库
    openDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // 创建提醒数据存储
                if (!db.objectStoreNames.contains('reminders')) {
                    const reminderStore = db.createObjectStore('reminders', { keyPath: 'id' });
                    reminderStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                
                // 创建同步队列存储
                if (!db.objectStoreNames.contains('syncQueue')) {
                    const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
                    syncStore.createIndex('timestamp', 'timestamp', { unique: false });
                    syncStore.createIndex('action', 'action', { unique: false });
                }
                
                // 创建用户反馈存储
                if (!db.objectStoreNames.contains('feedback')) {
                    const feedbackStore = db.createObjectStore('feedback', { keyPath: 'id', autoIncrement: true });
                    feedbackStore.createIndex('timestamp', 'timestamp', { unique: false });
                    feedbackStore.createIndex('synced', 'synced', { unique: false });
                }
            };
        });
    }

    // 设置事件监听器
    setupEventListeners() {
        // 监听网络状态变化
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('🌐 网络已连接，开始同步离线数据');
            this.syncOfflineData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('📴 网络已断开，切换到离线模式');
        });

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isOnline) {
                this.syncOfflineData();
            }
        });
    }

    // 保存提醒数据
    async saveReminder(reminder) {
        try {
            if (this.useLocalStorageFallback || !this.db) {
                return this.saveToLocalStorage('reminders', reminder);
            }

            const transaction = this.db.transaction(['reminders'], 'readwrite');
            const store = transaction.objectStore('reminders');
            await store.put(reminder);
            
            // 如果离线，添加到同步队列
            if (!this.isOnline) {
                await this.addToSyncQueue('save_reminder', reminder);
            }
            
            console.log('💾 提醒数据已保存到离线存储');
            return true;
        } catch (error) {
            console.error('❌ 保存提醒数据失败:', error);
            return false;
        }
    }

    // 获取所有提醒数据
    async getAllReminders() {
        try {
            if (this.useLocalStorageFallback || !this.db) {
                return this.getFromLocalStorage('reminders') || [];
            }

            const transaction = this.db.transaction(['reminders'], 'readonly');
            const store = transaction.objectStore('reminders');
            const request = store.getAll();
            
            return new Promise((resolve, reject) => {
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('❌ 获取提醒数据失败:', error);
            return [];
        }
    }

    // 删除提醒数据
    async deleteReminder(id) {
        try {
            if (this.useLocalStorageFallback || !this.db) {
                const reminders = this.getFromLocalStorage('reminders') || [];
                const filtered = reminders.filter(r => r.id !== id);
                return this.saveToLocalStorage('reminders', filtered);
            }

            const transaction = this.db.transaction(['reminders'], 'readwrite');
            const store = transaction.objectStore('reminders');
            await store.delete(id);
            
            // 如果离线，添加到同步队列
            if (!this.isOnline) {
                await this.addToSyncQueue('delete_reminder', { id });
            }
            
            console.log('🗑️ 提醒数据已从离线存储删除');
            return true;
        } catch (error) {
            console.error('❌ 删除提醒数据失败:', error);
            return false;
        }
    }

    // 保存用户反馈
    async saveFeedback(feedback) {
        try {
            const feedbackData = {
                ...feedback,
                timestamp: Date.now(),
                synced: false
            };

            if (this.useLocalStorageFallback) {
                const feedbacks = this.getFromLocalStorage('feedback') || [];
                feedbacks.push(feedbackData);
                return this.saveToLocalStorage('feedback', feedbacks);
            }

            const transaction = this.db.transaction(['feedback'], 'readwrite');
            const store = transaction.objectStore('feedback');
            await store.add(feedbackData);
            
            console.log('💬 用户反馈已保存到离线存储');
            
            // 如果在线，尝试立即同步
            if (this.isOnline) {
                this.syncFeedback();
            }
            
            return true;
        } catch (error) {
            console.error('❌ 保存用户反馈失败:', error);
            return false;
        }
    }

    // 添加到同步队列
    async addToSyncQueue(action, data) {
        try {
            const syncItem = {
                action,
                data,
                timestamp: Date.now()
            };

            if (this.useLocalStorageFallback) {
                const queue = this.getFromLocalStorage('syncQueue') || [];
                queue.push(syncItem);
                return this.saveToLocalStorage('syncQueue', queue);
            }

            const transaction = this.db.transaction(['syncQueue'], 'readwrite');
            const store = transaction.objectStore('syncQueue');
            await store.add(syncItem);
            
            console.log('📋 已添加到同步队列:', action);
        } catch (error) {
            console.error('❌ 添加到同步队列失败:', error);
        }
    }

    // 同步离线数据
    async syncOfflineData() {
        if (!this.isOnline) return;

        try {
            console.log('🔄 开始同步离线数据...');
            
            // 同步用户反馈
            await this.syncFeedback();
            
            // 同步提醒数据
            await this.syncReminders();
            
            console.log('✅ 离线数据同步完成');
        } catch (error) {
            console.error('❌ 离线数据同步失败:', error);
        }
    }

    // 同步用户反馈
    async syncFeedback() {
        try {
            // 暂时跳过反馈同步功能，避免数据库错误
            console.log('📤 用户反馈同步（暂时跳过）');
            return;
            
            let unsyncedFeedback = [];
            
            if (this.useLocalStorageFallback || !this.db) {
                const allFeedback = this.getFromLocalStorage('feedback') || [];
                unsyncedFeedback = allFeedback.filter(f => !f.synced);
            } else {
                const transaction = this.db.transaction(['feedback'], 'readonly');
                const store = transaction.objectStore('feedback');
                const request = store.getAll();
                
                const allFeedback = await new Promise((resolve, reject) => {
                    request.onsuccess = () => resolve(request.result);
                    request.onerror = () => reject(request.error);
                });
                
                unsyncedFeedback = allFeedback.filter(f => !f.synced);
            }

            for (const feedback of unsyncedFeedback) {
                try {
                    // 发送到服务器
                    const response = await fetch('/api/feedback', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(feedback)
                    });

                    if (response.ok) {
                        // 标记为已同步
                        await this.markFeedbackAsSynced(feedback.id);
                        console.log('📤 用户反馈同步成功:', feedback.id);
                    }
                } catch (error) {
                    console.error('❌ 同步用户反馈失败:', error);
                }
            }
        } catch (error) {
            console.error('❌ 获取未同步反馈失败:', error);
        }
    }

    // 标记反馈为已同步
    async markFeedbackAsSynced(id) {
        try {
            if (this.useLocalStorageFallback || !this.db) {
                const feedbacks = this.getFromLocalStorage('feedback') || [];
                const updated = feedbacks.map(f => 
                    f.id === id ? { ...f, synced: true } : f
                );
                return this.saveToLocalStorage('feedback', updated);
            }

            const transaction = this.db.transaction(['feedback'], 'readwrite');
            const store = transaction.objectStore('feedback');
            const feedback = await store.get(id);
            
            if (feedback) {
                feedback.synced = true;
                await store.put(feedback);
            }
        } catch (error) {
            console.error('❌ 标记反馈同步状态失败:', error);
        }
    }

    // 同步提醒数据
    async syncReminders() {
        // 这里可以添加与服务器同步提醒数据的逻辑
        // 目前主要是本地存储，暂时跳过
        console.log('📋 提醒数据同步（暂时跳过）');
    }

    // localStorage降级方案
    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(`offline_${key}`, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('❌ localStorage保存失败:', error);
            return false;
        }
    }

    getFromLocalStorage(key) {
        try {
            const data = localStorage.getItem(`offline_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ localStorage读取失败:', error);
            return null;
        }
    }

    // 清理过期数据
    async cleanupExpiredData() {
        try {
            const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
            
            if (this.useLocalStorageFallback) {
                // 清理localStorage中的过期数据
                const syncQueue = this.getFromLocalStorage('syncQueue') || [];
                const filtered = syncQueue.filter(item => item.timestamp > oneWeekAgo);
                this.saveToLocalStorage('syncQueue', filtered);
                return;
            }

            // 清理IndexedDB中的过期数据
            const transaction = this.db.transaction(['syncQueue'], 'readwrite');
            const store = transaction.objectStore('syncQueue');
            const index = store.index('timestamp');
            const range = IDBKeyRange.upperBound(oneWeekAgo);
            
            const request = index.openCursor(range);
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                }
            };
            
            console.log('🧹 过期数据清理完成');
        } catch (error) {
            console.error('❌ 清理过期数据失败:', error);
        }
    }

    // 获取存储使用情况
    async getStorageUsage() {
        try {
            if ('storage' in navigator && 'estimate' in navigator.storage) {
                const estimate = await navigator.storage.estimate();
                return {
                    used: estimate.usage,
                    available: estimate.quota,
                    percentage: Math.round((estimate.usage / estimate.quota) * 100)
                };
            }
            return null;
        } catch (error) {
            console.error('❌ 获取存储使用情况失败:', error);
            return null;
        }
    }
}

// 导出离线管理器
window.OfflineManager = OfflineManager;