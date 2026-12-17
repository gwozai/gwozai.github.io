/**
 * Gwozai Components - 统一组件加载系统
 * 使用方式：在页面底部引入此脚本后调用 loadComponents()
 */

const GwozaiComponents = {
    // 组件定义
    components: {
        'gwozai-brand': {
            html: `
                <div class="gwozai-brand">
                    <div class="gwozai-logo">
                        <span class="gwozai-text">gwozai</span>
                        <span class="gwozai-dot">.</span>
                        <span class="gwozai-tech">tech</span>
                    </div>
                    <div class="gwozai-tagline">打造实用工具集</div>
                </div>
            `,
            styles: `
                .gwozai-brand {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 1000;
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 16px;
                    padding: 12px 16px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    transition: all 0.3s ease;
                    cursor: pointer;
                    user-select: none;
                }

                .gwozai-brand:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
                    background: rgba(255, 255, 255, 1);
                }

                .gwozai-logo {
                    display: flex;
                    align-items: center;
                    font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    font-weight: 700;
                    font-size: 16px;
                    line-height: 1;
                    margin-bottom: 2px;
                }

                .gwozai-text {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    color: transparent;
                }

                .gwozai-dot {
                    color: #ff6b6b;
                    margin: 0 1px;
                }

                .gwozai-tech {
                    color: #4ecdc4;
                }

                .gwozai-tagline {
                    font-size: 10px;
                    color: #666;
                    text-align: center;
                    font-weight: 500;
                    opacity: 0.8;
                }

                @media (max-width: 768px) {
                    .gwozai-brand {
                        bottom: 15px;
                        right: 15px;
                        padding: 10px 12px;
                    }
                    
                    .gwozai-logo {
                        font-size: 14px;
                    }
                    
                    .gwozai-tagline {
                        font-size: 9px;
                    }
                }

                @media (prefers-color-scheme: dark) {
                    .gwozai-brand {
                        background: rgba(30, 30, 30, 0.95);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                    }
                    
                    .gwozai-brand:hover {
                        background: rgba(40, 40, 40, 1);
                    }
                    
                    .gwozai-tagline {
                        color: #aaa;
                    }
                }
            `,
            script: `
                document.querySelector('.gwozai-brand').addEventListener('click', function() {
                    const currentPath = window.location.pathname;
                    const pathSegments = currentPath.split('/');
                    
                    let homePath = '/';
                    if (pathSegments.includes('tools')) {
                        homePath = '../../index.html';
                    } else if (pathSegments.includes('pages')) {
                        homePath = '../index.html';
                    } else if (pathSegments.includes('archive')) {
                        homePath = '../index.html';
                    }
                    
                    window.location.href = homePath;
                });
            `
        }
    },

    // 根据路径深度计算返回主页的路径
    getHomePath() {
        const pathSegments = window.location.pathname.split('/').filter(Boolean);
        let depth = 0;
        
        for (const segment of pathSegments) {
            if (['tools', 'pages', 'archive'].includes(segment)) {
                depth = 2;
                break;
            } else if (segment !== 'index.html') {
                depth = 1;
            }
        }
        
        return depth > 0 ? '../'.repeat(depth) + 'index.html' : './index.html';
    },

    // 加载样式
    loadStyles(styles) {
        const styleId = 'gwozai-components-styles';
        if (document.getElementById(styleId)) return;
        
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = styles;
        document.head.appendChild(style);
    },

    // 加载 HTML 组件
    loadHTML(container) {
        const temp = document.createElement('div');
        temp.innerHTML = container.html;
        return temp.firstElementChild;
    },

    // 加载并执行脚本
    loadScript(scriptContent) {
        const script = document.createElement('script');
        script.textContent = scriptContent;
        document.body.appendChild(script);
    },

    // 加载单个组件
    loadComponent(name) {
        const component = this.components[name];
        if (!component) {
            console.warn(`组件 "${name}" 不存在`);
            return null;
        }

        // 加载样式
        this.loadStyles(component.styles);
        
        // 加载 HTML
        const element = this.loadHTML(component);
        
        return element;
    },

    // 加载所有组件并插入到容器
    loadAll(containerId = 'gwozai-components') {
        let container = document.getElementById(containerId);
        
        // 如果没有指定容器，创建一个
        if (!container) {
            container = document.createElement('div');
            container.id = containerId;
            document.body.appendChild(container);
        }

        // 加载所有组件
        for (const name of Object.keys(this.components)) {
            const element = this.loadComponent(name);
            if (element) {
                container.appendChild(element);
                // 组件脚本需要查询已挂载的元素。
                this.loadScript(this.components[name].script);
            }
        }
    }
};

// 导出到全局
window.GwozaiComponents = GwozaiComponents;

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('gwozai-components')) {
        GwozaiComponents.loadAll('gwozai-components');
    }
});
