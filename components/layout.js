/* Shared layout: resolve links relative to this script, regardless of page depth. */
(() => {
  "use strict";
  const site = new URL("../", document.currentScript.src);
  const zh = document.documentElement.lang === "zh-CN";
  const root = zh ? new URL("zh/", site) : site;
  const url = path => new URL(path, root).href;
  const links = zh ? [
    ["index.html", "首页"],
    ["research.html", "研究方向"],
    ["students.html", "学生与校友"],
    ["publications.html", "学术论文"],
    ["news.html", "新闻动态"],
    ["tools.html", "科研工具"],
    ["datasets.html", "数据集"],
    ["contact.html", "加入我们"]
  ] : [
    ["index.html", "Home"],
    ["research.html", "Research"],
    ["students.html", "Students"],
    ["publications.html", "Publications"],
    ["news.html", "News"],
    ["tools.html", "Tools"],
    ["datasets.html", "Datasets"],
    ["contact.html", "Join us"]
  ];
  const page = location.pathname.slice(root.pathname.length) || "index.html";
  const active = (page.startsWith("members/") || page === "student.html") ? "students.html"
    : page === "presentations.html" ? "publications.html" : page;

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
        <header class="site-header">
          <div class="header-container">
            <div class="header-title-row">
              <img src="${new URL("images/logo_up.png", site)}" alt="${zh ? "团队标志" : "Group Logo"}" class="logo">
              <h1>${zh ? "植被与环境遥感" : "Vegetation And environMent remOte Sensing"}</h1>
            </div>
            <div class="vamos-line">VAMOS <span class="motto">From Photons to Ecosystems</span></div>
            <nav aria-label="${zh ? "主导航" : "Main navigation"}">
              ${links.map(([path, label]) => `<a href="${url(path)}"${path === active ? ' class="active" aria-current="' + (page === path ? 'page' : 'location') + '"' : ''}>${label}</a>`).join("")}
              <a class="language-switch" lang="${zh ? 'en' : 'zh-CN'}" hreflang="${zh ? 'en' : 'zh-CN'}">${zh ? "EN" : "中文"}</a>
            </nav>
          </div>
        </header>`;
      const toggle = this.querySelector(".language-switch");
      const syncLanguage = () => {
        const alternate = new URL(page, zh ? site : new URL("zh/", site));
        alternate.search = location.search;
        alternate.hash = location.hash;
        toggle.href = alternate.href;
      };
      syncLanguage();
      toggle.addEventListener("click", syncLanguage);
      toggle.addEventListener("focus", syncLanguage);
      toggle.addEventListener("pointerenter", syncLanguage);
    }
  }
  class SiteFooter extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
        <footer class="site-footer">
          <img src="${new URL("images/logo.webp", site)}" alt="${zh ? "团队标志" : "Group Logo"}" class="footer-logo">
          <div>© 2025 ${zh ? "VAMOS 团队 | 南京师范大学" : "VAMOS Group | Nanjing Normal University"}</div>
          <img class="visitor-badge" src="https://visitor-badge.laobi.icu/badge?page_id=vamosgeolab.vamosgeolab" alt="${zh ? "访问量" : "Visitor Count"}">
        </footer>`;
    }
  }
  customElements.define("site-header", SiteHeader);
  customElements.define("site-footer", SiteFooter);
})();
