/**
 * 自动导航系统 - 按工具配置生成导航
 */
class AutoNav {
    constructor() {
        this.categories = {
            'dev': { name: '🛠️ 开发工具', color: '#007acc', description: '开发环境配置和编程工具' },
            'api': { name: '🔌 API', color: '#5147ae', description: 'API 请求和命令工具' },
            'security': { name: '🔐 安全工具', color: '#dc3545', description: '加密解密和安全检测工具' },
            'media': { name: '🎵 媒体工具', color: '#28a745', description: '音视频处理和媒体相关工具' },
            'fun': { name: '🎮 娱乐功能', color: '#ffc107', description: '趣味工具和互动娱乐' },
            'utility': { name: '⚙️ 实用工具', color: '#6c757d', description: '日常使用的便民工具' }
        };
        
        this.toolsData = this.getToolsData();
        if (scannedTools) {
            for (const [category, files] of Object.entries(scannedTools)) {
                const pending = new Map(files.map(tool => [tool.file || tool.url, tool]));
                // 现有工具沿用手动排序和文案，已移除的 HTML 不再展示。
                const existing = this.toolsData[category].filter(tool => {
                    const found = pending.delete(tool.file || tool.url);
                    return tool.url || found;
                });
                this.toolsData[category] = [...existing, ...pending.values()];
            }
        }
    }

    // 手动配置的工具数据（避免文件系统扫描限制）
    getToolsData() {
        return {
            'dev': [
                { file: 'ssh-guide.html', title: 'Mac 免密连接 Windows', desc: '生成 Windows 授权命令和 Mac SSH 登录命令' },
                { file: 'conda_path_generator.html', title: 'Conda路径生成器', desc: 'Conda环境变量配置生成工具' },
                { file: 'links.html', title: '链接转 PowerShell', desc: '生成批量打开链接、下载文件和检查签名的 PowerShell 命令' },
                { file: 'java_env.html', title: 'Java环境配置', desc: 'Java环境变量生成工具' },
                { file: 'java_powershell.html', title: 'Java PowerShell工具', desc: 'Java相关PowerShell脚本' },
                { file: 'mysql-setup.html', title: 'MySQL安装配置', desc: 'MySQL数据库安装配置指南' },
                { file: 'minio-ops-guide.html', title: 'MinIO 运维命令手册', desc: '按场景查找和复制 MinIO Client 命令，涵盖对象存储、分享、版本恢复与生命周期管理' },
                { file: 'nvm-guide.html', title: 'NVM 安装指南', desc: 'macOS 上的 NVM 安装与卸载完整指南，支持官方脚本和 Homebrew 两种方式' },
                { file: 'nvm-manual-install.html', title: 'NVM 手动安装指南', desc: 'NVM 和 Node.js 14 macOS 手动解压安装完整指南' },
                { file: 'springboot.html', title: 'SpringBoot工具', desc: 'SpringBoot开发辅助工具' },
                { url: 'https://voiceless-chocolate-lz4padqhj4.edgeone.app/', title: 'SQL 时间随机化', desc: '把 SQL 文件中的时间字面量随机替换到指定范围内，全程本地离线完成' }
            ],
            'api': [
                { file: 'curl-notepad.html', title: 'curl 在线记事本', desc: '生成 curl 命令，读取、备份或写入在线记事本' }
            ],
            'security': [
                { file: 'md5.html', title: 'MD5哈希工具', desc: 'MD5加密和验证工具' },
                { file: 'encrypt-tool.html', title: '加密工具', desc: '文本加密解密和压缩工具' }
            ],
            'media': [
                { file: 'douyin-live-command.html', title: '抖音直播命令生成器', desc: '提取抖音直播链接并去重，生成追加到 DouyinLiveRecorder 配置的 PowerShell 命令' },
                { file: 'lolicon-api-v2.html', title: 'Lolicon API v2', desc: '生成插画请求命令，粘贴返回结果浏览图片' },
                { file: 'video-player.html', title: '视频播放器', desc: '智能视频播放器，支持本地视频动态加载和在线播放' },
                { file: 'random.html', title: '随机图片', desc: '随机二次元图片展示' }
            ],
            'fun': [
                { file: '勇者割草记.html', title: '勇者割草记', desc: '击退怪潮，升级武器，搭配道具' },
                { file: 'saltline.html', title: 'Saltline FPS', desc: '第一人称射击游戏' },
                { file: 'ai.html', title: 'AI聊天助手', desc: 'AI对话和智能问答' },
                { file: 'danmaku-wall.html', title: '弹幕墙', desc: '动态弹幕展示墙' },
                { file: 'random-text.html', title: '随机一句', desc: '随机文字生成器' },
                { file: 'site-navigation.html', title: '网址导航', desc: '各类网站导航和资源链接' }
            ],
            'utility': [
                { file: 'ai-download.html', title: 'AI 客户端下载', desc: 'ChatGPT、Codex、Claude、Gemini、Grok Bot 的 Windows 和 Mac 安装包' },
                { file: 'currenttime.html', title: '当前时间', desc: '实时时间显示工具' },
                { file: 'miniolink.html', title: 'MinIO连接', desc: 'MinIO对象存储管理' },
                { file: 'text-converter.html', title: '文本转换器', desc: '将文本转换为不同格式的实用工具' }
            ]
        };
    }

