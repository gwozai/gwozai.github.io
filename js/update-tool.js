/**
 * 批量更新工具页面，移除内联 gwozai-brand 代码，使用统一组件
 * 
 * 使用方法：
 * 1. 在浏览器控制台中打开 index.html
 * 2. 复制此脚本内容并执行
 * 3. 或者在 Node.js 环境中运行（需要文件操作权限）
 */

const UpdateScript = {
    // 要替换的组件代码模式
    brandHTML: `    <!-- Gwozai Brand Component -->
    <div class="gwozai-brand">
        <div class="gwozai-logo">
            <span class="gwozai-text">gwozai</span>
            <span class="gwozai-dot">.</span>
            <span class="gwozai-tech">tech</span>
        </div>
        <div class="gwozai-tagline">打造实用工具集</div>
    </div>`,

    // 简化的内联脚本
    simpleBrandHTML: `  <!-- Gwozai Brand -->
  <div class="gwozai-brand" onclick="window.location.href='../index.html'">
    <div class="gwozai-logo">
      <span class="gwozai-text">gwozai</span>
      <span class="gwozai-dot">.</span>
      <span class="gwozai-tech">tech</span>
    </div>
    <div class="gwozai-tagline">打造实用工具集</div>
  </div>`,

    // 要替换成的引用代码
    componentRef: `    <!-- Gwozai Components -->
    <div id="gwozai-components"></div>
    <script src="../../js/components.js"></script>`,

    // 另一种引用格式
    componentRefRelative: `    <!-- Gwozai Components -->
    <div id="gwozai-components"></div>
    <script src="../js/components.js"></script>`,

    // 样式代码模式
    brandStyles: `    <style>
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
    </style>`,

    // 点击脚本
    brandScript: `    <script>
        document.querySelector('.gwozai-brand').addEventListener('click', function() {
            const currentPath = window.location.pathname;
            const pathSegments = currentPath.split('/');
            
            let homePath = '/';
            if (pathSegments.includes('tools')) {
                homePath = '../../index.html';
            } else if (pathSegments.includes('pages')) {
                homePath = '../index.html';
            }
            
            window.location.href = homePath;
        });
    </script>`,

    // 简洁版样式
    compactStyles: `  <style>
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
    }
    .gwozai-dot { color: #ff6b6b; margin: 0 1px; }
    .gwozai-tech { color: #4ecdc4; }
    .gwozai-tagline {
      font-size: 10px;
      color: #666;
      text-align: center;
      font-weight: 500;
      opacity: 0.8;
    }
    @media (max-width: 768px) {
      .gwozai-brand { bottom: 15px; right: 15px; padding: 10px 12px; }
      .gwozai-logo { font-size: 14px; }
      .gwozai-tagline { font-size: 9px; }
    }
    @media (prefers-color-scheme: dark) {
      .gwozai-brand {
        background: rgba(30, 30, 30, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .gwozai-tagline { color: #aaa; }
    }
  </style>`,

    /**
     * 移除内联组件代码并添加引用
     * 这个方法需要在浏览器控制台中运行
     */
    removeInlineComponents() {
        // 移除样式
        const styles = document.querySelectorAll('style');
        styles.forEach(style => {
            if (style.textContent.includes('.gwozai-brand')) {
                style.remove();
            }
        });

        // 移除组件 HTML
        const brandDiv = document.querySelector('.gwozai-brand');
        if (brandDiv) {
            brandDiv.remove();
        }

        // 移除脚本
        const scripts = document.querySelectorAll('script');
        scripts.forEach(script => {
            if (script.textContent && script.textContent.includes('gwozai-brand')) {
                script.remove();
            }
        });

        console.log('已移除内联组件代码');
        return true;
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UpdateScript;
}
