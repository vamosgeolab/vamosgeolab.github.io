# 南京师范大学 Vamos GeoLab 官网维护指南

## 工作边界

- 未经用户明确要求，不得发布到线上服务器。默认仅本地维护，不推送远程、不触发 GitHub Pages 或其他部署流程。执行可能自动发布的操作前先核对授权范围。
- 先检查 git status 和相关源码，保留已有改动。只修改本次要求涉及的文件。发现其他问题时记录位置和影响，不顺手重构、删旧页面或批量格式化。
- 沿用现有英文内容风格和 VAMOS 品牌。姓名、学位、照片、邮箱、论文署名、年份和 DOI 以团队确认的公开材料为准。缺失信息不猜测。

## 架构和更新入口

网站是原生静态 HTML、CSS、JavaScript，无需构建。根目录为站点根路径。README.md 介绍公共布局，STUDENTS-MAINTENANCE.md 提供学生记录样例。UPDATE.txt 是历史替换说明，勿直接执行整站覆盖。

| 内容 | 修改位置与关联检查 |
| --- | --- |
| 公共页眉、导航和页脚 | components/layout.js 注册 site-header 和 site-footer，按脚本路径解析站点根目录。components/layout.css 控制公共外观。新页按目录深度引入这两个文件，脚本加 defer。学生详情和 members/ 高亮 Students，旧报告地址跳转 Publications。 |
| 首页和教师 | index.html 包含团队简介、教师卡片和研究重点。教师详情在 members/ 根层的独立 HTML 中，更新时同步核对首页和个人页。 |
| 研究 | research.html 和 research.css 管理三个方向（建模、方法、生态系统应用），第二方向在 Research 页拆分为 2.1 结构和 2.2 生理两个独立板块，各有轮播和代表作，保留 #methods、#structure 和 #physiology，同步核对 index.html 与 contact.html 的标题和锚点，图片在 images/research/。components/research.js 根据 slide 自动生成指示点。保留唯一初始 data-active 和空的 carousel-dots 容器。 |
| 新闻 | news.html 按年份倒序维护英文正文，每篇使用独立 details 和稳定的 news-原文编号，保留中文来源和已核实的论文链接。新增年份时同步年份导航。样式在 news.css。 |
| 学生 | students.html 展示分类，student.html?id=成员ID 展示详情。两个模板均先加载 data/students.js，再加载 components/students.js，专用样式在 components/students.css。 |
| 论文和报告 | 修改 data/publications.json 后运行 python3 scripts/publications.py，并一并交付生成的 publications.html、三位教师主页的论文列表和 research.html 代表作链接。用 faculty 明确教师身份，勿凭缩写自动归属。详见 README.md。报告暂不展示，保留 data/presentations.json 和 ppt/，未经要求不恢复入口。 |
| 工具、数据、招募 | tools.html、datasets.html、contact.html 分别维护工具入口、数据集和 Join us。核对外部地址、联系人及背景图片。 |
| 数据集标签 | datasets.html 中每个标签链接对应一个同名 id 的 article，保留锚点。每张数据图放在独立 figure 内，注明英文图注并链接原图。components/datasets.js 负责切换标签并自动生成缩略图，样式在 datasets.css。 |

## 搜索和图片

- 新增页面时更新标题、description、canonical、Open Graph 和相应结构化数据。新增或移除学生或页面后运行 python3 scripts/sitemap.py，并检查 sitemap.xml。域名变化时同步核对页面、脚本和 robots.txt。
- 使用轻量的网页图片，保留原图。照片更换时检查 cardPhoto 和 photo 是否都应更新。避免把备份或临时文件加入版本库。

## 学生资料

- 编辑 data/students.js 的 window.VAMOS_STUDENTS 数组。id 唯一且长期稳定，保留 members/ 下旧链接的跳转。members/bp/ 和遗留重复页面不作为新资料入口。
- category 取 phd、master、undergrad、visiting 或 alumni。填写 graduationYear 后，除 visiting 外会自动归入校友。同步检查 title、details、futurePlan 及可能覆盖显示的 periodLabel、cardName 和 cardPhoto。
- 照片放在 images/team/，路径相对站点根目录，逐字核对大小写、扩展名和空格。details 优先用 text，复用年份用 valueFrom。html 会直接写入 DOM，仅使用审查过的可信内容。
- 检查列表排序、人数、头像、详情、返回原分类和旧地址跳转。不要将成员总数写死在代码中。

## 风格与每次修改后的检查

1. 以原页面为基准，保留深绿页眉页脚（#004d40）、浅色背景（#F6F7F4）、现有字体层级、居中布局、卡片和响应式规则。先查 style.css、专用样式及页面内联规则，局部调整限定作用域。
2. 在仓库根目录运行 `python3 -m http.server 8765 --bind 127.0.0.1`，访问 http://127.0.0.1:8765/ 。使用浏览器检查桌面和手机宽度（例如 1440、390 像素），关注换行、遮挡、横向溢出、照片比例及导航高亮。公共改动覆盖所有栏目及不同目录深度。
3. 检查内部链接、锚点、查询参数和旧地址跳转。操作分类切换、详情返回、论文年份和 DOI、旧报告地址跳转、轮播前后翻页，检查隐藏区域和懒加载图片。
4. 核对 HTML、CSS 和动态数据中的图片、字体、脚本、样式、背景图及 PDF。查看网络失败和控制台错误，区分本地缺失与外部服务不可用。避免测试请求影响线上访问计数。
5. 检查 git diff --check、git diff 和 git status --short，包括新增文件。交付时说明改动、验证范围、既有问题和未验证项。无法验证时说明原因，不宣称通过。架构或更新方式变化时同步维护本说明。
