const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const FEEDBACK_FILE = path.join(__dirname, 'feedback-data.json');

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 确保反馈数据文件存在
async function ensureFeedbackFile() {
    try {
        await fs.access(FEEDBACK_FILE);
    } catch (error) {
        await fs.writeFile(FEEDBACK_FILE, JSON.stringify([]));
    }
}

// 读取反馈数据
async function readFeedbacks() {
    try {
        const data = await fs.readFile(FEEDBACK_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('读取反馈数据失败:', error);
        return [];
    }
}

// 写入反馈数据
async function writeFeedbacks(feedbacks) {
    try {
        await fs.writeFile(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2));
        return true;
    } catch (error) {
        console.error('写入反馈数据失败:', error);
        return false;
    }
}

// API路由

// 提交反馈
app.post('/api/feedback', async (req, res) => {
    try {
        const { type, title, content, contact, userAgent, timestamp } = req.body;
        
        // 验证必填字段
        if (!type || !title || !content) {
            return res.status(400).json({
                success: false,
                message: '缺少必填字段'
            });
        }

        const feedback = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type,
            title: title.trim(),
            content: content.trim(),
            contact: contact ? contact.trim() : '',
            userAgent: userAgent || '',
            timestamp: timestamp || new Date().toISOString(),
            status: 'new',
            adminNotes: '',
            createdAt: new Date().toISOString()
        };

        const feedbacks = await readFeedbacks();
        feedbacks.unshift(feedback); // 新反馈放在最前面
        
        const success = await writeFeedbacks(feedbacks);
        
        if (success) {
            console.log('📝 新反馈已收到:', {
                id: feedback.id,
                type: feedback.type,
                title: feedback.title
            });
            
            res.json({
                success: true,
                message: '反馈提交成功',
                feedbackId: feedback.id
            });
        } else {
            res.status(500).json({
                success: false,
                message: '保存反馈失败'
            });
        }
    } catch (error) {
        console.error('提交反馈时出错:', error);
        res.status(500).json({
            success: false,
            message: '服务器内部错误'
        });
    }
});

// 获取所有反馈（管理员接口）
app.get('/api/admin/feedbacks', async (req, res) => {
    try {
        const { page = 1, limit = 20, status, type } = req.query;
        let feedbacks = await readFeedbacks();
        
        // 过滤
        if (status && status !== 'all') {
            feedbacks = feedbacks.filter(f => f.status === status);
        }
        if (type && type !== 'all') {
            feedbacks = feedbacks.filter(f => f.type === type);
        }
        
        // 分页
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedFeedbacks = feedbacks.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: {
                feedbacks: paginatedFeedbacks,
                total: feedbacks.length,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(feedbacks.length / limit)
            }
        });
    } catch (error) {
        console.error('获取反馈列表时出错:', error);
        res.status(500).json({
            success: false,
            message: '获取反馈列表失败'
        });
    }
});

// 更新反馈状态（管理员接口）
app.put('/api/admin/feedback/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;
        
        const feedbacks = await readFeedbacks();
        const feedbackIndex = feedbacks.findIndex(f => f.id === id);
        
        if (feedbackIndex === -1) {
            return res.status(404).json({
                success: false,
                message: '反馈不存在'
            });
        }
        
        if (status) feedbacks[feedbackIndex].status = status;
        if (adminNotes !== undefined) feedbacks[feedbackIndex].adminNotes = adminNotes;
        feedbacks[feedbackIndex].updatedAt = new Date().toISOString();
        
        const success = await writeFeedbacks(feedbacks);
        
        if (success) {
            res.json({
                success: true,
                message: '反馈更新成功',
                feedback: feedbacks[feedbackIndex]
            });
        } else {
            res.status(500).json({
                success: false,
                message: '更新反馈失败'
            });
        }
    } catch (error) {
        console.error('更新反馈时出错:', error);
        res.status(500).json({
            success: false,
            message: '服务器内部错误'
        });
    }
});

// 获取反馈统计（管理员接口）
app.get('/api/admin/stats', async (req, res) => {
    try {
        const feedbacks = await readFeedbacks();
        
        const stats = {
            total: feedbacks.length,
            new: feedbacks.filter(f => f.status === 'new').length,
            processing: feedbacks.filter(f => f.status === 'processing').length,
            resolved: feedbacks.filter(f => f.status === 'resolved').length,
            closed: feedbacks.filter(f => f.status === 'closed').length,
            byType: {
                bug: feedbacks.filter(f => f.type === 'bug').length,
                feature: feedbacks.filter(f => f.type === 'feature').length,
                improvement: feedbacks.filter(f => f.type === 'improvement').length,
                other: feedbacks.filter(f => f.type === 'other').length
            }
        };
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('获取统计数据时出错:', error);
        res.status(500).json({
            success: false,
            message: '获取统计数据失败'
        });
    }
});

// 管理员界面
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// 启动服务器
async function startServer() {
    await ensureFeedbackFile();
    
    app.listen(PORT, () => {
        console.log(`🚀 反馈后台服务器已启动`);
        console.log(`📊 管理界面: http://localhost:${PORT}/admin`);
        console.log(`🔗 API地址: http://localhost:${PORT}/api`);
    });
}

startServer().catch(console.error);