import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from scripts.build_navigation import CATEGORIES, build, entry_for


class NavigationTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        for category in CATEGORIES:
            (self.root / 'tools' / category).mkdir(parents=True)
        self.dev = self.root / 'tools/dev'
        (self.root / 'js').mkdir()
        shutil.copy('js/auto-nav.js', self.root / 'js')

    def test_publish(self):
        # 模拟保留一个既有工具，移除其他旧页面，上传新工具和链接。
        (self.dev / 'java_env.html').write_text('<title>旧工具</title>')
        (self.dev / '新 工具.html').write_text('<title>新 &amp; 工具</title><!-- desc: 描述 -->')
        (self.dev / 'test.link.json').write_text('{"title":"Link","url":"https://example.com/"}')
        (self.dev / 'data.json').write_text('[]')
        shutil.copy('tools/dev/curl-notepad.html', self.dev)
        shutil.copy('tools/api/curl-notepad.html', self.root / 'tools/api')
        js = """const t = require('./pages/admin/tool-template');
        console.log(t.build({title:'Demo', desc:'测试', category:'dev', color:'绿'}, {dev:1}).html);"""
        (self.dev / 'demo.html').write_bytes(subprocess.check_output(['node', '-e', js]))
        build(self.root)
        catalog = json.loads(subprocess.check_output(['node', '-e',
            "console.log(JSON.stringify(new (require('./js/auto-nav'))().toolsData))"], cwd=self.root))
        tools = {item.get('file') or item.get('url'): item for item in catalog['dev']}
        self.assertEqual(len(catalog['dev']), 5)
        self.assertEqual(tools['java_env.html']['title'], 'Java环境配置')
        self.assertEqual(tools['新 工具.html']['title'], '新 & 工具')
        self.assertEqual(tools['新 工具.html']['desc'], '描述')
        self.assertEqual(tools['demo.html']['title'], 'Demo')
        self.assertEqual(tools['demo.html']['desc'], '测试')
        self.assertIn('icon', tools['demo.html'])
        self.assertIn('https://example.com/', tools)
        self.assertNotIn('mysql-setup.html', tools)
        self.assertNotIn('curl-notepad.html', tools)
        self.assertEqual([item['file'] for item in catalog['api']], ['curl-notepad.html'])

    def test_embedded_tools(self):
        for name in ('mysql-setup.html', 'java_powershell.html'):
            self.assertIsNone(entry_for(Path('tools/dev') / name))
        self.assertEqual(entry_for(Path('tools/dev/links.html'))['file'], 'links.html')

    def test_bad_url(self):
        file = self.dev / 'bad.link.json'
        file.write_text('{"title":"Link","url":"javascript:void(0)"}')
        with self.assertRaises(ValueError):
            entry_for(file)
