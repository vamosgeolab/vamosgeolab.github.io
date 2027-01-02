/* Shared layout: resolve links relative to this script, regardless of page depth. */
(() => {
  "use strict";
  const root = new URL("../", document.currentScript.src);
  const url = path => new URL(path, root).href;
  const links = [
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
              <img src="${url("images/logo_up.png")}" alt="Group Logo" class="logo">
              <h1>Vegetation And environMent remOte Sensing</h1>
            </div>
            <div class="vamos-line">VAMOS <span class="motto">From Photons to Ecosystems</span></div>
            <nav aria-label="Main navigation">
              ${links.map(([path, label]) => `<a href="${url(path)}"${path === active ? ' class="active" aria-current="' + (page === path ? 'page' : 'location') + '"' : ''}>${label}</a>`).join("")}
            </nav>
          </div>
        </header>`;
    }
  }
  class SiteFooter extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
        <footer class="site-footer">
          <img src="${url("images/logo.webp")}" alt="Group Logo" class="footer-logo">
          <div>© 2025 VAMOS Group | Nanjing Normal University</div>
          <img class="visitor-badge" src="https://visitor-badge.laobi.icu/badge?page_id=vamosgeolab.vamosgeolab" alt="Visitor Count">
        </footer>`;
    }
  }
  customElements.define("site-header", SiteHeader);
  customElements.define("site-footer", SiteFooter);
})();
