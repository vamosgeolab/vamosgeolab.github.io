# academic-scholar-website

## 公共 Header / Footer

全站通过原生 Web Components 共享导航与页脚，不需要 npm、框架或构建流程。

- `components/layout.js`：导航菜单、Logo、网站名称、版权文字、访问计数器。
- `components/layout.css`：公共颜色、间距、字体、Logo 尺寸、移动端布局。

首页或其他根目录页面，在 head 中引入：

```html
<link rel="stylesheet" href="components/layout.css">
<script defer src="components/layout.js"></script>
```

在 body 开头与结尾分别放置：

```html
<site-header></site-header>
<!-- 原页面主体内容 -->
<site-footer></site-footer>
```

成员页面按目录层级将引用改为 `../components/` 或 `../../components/`。
公共组件自动根据自身脚本路径生成导航和图片地址，因此不用手动调整组件内部路径。
成员详情页高亮 Students，Presentations 高亮 Publications。
访问计数器沿用原首页的 URL，所有页面统一展示；版权保留原有 2025 年。
需要修改菜单或版权只编辑 layout.js；修改外观只编辑 layout.css。

部署：将整个站点（包含 components 目录）上传到 GitHub Pages 原仓库即可。
组件依赖浏览器启用 JavaScript。可直接打开 HTML，也可以使用本地静态服务器。
原有成员介绍、文献、图片及 PDF 保留；旧备份页面中原有正文链接未逐一修复。
