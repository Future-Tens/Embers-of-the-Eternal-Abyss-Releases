// 首頁：向 GitHub 查詢最新的 Release，顯示版本號並把下載按鈕換成檔案的直接連結
// 查不到 (還沒有 Release、網路錯誤、超過 API 次數限制) 時維持原本的「前往下載頁面」
const REPO = 'Future-Tens/Embers-of-the-Eternal-Abyss-Releases';

function formatDate(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

function formatSize(bytes) {
    return `${(bytes / 1024 / 1024).toFixed(0)} MB`;
}

async function loadLatestRelease() {
    const labels = document.querySelectorAll('[data-latest-label]');
    try {
        const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
        if (res.status === 404) {
            labels.forEach(el => el.textContent = '即將推出');
            return;
        }
        if (!res.ok) throw new Error(res.status);
        const release = await res.json();
        labels.forEach(el => el.textContent = `最新版本 ${release.tag_name}（${formatDate(release.published_at)}）`);

        // .apk 給 Android；.exe 或 .zip 給 Windows
        const patterns = { apk: /\.apk$/i, exe: /\.(exe|zip)$/i };
        document.querySelectorAll('[data-download]').forEach(btn => {
            const asset = release.assets.find(a => patterns[btn.dataset.download].test(a.name));
            if (asset) {
                btn.href = asset.browser_download_url;
                btn.textContent = `下載 ${release.tag_name}（${formatSize(asset.size)}）`;
            }
        });
    } catch (e) {
        labels.forEach(el => el.textContent = '');
    }
}

loadLatestRelease();

// 遊戲截圖輪播：左右按鈕、圓點、旁邊的說明清單都能切換；每 5 秒自動換下一張，滑鼠移上去或觸碰後暫停
function setupGallery(root) {
    const track = root.querySelector('[data-track]');
    const slides = [...track.children];
    const items = [...root.querySelectorAll('[data-list] li')];
    const dotBox = root.querySelector('[data-dots]');
    const dots = slides.map((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'gallery-dot';
        dot.setAttribute('aria-label', `第 ${i + 1} 張`);
        dot.addEventListener('click', () => { go(i); pause(); });
        dotBox.appendChild(dot);
        return dot;
    });
    let index = 0;
    let timer = null;

    function mark(i) {
        index = i;
        dots.forEach((d, j) => d.classList.toggle('active', j === i));
        items.forEach((li, j) => li.classList.toggle('active', j === i));
    }
    function go(i) {
        i = (i + slides.length) % slides.length;
        track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' });
        mark(i);
    }
    function play() {
        clearInterval(timer);
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            timer = setInterval(() => go(index + 1), 5000);
    }
    function pause() { clearInterval(timer); timer = null; }

    root.querySelector('[data-prev]').addEventListener('click', () => { go(index - 1); pause(); });
    root.querySelector('[data-next]').addEventListener('click', () => { go(index + 1); pause(); });
    items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => { go(i); pause(); }));
    // 手機滑動：停下來時對齊目前那一張
    track.addEventListener('scroll', () => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== index) mark(i);
    }, { passive: true });
    track.addEventListener('touchstart', pause, { passive: true });
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', play);
    mark(0);
    play();
}

document.querySelectorAll('[data-gallery]').forEach(setupGallery);
