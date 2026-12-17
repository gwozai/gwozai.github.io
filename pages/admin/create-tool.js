#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const Tool = require('./tool-template');
const AutoNav = require('../../js/auto-nav');
const root = path.resolve(__dirname, '../..');
const catalog = new AutoNav();
const templates = Object.keys(Tool.templates);
const categories = Object.keys(catalog.categories);

function save(data) {
    const { entry, html } = Tool.build(data, catalog.categories);
    const file = path.join('tools', entry.category, entry.file);
    fs.writeFileSync(path.join(root, file), html, { flag: 'wx' });
    return file;
}

async function cli() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const lines = rl[Symbol.asyncIterator]();
    async function ask(message) {
        process.stdout.write(message + ' ');
        const { value, done } = await lines.next();
        if (done) throw Error('输入已结束，取消创建。');
        return value.trim();
    }
    try {
        categories.forEach((key, i) => console.log(i + 1, catalog.categories[key].name));
        const category = categories[Number(await ask('请选择分类')) - 1];
        if (!category) throw Error('无效分类');
        const title = await ask('工具名称');
        const desc = await ask('工具描述');
        templates.forEach((key, i) => console.log(i + 1, Tool.templates[key]));
        const template = templates[Number(await ask('请选择模板')) - 1];
        if (!template) throw Error('无效模板');
        const data = { category, title, desc, template };
        const { entry } = Tool.build(data, catalog.categories);
        console.log(`\n${title} · ${Tool.templates[template]} → tools/${category}/${entry.file}`);
        if ((await ask('确认创建？(y/n)')).toLowerCase() === 'y') {
            console.log('已创建，提交到 main 后由 Actions 注册', save(data));
        }
    } finally {
        rl.close();
    }
}

cli().catch(error => {
    console.error(error.code === 'EEXIST' ? '文件已存在，未覆盖。' : error.message);
    process.exitCode = 1;
});
