const test = require('node:test');
const assert = require('node:assert/strict');
const AutoNav = require('../js/auto-nav');
const { build, templates } = require('../pages/admin/tool-template');
const data = { title: 'Demo Tool', desc: '"测试" <a> & $&', category: 'dev' };
const categories = new AutoNav().categories;

test('所有模板转义输入并携带图标', () => {
    for (const template of Object.keys(templates)) {
        const { html } = build({ ...data, template }, categories);
        assert.match(html, /&lt;a&gt; &amp; \$&amp;/);
        assert.match(html, /src="\.\.\/\.\.\/js\/components.js"/);
        assert.match(html, /href="\.\.\/\.\.\/index.html"/);
        assert.match(html, /gwozai-nav:/);
    }
});

test('重新导入仅保留最新导航注释', () => {
    const { html } = build(data, categories);
    const updated = build({ ...data, mode: 'import', html }, categories);
    assert.equal(updated.html.match(/gwozai-nav:/g).length, 1);
    assert.ok(updated.html.endsWith('</html>'));
});

test('拒绝空文件名、越界路径和无效外链', () => {
    for (const invalid of [{ title: '🚀' }, { name: '../demo' }, { category: '..' },
        { mode: 'link', url: 'javascript:void(0)' }, { mode: 'import', html: '' }]) {
        assert.throws(() => build({ ...data, ...invalid }, categories));
    }
});