    generateToolCard(tool, category) {
        const key = tool.file || tool.title;
        const [light, dark, path] = tool.icon || (Object.hasOwn(icons, key) ? icons[key] : icons.default);
        const href = tool.url || `tools/${category}/${encodeURIComponent(tool.file)}`;
        return `
            <a class="tool-link" data-category="${category}" href="${escapeHTML(href)}"
                ${tool.url ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                <span class="icon" style="--light:${light};--dark:${dark}">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>
                </span>
                <div class="tool-content">
                    <h3>${escapeHTML(tool.title)}</h3>
                    <p title="${escapeHTML(tool.desc)}">${escapeHTML(tool.desc)}</p>
                </div>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${tool.url ? 'M5 19 19 5M6 5h13v13' : 'm9 5 7 7-7 7'}"/></svg>
            </a>`;
    }

    init() {
        const grid = document.getElementById('auto-nav');
        const nav = document.querySelector('header nav');
        const search = document.getElementById('search-input');
        const views = document.querySelectorAll('.views button');
        const labels = { all: '全部工具' };
        for (const [key, category] of Object.entries(this.categories)) {
            labels[key] = category.name.split(' ').pop();
        }
        nav.innerHTML = Object.entries(labels).map(([key, name]) =>
            `<button data-category="${key}">${name.slice(0, 2)}<span>${name.slice(2)}</span></button>`
        ).join('');
        grid.innerHTML = Object.entries(this.toolsData).map(([key, tools]) =>
            tools.map(tool => this.generateToolCard(tool, key)).join('')
        ).join('');

        let selected = 'all';
        const update = () => {
            const query = search.value.trim().toLowerCase();
            let count = 0;
            for (const button of nav.children) {
                button.setAttribute('aria-pressed', button.dataset.category === selected);
            }
            for (const card of grid.children) {
                card.hidden = (selected !== 'all' && card.dataset.category !== selected)
                    || !card.textContent.toLowerCase().includes(query);
                if (!card.hidden) count++;
            }
            document.querySelector('.toolbar h2').innerHTML =
                `${labels[selected]}<small>${count}</small>`;
            document.getElementById('empty').hidden = count > 0;
        };
        for (const button of nav.children) {
            button.onclick = () => {
                selected = button.dataset.category;
                button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                update();
                window.scrollTo(0, 0);
            };
        }
        views.forEach((button, index) => {
            button.onclick = () => {
                grid.classList.toggle('list', index === 1);
                views.forEach(view => view.setAttribute('aria-pressed', view === button));
            };
        });
        search.oninput = update;
        search.onkeydown = event => {
            if (event.key === 'Enter' && !event.isComposing) {
                grid.querySelector('a:not([hidden])')?.click();
            }
        };
        document.querySelector('kbd').textContent = /Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
        document.onkeydown = event => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                window.scrollTo(0, 0);
                search.focus();
                search.select();
            }
        };
        update();
    }

    // 添加新工具（供外部调用）
    addTool(category, tool) {
        if (!this.toolsData[category]) {
            this.toolsData[category] = [];
        }
        this.toolsData[category].push(tool);
        
        // 重新初始化导航
        this.init();
    }
    // 获取工具统计
    getStats() {
        const stats = {};
        let total = 0;
        
        Object.entries(this.toolsData).forEach(([category, tools]) => {
            stats[category] = tools.length;
            total += tools.length;
        });
        
        stats.total = total;
        return stats;
    }
}

