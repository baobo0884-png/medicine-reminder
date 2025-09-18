const CACHE_NAME = 'medicine-reminder-v2.0';
const STATIC_CACHE = 'static-v2.0';
const DYNAMIC_CACHE = 'dynamic-v2.0';
const DATA_CACHE = 'data-v2.0';

// 静态资源列表
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/styles.css',
  '/app.js',
  '/manifest.json',
  '/pwa-permissions.js',
  '/notification-compatibility.js',
  '/offline-manager.js',
  '/icons/app-icon.svg',
  '/www/index.html',
  '/www/style.css',
  '/www/app.js',
  '/www/manifest.json',
  '/www/icons/app-icon.svg'
];

// 动态缓存的URL模式
const DYNAMIC_CACHE_PATTERNS = [
  /^https:\/\/fonts\.googleapis\.com/,
  /^https:\/\/fonts\.gstatic\.com/,
  /^https:\/\/cdnjs\.cloudflare\.com/
];

// 数据API的URL模式
const DATA_CACHE_PATTERNS = [
  /\/api\//,
  /\/feedback/
];

// Service Worker安装事件
self.addEventListener('install', (event) => {
  console.log('Service Worker 安装中...');
  
  event.waitUntil(
    Promise.all([
      // 缓存静态资源
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('缓存静态资源...');
        return cache.addAll(STATIC_ASSETS.map(url => {
          return new Request(url, { cache: 'reload' });
        }));
      }),
      
      // 跳过等待，立即激活
      self.skipWaiting()
    ])
  );
});

// Service Worker激活事件
self.addEventListener('activate', (event) => {
  console.log('Service Worker 激活中...');
  
  event.waitUntil(
    Promise.all([
      // 清理旧缓存
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== DATA_CACHE) {
              console.log('删除旧缓存:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // 立即控制所有客户端
      self.clients.claim()
    ])
  );
});

// 网络请求拦截
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // 跳过非HTTP请求
  if (!request.url.startsWith('http')) {
    return;
  }
  
  // 跳过Chrome扩展请求
  if (url.protocol === 'chrome-extension:') {
    return;
  }
  
  // 静态资源缓存策略：缓存优先
  if (isStaticAsset(request)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }
  
  // 数据API缓存策略：网络优先
  if (isDataRequest(request)) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }
  
  // 动态资源缓存策略：网络优先，缓存备用
  if (isDynamicAsset(request)) {
    event.respondWith(networkFirst(request, DYNAMIC_CACHE));
    return;
  }
  
  // 离线页面处理
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match('/index.html');
      })
    );
    return;
  }
  
  // 默认策略：网络优先
  event.respondWith(networkFirst(request, DYNAMIC_CACHE));
});

// 后台同步事件
self.addEventListener('sync', (event) => {
  console.log('后台同步事件:', event.tag);
  
  if (event.tag === 'background-sync-reminders') {
    event.waitUntil(syncReminders());
  }
  
  if (event.tag === 'background-sync-feedback') {
    event.waitUntil(syncFeedback());
  }
});

// 推送通知事件
self.addEventListener('push', (event) => {
  console.log('收到推送消息:', event);
  
  const options = {
    body: event.data ? event.data.text() : '您有新的服药提醒',
    icon: '/icons/app-icon.svg',
    badge: '/icons/app-icon.svg',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'confirm',
        title: '已服药',
        icon: '/icons/check.svg'
      },
      {
        action: 'snooze',
        title: '稍后提醒',
        icon: '/icons/snooze.svg'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('药点提醒', options)
  );
});

// 通知点击事件
self.addEventListener('notificationclick', (event) => {
  console.log('通知点击事件:', event);
  
  event.notification.close();
  
  if (event.action === 'confirm') {
    // 处理确认服药
    event.waitUntil(handleMedicationConfirm(event.notification.data));
  } else if (event.action === 'snooze') {
    // 处理稍后提醒
    event.waitUntil(handleMedicationSnooze(event.notification.data));
  } else {
    // 打开应用
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// 缓存策略函数

// 缓存优先策略
async function cacheFirst(request, cacheName) {
  try {
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      // 后台更新缓存
      fetch(request).then(response => {
        if (response.ok) {
          cache.put(request, response.clone());
        }
      }).catch(() => {});
      
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
    
  } catch (error) {
    console.error('缓存优先策略失败:', error);
    return new Response('离线状态，资源不可用', { status: 503 });
  }
}

// 网络优先策略
async function networkFirst(request, cacheName) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
    
  } catch (error) {
    console.log('网络请求失败，尝试缓存:', request.url);
    
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // 返回离线页面或默认响应
    if (request.destination === 'document') {
      return caches.match('/index.html');
    }
    
    return new Response('离线状态，资源不可用', { 
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// 判断是否为静态资源
function isStaticAsset(request) {
  const url = new URL(request.url);
  return STATIC_ASSETS.some(asset => url.pathname === asset || url.pathname.endsWith(asset));
}

// 判断是否为数据请求
function isDataRequest(request) {
  const url = new URL(request.url);
  return DATA_CACHE_PATTERNS.some(pattern => pattern.test(url.href));
}

// 判断是否为动态资源
function isDynamicAsset(request) {
  const url = new URL(request.url);
  return DYNAMIC_CACHE_PATTERNS.some(pattern => pattern.test(url.href));
}

// 同步提醒数据
async function syncReminders() {
  try {
    console.log('同步提醒数据...');
    // 这里可以实现与服务器同步提醒数据的逻辑
    return Promise.resolve();
  } catch (error) {
    console.error('同步提醒数据失败:', error);
    throw error;
  }
}

// 同步反馈数据
async function syncFeedback() {
  try {
    console.log('同步反馈数据...');
    // 这里可以实现与服务器同步反馈数据的逻辑
    return Promise.resolve();
  } catch (error) {
    console.error('同步反馈数据失败:', error);
    throw error;
  }
}

// 处理服药确认
async function handleMedicationConfirm(data) {
  try {
    console.log('处理服药确认:', data);
    // 这里可以实现服药确认的逻辑
    return Promise.resolve();
  } catch (error) {
    console.error('处理服药确认失败:', error);
  }
}

// 处理稍后提醒
async function handleMedicationSnooze(data) {
  try {
    console.log('处理稍后提醒:', data);
    // 这里可以实现稍后提醒的逻辑
    return Promise.resolve();
  } catch (error) {
    console.error('处理稍后提醒失败:', error);
  }
}