// 浏览器、命令行和本地服务共用的模板与校验。
const ToolTemplate = (() => {
    const templates = {
        basic: '基础页面', form: '表单处理', converter: '文本转换',
        file: '文件读取', json: 'JSON 编辑', table: '数据表格'
    };
    const symbols = {
        代码: 'M7 7 2 12l5 5M17 7l5 5-5 5M14 4l-4 16',
        文本: 'M4 9V5h16v4M12 5v14M8 19h8',
        转换: 'M3 8h18l-5-5M21 16H3l5 5',
        文件: 'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h4',
        表格: 'M3 4h18v16H3zM3 10h18M9 10v10',
        链接: 'M8 16l8-8M10 8l3-3a5 5 0 0 1 7 7l-3 3M14 16l-3 3a5 5 0 0 1-7-7l3-3'
    };
    const colors = {
        蓝: ['#5bbaff','#1460ef'], 紫: ['#b197ff','#7141e8'], 绿: ['#56dfae','#008962'],
        橙: ['#ffba60','#f45b1f'], 粉: ['#ff91bc','#db2464'], 灰: ['#718299','#20293c']
    };
    const slug = title => title.toLowerCase().trim().replace(/[^a-z0-9_\u4e00-\u9fff-]+/g, '-')
        .slice(0, 60).replace(/^-+|-+$/g, '');
    const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

    function build(data, categories) {
        const { category, mode = 'template', template = 'basic', symbol = '代码', color = '蓝' } = data;
        const title = data.title.trim();
        const desc = data.desc.trim();
        if (!title || title.length > 60 || desc.length > 180) throw Error('请填写名称（最多 60 字），描述最多 180 字。');
        if (!Object.hasOwn(categories, category) || !Object.hasOwn(colors, color) ||
            !Object.hasOwn(symbols, symbol) || !Object.hasOwn(templates, template) ||
            !['template', 'import', 'link'].includes(mode)) throw Error('分类或模板无效。');
        const entry = { category, title, desc, icon: [...colors[color], symbols[symbol]] };
        if (mode === 'link') {
            let url;
            try { url = new URL(data.url); } catch {}
            if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password)
                throw Error('请填写完整的 HTTP 或 HTTPS 网址。');
            entry.url = url.href;
            return { entry };
        }
        const name = (data.name || slug(title)).trim();
        if (!/^[a-zA-Z0-9_\u4e00-\u9fff-]{1,60}$/.test(name) || !/[a-zA-Z0-9\u4e00-\u9fff]/.test(name))
            throw Error('请填写有效的文件名，可使用中英文、数字、短横线和下划线。');
        entry.file = name + '.html';
        const html = mode === 'import' ? data.html : render(entry, template);
        if (mode === 'import' && new TextEncoder().encode(html).length > 1024 * 1024) throw Error('HTML 文件不能超过 1 MB。');
        if (typeof html !== 'string' || !html.trim()) throw Error('请选择一个 HTML 文件。');
        // HTML 注释携带导航信息，上传单个文件即可保留图标与导入页的自定义文案。
        const metadata = mode === 'import' ? { title, desc, icon: entry.icon } : { icon: entry.icon };
        const encoded = encodeURIComponent(JSON.stringify(metadata)).replaceAll('-', '%2D');
        const marker = '<!-- gwozai-nav:' + encoded + ' -->';
        return { entry, html: marker + '\n' + html.replace(/<!-- gwozai-nav:.*? -->\n?/g, '') };
    }

    // 此函数会作为独立脚本写入工具页，不依赖编辑器。
    function run(template) {
        const input = document.querySelector('#input');
        const output = document.querySelector('#output');
        const status = document.querySelector('#status');
        document.querySelector('form').onsubmit = async event => {
            event.preventDefault();
            status.textContent = '';
            try {
                const text = input.value;
                if (template === 'table') {
                    const rows = text.trim().split(/\r?\n/).map(line => {
                        const row = document.createElement('tr');
                        for (const cell of line.split('\t')) row.insertCell().textContent = cell;
                        return row;
                    });
                    output.replaceChildren(...rows);
                } else if (template === 'file') {
                    output.value = await input.files[0].text();
                } else if (template === 'json') {
                    output.value = JSON.stringify(JSON.parse(text), null, 2);
                } else if (template === 'converter') {
                    output.value = text.toUpperCase();
                } else {
                    output.value = '字符数为 ' + Array.from(text).length;
                }
            } catch (error) {
                output.value = '';
                status.textContent = error.message;
            }
        };
        document.querySelector('#copy')?.addEventListener('click', async () => {
            if (!output.value) return;
            try {
                await navigator.clipboard.writeText(output.value);
                status.textContent = '已复制';
            } catch {
                output.select();
                status.textContent = '已选中结果，请手动复制。';
            }
        });
    }

    function render({ title, desc, icon }, template) {
        const [light, dark, path] = icon;
        const actions = { form: '统计字符', converter: '转为大写', file: '读取文本', json: '格式化', table: '生成表格' };
        const input = {
            file: '<input id="input" type="file" required>',
            form: '<input id="input" placeholder="请输入文本" required>',
            table: '<textarea id="input" placeholder="粘贴表格，以制表符分列" required></textarea>'
        }[template] || '<textarea id="input" placeholder="请输入内容" required></textarea>';
        const table = template === 'table';
        const body = template === 'basic' ? '<!-- 在这里添加工具功能 -->' : `
    <form>
        <label for="input">输入</label>
        ${input}
        <button>${actions[template]}</button>
        ${table ? '' : '<button type="button" id="copy">复制结果</button>'}
        <p id="status" role="status"></p>
        ${table ? '<div class="scroll"><table id="output"></table></div>' : '<textarea id="output" aria-label="输出" placeholder="处理结果" readonly></textarea>'}
    </form>
    <script>(${run})('${template}');</script>`;
        return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} - Gwozai 工具导航</title>
<meta name="description" content="${escape(desc)}">
<style>
* { box-sizing: border-box }
body { margin: auto; width: min(92%,800px); min-height: 100vh; font: 15px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; color: #192135; background: radial-gradient(ellipse at top right,#e7dfff,transparent 60%),linear-gradient(150deg,#d5eaff,#f5f7fc 60%) }
main { margin: 20px 0 100px; padding: clamp(20px,5vw,44px); border: 1px solid white; border-radius: 26px; background: #ffffffad; backdrop-filter: blur(20px); box-shadow: 0 10px 36px #2234770b; overflow-wrap: anywhere }
a { display: inline-block; margin-top: 25px; color: #185ac0; text-decoration: none }
svg { width: 52px; padding: 11px; border-radius: 15px; background: linear-gradient(145deg,${light},${dark}) }
h1 { font-size: 27px; margin: 10px 0 4px }
p { margin: 0 0 20px; color: #62697a }
input,textarea { display: block; margin: 8px 0; width: 100%; padding: 13px; border: 1px solid #d9dfea; border-radius: 12px; font: inherit }
textarea { resize: vertical; min-height: 128px }
button { border: none; font: inherit; cursor: pointer; margin: 8px 4px 8px 0; padding: 10px 20px; border-radius: 22px; color: white; background: linear-gradient(135deg,#667eea 0%,#764ba2 100%) }
#copy { background: #e9effe; color: #234997 }
.scroll { overflow: auto }
table { border-collapse: collapse }
td { padding: 6px 12px; border: 1px solid #d9dfea }
</style>
</head>
<body>
<a href="../../index.html">← 返回导航</a>
<main>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>
    <h1>${escape(title)}</h1>
    <p>${escape(desc)}</p>
    ${body}
</main>
<div id="gwozai-components"></div>
<script src="../../js/components.js"></script>
</body>
</html>`;
    }
    return { templates, symbols, colors, slug, build, render };
})();
if (typeof module !== 'undefined') module.exports = ToolTemplate;