// Pages 构建时写入扫描结果，本地直接打开仍使用手动配置。
const scannedTools = null;

function escapeHTML(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// 自动初始化
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
    window.autoNav = new AutoNav();
    if (document.getElementById('auto-nav')) {
        window.autoNav.init();
    }
});

// 导出供其他脚本使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AutoNav;
}
// 每个图标使用 24 × 24 的坐标系，新增工具没有专属图标时使用默认值。
const icons = {
    'curl-notepad.html': ['#a5a9ff','#5d51bf','M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6'],
    default: ['#7e91af','#46536b','M4 4h16v16H4zM4 9h16M10 9v11'],
    'conda_path_generator.html': ['#59de98','#03965a','M20 8a9 9 0 1 0 0 8M15 8h5V3M9 12h6'],
    'links.html': ['#61bcff','#145edf','m6 6 6 6-6 6m7 0h6'],
    'java_env.html': ['#ffb45b','#fd5429','M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h2a3 3 0 0 1-2 6M4 22h14M9 7c-3-3 3-3 0-6m5 6c-3-2 2-3 0-5'],
    'java_powershell.html': ['#61bcff','#1761ec','m7 6 6 6-6 6m6 0h5M4 4h16'],
    'mysql-setup.html': ['#53d3ef','#0372bf','M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0'],
    'nvm-guide.html': ['#85da59','#209644','M12 2 3 7v10l9 5 9-5V7zM9 15V9l6 6V9'],
    'nvm-manual-install.html': ['#ffbf55','#ee7f13','m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 5l9 5'],
    'springboot.html': ['#a1dc54','#2b9d35','M3 20Q9 11 16 9M6 17C1 5 15 8 21 3q1 19-15 14Z'],
    'SQL 时间随机化': ['#928aff','#5641ca','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'],
    'md5.html': ['#768ba9','#34445d','M10 3 6 21M18 3l-4 18M4 9h17M3 15h17'],
    'encrypt-tool.html': ['#59d7c7','#09878c','M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3'],
    'douyin-live-command.html': ['#667eea','#764ba2','M3 4h18v16H3zM7 9l3 3-3 3m6 0h4'],
    'video-player.html': ['#ff859c','#f32153','M6 3v18l15-9Z'],
    'random.html': ['#61baff','#5861ef','M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h.1'],
    '勇者割草记.html': ['#89cc47','#3f8a3a','M8 13 17 4l4-1-1 4-9 9M5 10l9 9M9.5 14.5 4 20M3 19l2 2'],
    'saltline.html': ['#64748b','#20293c','M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v6m0 8v6M2 12h6m8 0h6'],
    'ai.html': ['#ba98ff','#8742ea','M12 2Q12 12 2 12q10 0 10 10 0-10 10-10Q12 12 12 2Z'],
    'danmaku-wall.html': ['#64df95','#14ae57','M3 4h18v13H9l-6 4zM7 9h10M7 13h6'],
    'random-text.html': ['#ff9a66','#fa4755','M4 12q0-7 6-7M4 12h6v7H4zM14 12q0-7 6-7m-6 7h6v7h-6z'],
    'site-navigation.html': ['#5ccaff','#2066ea','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-3 6-5 2 3-6Z'],
    'ai-download.html': ['#667eea','#764ba2','M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'],
    'currenttime.html': ['#576272','#131823','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'],
    'miniolink.html': ['#ff7f83','#cc2542','m8 14 8-8M10 8l3-3a5 5 0 0 1 7 7l-3 3M14 16l-3 3a5 5 0 0 1-7-7l3-3'],
    'text-converter.html': ['#5ec3fc','#3864ef','M4 9V5h16v4M12 5v14M8 19h8']
};
