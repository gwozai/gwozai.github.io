# Gwozai Tools 项目指南

## 项目概述

这是一个工具导航网站，每个工具都是独立的 HTML 页面，通过 `js/auto-nav.js` 自动生成导航菜单。

## 目录结构

```
gwozai.github.io/
├── index.html                    # 主页面（工具导航入口）
├── js/
│   └── auto-nav.js               # 导航配置（工具列表在此）
├── tools/
│   ├── dev/                      # 🛠️ 开发工具
│   │   └── *.html
│   ├── security/                  # 🔐 安全工具
│   │   └── *.html
│   ├── media/                     # 🎵 媒体工具
│   │   └── *.html
│   ├── fun/                      # 🎮 娱乐功能
│   │   └── *.html
│   └── utility/                  # ⚙️ 实用工具
│       └── *.html
├── css/                          # 样式文件
├── assets/                       # 静态资源
├── components/                   # 可复用组件
└── pages/                       # 管理页面
```

## 组件系统

项目使用统一的组件系统来复用公共代码，避免代码重复。

### 已实现的组件

| 组件名称 | 路径 | 说明 |
|---------|------|------|
| gwozai-brand | `js/components.js` | 品牌标识组件 |

### 使用组件

在页面底部添加组件引用：

```html
<!-- Gwozai Components -->
<div id="gwozai-components"></div>
<script src="../../js/components.js"></script>
```

**路径说明：**
- `index.html`: `js/components.js`
- `tools/*/xxx.html`: `../../js/components.js`
- `pages/admin/xxx.html`: `../js/components.js`

### 更新组件

如需修改品牌样式，只需编辑 `js/components.js` 中的组件定义，所有引用该组件的页面会自动更新。

## 添加新工具的流程

### 1. 创建工具页面

在对应的分类目录下创建 HTML 文件：

- 开发工具 → `tools/dev/xxx.html`
- 安全工具 → `tools/security/xxx.html`
- 媒体工具 → `tools/media/xxx.html`
- 娱乐功能 → `tools/fun/xxx.html`
- 实用工具 → `tools/utility/xxx.html`

### 2. 页面模板

新页面应包含以下结构：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>工具名称 - Gwozai工具导航</title>
  <style>
    /* 页面样式 */
  </style>
</head>
<body>
  <div class="container">
    <div class="page-header">
      <a href="../index.html" class="back-link">← 返回导航</a>
      <h1>工具名称</h1>
    </div>
    <!-- 工具内容 -->
  </div>

  <!-- Gwozai Components -->
  <div id="gwozai-components"></div>
  <script src="../../js/components.js"></script>
</body>
</html>
```

### 3. 注册到导航

编辑 `js/auto-nav.js`，在对应分类的 `toolsData` 中添加：

```javascript
getToolsData() {
  return {
    'dev': [
      // ... 现有工具
      { file: '你的文件名.html', title: '显示名称', desc: '简短描述' },
    ],
    // 其他分类...
  };
}
```

## 分类说明

| 分类 | 目录 | 说明 |
|------|------|------|
| 🛠️ 开发工具 | `tools/dev/` | 开发环境配置、编程工具 |
| 🔐 安全工具 | `tools/security/` | 加密解密、安全检测 |
| 🎵 媒体工具 | `tools/media/` | 音视频处理、图片相关 |
| 🎮 娱乐功能 | `tools/fun/` | 趣味工具、互动娱乐 |
| ⚙️ 实用工具 | `tools/utility/` | 日常便民工具 |

## 开发提示

- 页面需要响应式设计，支持移动端
- 按钮使用渐变背景 `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- 保持页面风格一致性
- 所有工具页面路径：`tools/{分类}/{文件名}.html`