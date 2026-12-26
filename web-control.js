(function initWebControlClient() {
    const scriptEl = document.currentScript;
    const SITE_KEY = (scriptEl && scriptEl.getAttribute('data-site')) || 'pos'; // 'pos' | 'eservice'
    const LOGO_URL = 'https://www.banhadsompan.ac.th/_files_school/86101511/data/86101511_0_20240629-000624.png';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyAYaXrrNOCRbC7uDVc4tXHMDQcSiwswxoo",
        authDomain: "school-cooperative-system.firebaseapp.com",
        projectId: "school-cooperative-system",
        storageBucket: "school-cooperative-system.firebasestorage.app",
        messagingSenderId: "383328934393",
        appId: "1:383328934393:web:0a326b1e0098b7d6cf4528"
    };

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function injectStyles() {
        if (document.getElementById('bhsp-wc-style')) return;
        const style = document.createElement('style');
        style.id = 'bhsp-wc-style';
        style.textContent = `
            #bhsp-maint-overlay {
                position: fixed; inset: 0; z-index: 999999;
                background: linear-gradient(160deg, #F1F5F9 0%, #E2E8F0 100%);
                color: #0F172A; font-family: 'Kanit', sans-serif;
                display: flex; align-items: center; justify-content: center; padding: 20px;
                overflow-y: auto;
            }
            .bhsp-maint-card {
                width: 100%; max-width: 480px; background: #FFFFFF;
                border: 1px solid #E2E8F0; border-radius: 24px;
                padding: 36px 32px; text-align: center;
                box-shadow: 0 24px 60px rgba(15, 23, 42, 0.12);
            }
            .bhsp-maint-logo { height: 78px; margin-bottom: 14px; }
            .bhsp-maint-badge {
                display: inline-flex; align-items: center; gap: 6px;
                padding: 5px 14px; border-radius: 999px; font-size: 0.82rem; font-weight: 500;
                background: #FEF3C7; color: #B45309; border: 1px solid #FDE68A; margin-bottom: 14px;
            }
            .bhsp-maint-title { font-size: 1.5rem; font-weight: 600; margin-bottom: 10px; line-height: 1.35; }
            .bhsp-maint-msg { font-size: 0.96rem; color: #475569; line-height: 1.7; white-space: pre-line; margin-bottom: 18px; }
            .bhsp-maint-eta {
                background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px;
                padding: 14px; margin-bottom: 20px;
            }
            .bhsp-maint-eta-lbl { font-size: 0.8rem; color: #64748B; margin-bottom: 4px; }
            .bhsp-maint-eta-time { font-size: 1.05rem; font-weight: 600; color: #2563EB; }
            .bhsp-maint-countdown { font-size: 0.88rem; color: #059669; font-weight: 500; margin-top: 4px; }
            .bhsp-maint-btn {
                padding: 11px 24px; border-radius: 11px; border: none;
                background: #2563EB; color: #FFFFFF; font-family: 'Kanit', sans-serif;
                font-size: 0.95rem; font-weight: 500; cursor: pointer;
            }
            .bhsp-maint-btn:hover { background: #1D4ED8; }
            .bhsp-maint-foot { margin-top: 20px; font-size: 0.78rem; color: #94A3B8; }

            #bhsp-wc-banner {
                position: fixed; top: 0; left: 0; right: 0; z-index: 10500;
                padding: 10px 44px 10px 18px; font-family: 'Kanit', sans-serif;
                font-size: 0.9rem; display: flex; align-items: center; justify-content: center;
                gap: 10px; flex-wrap: wrap; text-align: center;
                box-shadow: 0 4px 16px rgba(15, 23, 42, 0.14);
            }
            #bhsp-wc-banner.tone-info { background: #1E40AF; color: #FFFFFF; }
            #bhsp-wc-banner.tone-warning { background: #D97706; color: #FFFFFF; }
            #bhsp-wc-banner.tone-danger { background: #B91C1C; color: #FFFFFF; }
            #bhsp-wc-banner.tone-success { background: #047857; color: #FFFFFF; }
            #bhsp-wc-banner a {
                background: rgba(255,255,255,0.2); color: #FFFFFF; text-decoration: none;
                padding: 3px 11px; border-radius: 999px; font-size: 0.82rem; font-weight: 500;
            }
            #bhsp-wc-banner a:hover { background: rgba(255,255,255,0.32); }
            .bhsp-wc-close {
                position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
                background: rgba(255,255,255,0.18); border: none; color: #FFFFFF;
                width: 26px; height: 26px; border-radius: 50%; cursor: pointer; font-size: 0.9rem;
            }

            #bhsp-wc-popup {
                position: fixed; inset: 0; z-index: 10600;
                background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px);
                display: flex; align-items: center; justify-content: center; padding: 18px;
                font-family: 'Kanit', sans-serif;
            }
            .bhsp-wc-popup-box {
                width: 100%; max-width: 440px; background: #FFFFFF; color: #0F172A;
                border-radius: 20px; padding: 28px 26px 24px; text-align: center;
                border: 1px solid #E2E8F0; box-shadow: 0 24px 60px rgba(0,0,0,0.28);
            }
            .bhsp-wc-popup-box h3 { font-size: 1.28rem; margin-bottom: 10px; }
            .bhsp-wc-popup-box p { font-size: 0.94rem; color: #475569; line-height: 1.7; white-space: pre-line; margin-bottom: 20px; }
            .bhsp-wc-popup-box button {
                width: 100%; padding: 11px; border-radius: 11px; border: none;
                background: #2563EB; color: #FFFFFF; font-family: 'Kanit', sans-serif;
                font-size: 0.96rem; font-weight: 500; cursor: pointer;
            }

            #bhsp-preview-pill {
                position: fixed; bottom: 16px; left: 16px; z-index: 10700;
                background: #0F172A; color: #FDE68A; border: 1px solid #F59E0B;
                padding: 7px 14px; border-radius: 999px; font-family: 'Kanit', sans-serif;
                font-size: 0.8rem; display: flex; align-items: center; gap: 8px;
                box-shadow: 0 8px 20px rgba(0,0,0,0.3);
            }
            #bhsp-preview-pill button {
                background: rgba(255,255,255,0.14); color: #FFFFFF; border: none;
                border-radius: 999px; padding: 2px 9px; cursor: pointer; font-family: 'Kanit', sans-serif; font-size: 0.76rem;
            }

            @media (prefers-color-scheme: dark) {
                #bhsp-maint-overlay { background: linear-gradient(160deg, #090E1A 0%, #111827 100%); color: #F1F5F9; }
                .bhsp-maint-card, .bhsp-wc-popup-box { background: #161F30; border-color: #293548; color: #F1F5F9; }
                .bhsp-maint-msg, .bhsp-wc-popup-box p { color: #CBD5E1; }
                .bhsp-maint-eta { background: #0F172A; border-color: #334155; }
                .bhsp-maint-eta-time { color: #60A5FA; }
                .bhsp-maint-badge { background: rgba(245,158,11,0.16); color: #FCD34D; border-color: rgba(251,191,36,0.35); }
            }
        `;
        document.head.appendChild(style);
    }

    let countdownTimer = null;

    function formatThaiDateTime(isoStr) {
        if (!isoStr) return '';
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return isoStr;
        return d.toLocaleString('th-TH', {
            day: 'numeric', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }) + ' น.';
    }

    function renderMaintenance(m) {
        if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
        const existing = document.getElementById('bhsp-maint-overlay');
        const pill = document.getElementById('bhsp-preview-pill');

        const isMaintOn = Boolean(
            m && (m.all || (SITE_KEY === 'pos' && m.pos) || (SITE_KEY === 'eservice' && m.eservice))
        );

        // เช็กรหัสลับเข้าทดสอบสำหรับผู้ดูแล (?preview=รหัสลับ)
        const urlKey = new URLSearchParams(window.location.search).get('preview');
        if (urlKey) { try { sessionStorage.setItem('bhsp_preview_key', urlKey); } catch (e) {} }
        const savedKey = (() => { try { return sessionStorage.getItem('bhsp_preview_key') || ''; } catch (e) { return ''; } })();
        const isBypassed = Boolean(isMaintOn && m.previewKey && savedKey === m.previewKey);

        if (isBypassed) {
            if (existing) existing.remove();
            document.documentElement.style.overflow = '';
            if (!pill) {
                const p = document.createElement('div');
                p.id = 'bhsp-preview-pill';
                p.innerHTML = `<span>🛠️ โหมดผู้ดูแล (เว็บกำลังปิดปรับปรุง)</span><button type="button">ออก</button>`;
                p.querySelector('button').onclick = () => {
                    try { sessionStorage.removeItem('bhsp_preview_key'); } catch (e) {}
                    const cleanUrl = window.location.pathname;
                    window.location.replace(cleanUrl);
                };
                document.body.appendChild(p);
            }
            return;
        } else if (pill) {
            pill.remove();
        }

        if (!isMaintOn) {
            if (existing) existing.remove();
            document.documentElement.style.overflow = '';
            return;
        }

        const overlay = existing || document.createElement('div');
        overlay.id = 'bhsp-maint-overlay';
        const etaHtml = m.until ? `
            <div class="bhsp-maint-eta">
                <div class="bhsp-maint-eta-lbl">คาดว่าจะกลับมาเปิดให้บริการ</div>
                <div class="bhsp-maint-eta-time">${esc(formatThaiDateTime(m.until))}</div>
                <div class="bhsp-maint-countdown" id="bhsp-maint-cd"></div>
            </div>
        ` : '';

        overlay.innerHTML = `
            <div class="bhsp-maint-card">
                <img class="bhsp-maint-logo" src="${LOGO_URL}" alt="โลโก้โรงเรียนบ้านหาดส้มแป้น">
                <div><span class="bhsp-maint-badge">🛠️ ปิดปรับปรุงระบบชั่วคราว</span></div>
                <h1 class="bhsp-maint-title">${esc(m.title || 'ระบบกำลังอยู่ในระหว่างการปรับปรุง')}</h1>
                <p class="bhsp-maint-msg">${esc(m.message || 'ขออภัยในความไม่สะดวก ระบบกำลังอัปเดตเพื่อพัฒนาประสิทธิภาพการให้บริการ กรุณากลับมาใช้งานใหม่ในภายหลัง')}</p>
                ${etaHtml}
                <button type="button" class="bhsp-maint-btn" onclick="location.reload()">ตรวจสอบสถานะอีกครั้ง</button>
                <div class="bhsp-maint-foot">สหกรณ์โรงเรียนบ้านหาดส้มแป้น</div>
            </div>
        `;

        if (!existing) document.body.appendChild(overlay);
        document.documentElement.style.overflow = 'hidden';

        if (m.until) {
            const targetTs = new Date(m.until).getTime();
            const updateCd = () => {
                const cdEl = document.getElementById('bhsp-maint-cd');
                if (!cdEl || isNaN(targetTs)) return;
                const diff = targetTs - Date.now();
                if (diff <= 0) {
                    cdEl.textContent = 'ใกล้พร้อมใช้งานแล้ว กรุณากดตรวจสอบสถานะอีกครั้ง';
                    return;
                }
                const hrs = Math.floor(diff / 3600000);
                const mins = Math.floor((diff % 3600000) / 60000);
                const secs = Math.floor((diff % 60000) / 1000);
                cdEl.textContent = `เหลือเวลาอีกประมาณ ${hrs > 0 ? hrs + ' ชม. ' : ''}${mins} นาที ${secs} วินาที`;
            };
            updateCd();
            countdownTimer = setInterval(updateCd, 1000);
        }
    }

    function matchesTarget(target) {
        return !target || target === 'all' || target === SITE_KEY;
    }

    function renderBanner(b) {
        const existing = document.getElementById('bhsp-wc-banner');
        const dismissedId = (() => { try { return sessionStorage.getItem('bhsp_banner_closed') || ''; } catch (e) { return ''; } })();
        if (!b || !b.enabled || !b.text || !matchesTarget(b.target) || dismissedId === (b.id || b.text)) {
            if (existing) existing.remove();
            return;
        }
        const el = existing || document.createElement('div');
        el.id = 'bhsp-wc-banner';
        el.className = 'tone-' + (b.tone || 'info');
        const linkHtml = (b.linkUrl && /^https?:\/\//i.test(b.linkUrl))
            ? `<a href="${esc(b.linkUrl)}" target="_blank" rel="noopener">${esc(b.linkLabel || 'ดูเพิ่มเติม')}</a>`
            : '';
        el.innerHTML = `<span>${esc(b.text)}</span>${linkHtml}<button type="button" class="bhsp-wc-close" aria-label="ปิด">✕</button>`;
        el.querySelector('.bhsp-wc-close').onclick = () => {
            try { sessionStorage.setItem('bhsp_banner_closed', b.id || b.text); } catch (e) {}
            el.remove();
        };
        if (!existing) document.body.appendChild(el);
    }

    function renderPopup(p) {
        const existing = document.getElementById('bhsp-wc-popup');
        const seenId = (() => { try { return localStorage.getItem('bhsp_popup_seen_' + SITE_KEY) || ''; } catch (e) { return ''; } })();
        if (!p || !p.enabled || !p.message || !matchesTarget(p.target) || (p.id && seenId === p.id)) {
            if (existing) existing.remove();
            return;
        }
        if (existing) return;
        const el = document.createElement('div');
        el.id = 'bhsp-wc-popup';
        el.innerHTML = `
            <div class="bhsp-wc-popup-box" role="dialog" aria-modal="true">
                <h3>${esc(p.title || 'ประกาศจากสหกรณ์โรงเรียน')}</h3>
                <p>${esc(p.message)}</p>
                <button type="button">รับทราบ</button>
            </div>
        `;
        el.querySelector('button').onclick = () => {
            if (p.id) { try { localStorage.setItem('bhsp_popup_seen_' + SITE_KEY, p.id); } catch (e) {} }
            el.remove();
        };
        document.body.appendChild(el);
    }

    async function handleVersionSync(remoteVersion) {
        if (!remoteVersion) return;
        const key = 'bhsp_app_ver_' + SITE_KEY;
        let localVer = '';
        try { localVer = localStorage.getItem(key) || ''; } catch (e) {}

        if (!localVer) {
            try { localStorage.setItem(key, String(remoteVersion)); } catch (e) {}
            return;
        }
        if (String(remoteVersion) !== localVer) {
            try { localStorage.setItem(key, String(remoteVersion)); } catch (e) {}
            try {
                if ('caches' in window) {
                    const names = await caches.keys();
                    await Promise.all(names.map(n => caches.delete(n)));
                }
                if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map(r => r.update()));
                }
            } catch (e) {}
            window.location.reload();
        }
    }

    function applyPosControls(ctrl) {
        if (SITE_KEY !== 'pos' || !ctrl) return;
        const lockQuick = Boolean(ctrl.lockQuickPos);
        document.querySelectorAll('.login-btn-quick, #btn-open-quick-from-classic').forEach(el => {
            el.style.display = lockQuick ? 'none' : '';
        });
    }

        const CACHE_KEY = 'bhsp_wc_maint_cache_' + SITE_KEY;

    function startListener() {
        if (typeof firebase === 'undefined' || !firebase.firestore) return;
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        injectStyles();

        // แสดงหน้าปิดปรับปรุงทันทีจากสถานะล่าสุด (กันหน้าล็อกอินแวบขึ้นมาระหว่างรอ Firebase)
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
            if (cached) renderMaintenance(cached);
        } catch (e) {}

        const fs = firebase.firestore();
        fs.collection('settings').doc('web_control').onSnapshot((doc) => {
            if (!doc.exists) return;
            const d = doc.data() || {};
            const maint = d.maintenance || {};
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(maint)); } catch (e) {}

            handleVersionSync(d.appVersion);
            renderMaintenance(maint);
            renderBanner(d.banner || {});
            renderPopup(d.popup || {});
            applyPosControls(d.controls || {});
        }, (err) => {
            console.warn('WebControl listener:', err.code || err.message);
        });
    }

    // ทำงานทันทีเมื่อโหลดสคริปต์ถึงท้าย <body> ไม่ต้องรอโหลดรูป/ฟอนต์ทั้งหน้า
    if (document.body) {
        startListener();
    } else {
        document.addEventListener('DOMContentLoaded', startListener);
    }
})();
