const CACHE_NAME = 'coop-pos-v2';   // เปลี่ยนเวอร์ชัน เพื่อให้เบราว์เซอร์ล้างแคชเก่า

const urlsToCache = [
    './',
    './index.html',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap',
    'https://cdn.jsdelivr.net/npm/sweetalert2@11',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js',
    'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js'
];

// โดเมนที่ต้องคุยกับเซิร์ฟเวอร์จริงเสมอ ห้าม Service Worker ยุ่ง
const BYPASS_HOSTS = [
    'script.google.com',
    'script.googleusercontent.com',
    'firestore.googleapis.com',
    'identitytoolkit.googleapis.com',
    'securetoken.googleapis.com',
    'www.googleapis.com',
    'firebaseinstallations.googleapis.com'
];

// ติดตั้ง: เก็บทีละไฟล์ ถ้าไฟล์ไหนโหลดไม่ได้ก็ข้าม ไม่ล้มทั้งชุด
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.all(
                urlsToCache.map((url) =>
                    cache.add(url).catch((err) => console.warn('แคชไม่สำเร็จ:', url, err))
                )
            )
        )
    );
});

// เปิดใช้งาน: ลบแคชเวอร์ชันเก่าทิ้ง
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// ดึงข้อมูล: เน็ตก่อน ถ้าหลุดค่อยใช้แคช
self.addEventListener('fetch', (event) => {
    const req = event.request;
    const url = new URL(req.url);

    // ไม่ใช่ GET (เช่น POST ไป Sheets) หรือเป็นโดเมนที่ต้องคุยกับเซิร์ฟเวอร์จริง → ปล่อยผ่าน
    if (req.method !== 'GET') return;
    if (BYPASS_HOSTS.includes(url.hostname)) return;

    event.respondWith(
        fetch(req)
            .then((res) => {
                // อัปเดตแคชเงียบๆ เมื่อโหลดสำเร็จ (เฉพาะคำขอที่ตอบกลับปกติ)
                if (res && res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
                }
                return res;
            })
            .catch(() =>
                caches.match(req).then((cached) => {
                    if (cached) return cached;
                    // เปิดหน้าเว็บตอนออฟไลน์ → ส่งหน้าหลักให้
                    if (req.mode === 'navigate') {
                        return caches.match('./index.html').then((page) =>
                            page || new Response('ออฟไลน์', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
                        );
                    }
                    // ต้องคืน Response เสมอ ห้ามคืน undefined
                    return new Response('', { status: 503, statusText: 'Offline' });
                })
            )
    );
});
