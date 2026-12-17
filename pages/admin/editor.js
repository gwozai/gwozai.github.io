(() => {
    const $ = selector => document.querySelector(selector);
    const categories = new AutoNav().categories;
    const form = $('#settings');
    const fields = form.elements;
    const frame = $('iframe');
    const { templates, colors, symbols, slug, build, render } = ToolTemplate;
    let imported = '';
    let readId = 0;

    function status(message, error = false) {
        $('#status').textContent = message;
        $('#status').classList.toggle('error', error);
        $('#manual').hidden = true;
    }

    function icon(symbol) {
        return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[symbol]}"/></svg>`;
    }
    function gradient(key) {
        return 'linear-gradient(145deg,' + colors[key].join(',') + ')';
    }
    function group(selector, initial) {
        const buttons = $(selector).querySelectorAll('button');
        const select = value => buttons.forEach(b => b.setAttribute('aria-pressed', b.value === value));
        select(initial);
        buttons.forEach(b => {
            b.type = 'button';
            b.onclick = () => {
                select(b.value);
                if (selector === '#devices') resizePreview();
                else refresh();
            };
        });
        return () => $(selector + ' [aria-pressed=true]').value;
    }

    for (const [key, item] of Object.entries(categories))
        fields.category.add(new Option(item.name.split(' ').pop(), key));
    $('.choices').innerHTML = Object.entries(templates).map(([key, label]) =>
        `<button value="${key}">${label}</button>`).join('');
    for (const key of Object.keys(symbols)) {
        $('#symbols').innerHTML += `<button value="${key}" aria-label="${key}" title="${key}">${icon(key)}</button>`;
    }
    for (const key of Object.keys(colors)) {
        $('#colors').innerHTML += `<button value="${key}" aria-label="${key}色" style="background:${gradient(key)}"></button>`;
    }
    const mode = group('#modes', 'template');
    const template = group('.choices', 'json');
    const symbol = group('#symbols', '代码');
    const color = group('#colors', '蓝');
    const device = group('#devices', 'desktop');
    function resizePreview() {
        const stage = $('.stage');
        const width = device() === 'mobile' ? 375 : 1024;
        const scale = Math.min(1, stage.clientWidth / width);
        if (!scale) return;
        frame.width = width;
        frame.height = Math.ceil(stage.clientHeight / scale);
        frame.style.setProperty('--scale', scale);
    }
    new ResizeObserver(resizePreview).observe($('.stage'));

    function values() {
        return {
            ...Object.fromEntries(new FormData(form)), mode: mode(), template: template(),
            symbol: symbol(), color: color(), html: mode() === 'import' ? imported : ''
        };
    }
    function refresh() {
        status('');
        const data = values();
        const link = data.mode === 'link';
        const custom = data.mode === 'import';
        $('#upload').hidden = !custom;
        $('#templates').hidden = $('#prompt').hidden = link || custom;
        $('#link').hidden = !link;
        $('#download').textContent = link ? '① 下载链接配置' : '① 下载 HTML';
        $('#github').href = 'https://github.com/gwozai/gwozai.github.io/upload/main/tools/' + data.category;
        const name = data.name.trim() || slug(data.title);
        $('#path').textContent = 'tools/' + data.category + '/' + (name || '文件名') + (link ? '.link.json' : '.html');
        const title = data.title.trim() || (link ? '外部工具' : custom ? '导入的工具' : templates[data.template]);
        const desc = data.desc.trim() || '在这里显示工具描述';
        $('.card strong').textContent = title;
        $('.card p').textContent = desc;
        $('#arrow').textContent = link ? '↗' : '›';
        $('#icon').innerHTML = icon(data.symbol);
        $('#icon').style.background = gradient(data.color);
        frame.hidden = link || (custom && !imported);
        $('#placeholder').hidden = !frame.hidden;
        $('#placeholder').textContent = link ? '外部链接仅展示导航卡片' : '选择 HTML 文件后预览';
        $('#devices').hidden = frame.hidden;
        frame.setAttribute('sandbox', custom ? '' : 'allow-scripts allow-forms');
        if (frame.hidden) frame.removeAttribute('srcdoc');
        else if (custom) {
            frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">` + imported;
        } else {
            const html = render({ title, desc, icon: [...colors[data.color], symbols[data.symbol]] }, data.template);
            frame.srcdoc = html.replace('<script src="../../js/components.js"></script>', '')
                .replace('href="../../index.html"', 'aria-disabled="true"');
        }
    }

    $('#file').onchange = async event => {
        const file = event.target.files[0];
        const id = ++readId;
        imported = '';
        refresh();
        if (!file) return;
        if (!/\.html?$/i.test(file.name) || file.size > 1024 * 1024)
            return status('请选择 1 MB 以内的 HTML 文件。', true);
        try {
            const text = await file.text();
            if (id !== readId) return;
            if (!text.trim()) throw Error();
            imported = text;
            const base = file.name.replace(/\.html?$/i, '');
            fields.name.value = slug(base);
            if (!fields.title.value) fields.title.value = base.slice(0, 60);
            refresh();
        } catch {
            status('无法读取文件或文件为空。', true);
        }
    };
    form.oninput = refresh;
    form.onsubmit = event => event.preventDefault();

    async function copy(text, message) {
        try {
            await navigator.clipboard.writeText(text);
            status(message);
        } catch {
            status('请选择下方内容手动复制。');
            $('#manual').hidden = false;
            $('#manual').value = text;
            $('#manual').select();
        }
    }
    async function action(id) {
        const data = values();
        const { entry, html } = build(data, categories);
        const { category, ...tool } = entry;
        if (id === 'prompt') {
            return copy(`请基于下面的 Gwozai 单文件 HTML 模板开发「${entry.title}」。功能需求为「${entry.desc}」。保留响应式样式、返回导航和品牌组件，用原生 JavaScript 实现实际功能，处理空输入和异常。只输出完整 HTML。\n${html}`, '已复制提示词和页面模板。');
        }
        const link = Boolean(entry.url);
        const name = data.name.trim() || slug(entry.title);
        if (link && !/^[a-zA-Z0-9_\u4e00-\u9fff-]{1,60}$/.test(name)) throw Error('请填写有效的文件名。');
        const filename = link ? name + '.link.json' : entry.file;
        if (new AutoNav().toolsData[category].some(item => link ? item.url === entry.url : item.file === filename))
            throw Error('该文件名或网址已经在导航中，请更换后再下载。');
        const a = document.createElement('a');
        a.download = filename;
        a.href = URL.createObjectURL(new Blob([link ? JSON.stringify(tool, null, 2) : html],
            { type: link ? 'application/json' : 'text/html;charset=utf-8' }));
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        status('请在 GitHub 上传 ' + filename + '，目标目录为 tools/' + category + '/。');
    }
    for (const button of document.querySelectorAll('.actions button')) {
        button.onclick = async () => {
            try { await action(button.id); }
            catch (error) { status(error.message, true); }
        };
    }
    refresh();
})();
