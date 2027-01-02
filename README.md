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
成员详情页高亮 Students，原 Presentations 地址跳转到 Publications。
访问计数器沿用原首页的 URL，所有页面统一展示；版权保留原有 2025 年。
需要修改菜单或版权只编辑 layout.js；修改外观只编辑 layout.css。

组件依赖浏览器启用 JavaScript。可直接打开 HTML，也可以使用本地静态服务器。
历史成员页面跳转到现行教师或学生主页。旧版内容可以从 Git 历史查阅。

## 论文更新

站点仍可直接静态访问。以下维护脚本从仓库根目录运行，只依赖 Python 3 标准库。

1. 在 data/publications.json 增改条目。year 为整数，authors 保留完整署名和星号，highlight 列出需加粗的原文片段，避免仅凭同名缩写推断团队身份。title 包含结束标点，journal 为期刊名，details 包含卷页和前导标点。doi 填写不带网址前缀的 DOI。无 DOI 时可填 HTTPS 格式的 url，或省略链接。
   - `faculty` 是必填数组。按核实的作者身份填入 `yang_peiqi`、`liu_jing`、`li_long`，没有对应教师填 `[]`。例如两位教师合著可写 `"faculty": ["yang_peiqi", "liu_jing"]`。不要从缩写或 highlight 推断身份。
   - 上述教师的 All 自动收录此文。可选 `"leading": ["liu_jing"]` 和 `"selected": {"yang_peiqi": 1}` 指定主要作者列表和精选顺序，均须属于 faculty。仅供个人页展示的历史论文加 `"profileOnly": true`，个人页另用译名时填写 profileTitle。
   - Research 代表作的 research 字段与 research.html 中链接的 data-work 一一对应，例 `"research": "spart"`。简短介绍和位置由页面维护，脚本按 DOI 或 url 更新 href。
2. 运行 `python3 scripts/publications.py`（Windows 也可用 `python scripts/publications.py`）生成静态列表。按年份倒序，同一年保留数据顺序。核对并一并提交 publications.html、三位教师页和 research.html 的相关变化。不要手改 bibliography 或 faculty bibliography 注释之间的内容。
3. 运行 `python3 scripts/publications.py publications_list/google_citations_peiqiyang.csv` 比较标题。此命令只输出待核对条目，标题差异也可能导致匹配失败。核实后再录入。
4. Presentations 暂停展示。data/presentations.json 仅归档标题和文件路径，旧地址跳转至论文页。恢复前核对报告与文件的对应关系，尤其第 5 项。保留 PDF 直链不提供访问控制。

## 搜索索引

新增页面或变更成员后运行 `python3 scripts/sitemap.py`。脚本读取根目录和 members/ 第一层页面的绝对 canonical 地址及 data/students.js 中的 JSON 数组。旧跳转地址不加入站点地图。未经明确要求不发布。
