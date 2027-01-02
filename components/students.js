/* Shared student list and profile renderer. No build tools or network fetches. */
(() => {
    "use strict";
    const zh = document.documentElement.lang === "zh-CN";
    const localize = item => zh && item.zh ? { ...item, ...item.zh } : item;
    const students = (window.VAMOS_STUDENTS || []).map(student => ({
        ...localize(student),
        details: (student.details || []).map(localize)
    }));
    const categories = zh ? [
        ["phd", "博士后与博士研究生"],
        ["master", "硕士研究生"],
        ["undergrad", "本科生"],
        ["visiting", "访问学生"],
        ["alumni", "校友"]
    ] : [
        ["phd", "Postdocs and PhD Candidates"],
        ["master", "Master Students"],
        ["undergrad", "Undergraduates"],
        ["visiting", "Visiting Students"],
        ["alumni", "Alumni"]
    ];
    const categoryOf = s => s.category !== "visiting" && s.graduationYear ? "alumni" : s.category;
    const categoryLabel = key => categories.find(c => c[0] === key)?.[1] || "";
    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    };
    const href = s => "student.html?id=" + encodeURIComponent(s.id);
    const params = new URLSearchParams(location.search);
    const cardPeriod = s => {
        const start = String(s.enrollmentYear || "").slice(0, 4);
        const period = s.periodLabel || (s.graduationYear
            ? [start, s.graduationYear].filter(Boolean).join("-") : start);
        return period;
    };
    function image(src, alt, className) {
        if (!src) return null;
        const img = el("img", className);
        img.src = zh && src.startsWith("images/") ? "../" + src : src;
        img.alt = alt || "";
        img.loading = "lazy";
        return img;
    }
    function makeCard(student) {
        const card = el("div", "team-card");
        const a = el("a");
        a.href = href(student);
        const portrait = el("div", "student-card-portrait");
        const photo = image(student.cardPhoto || student.photo, student.name);
        if (photo) portrait.append(photo);
        else portrait.append(el("span", "student-initial", student.name.charAt(0)));
        const summary = el("div", "student-card-summary");
        summary.append(el("h3", "", student.cardName || student.name));
        const period = cardPeriod(student);
        if (period) summary.append(el("span", "student-card-year", period));
        if (student.research) summary.append(el("p", "student-card-research", student.research));
        a.append(portrait, summary, el("span", "student-card-action", zh ? "查看详情 →" : "View profile →"));
        card.append(a);
        return card;
    }
    function showList() {
        const tabs = document.getElementById("student-tabs");
        const grid = document.getElementById("student-grid");
        if (!tabs || !grid) return;
        const initial = params.get("category");
        const buttons = new Map();
        function select(key) {
            for (const [category, button] of buttons) {
                button.classList.toggle("active", category === key);
                button.setAttribute("aria-pressed", String(category === key));
            }
            grid.replaceChildren();
            const members = students.filter(s => categoryOf(s) === key);
            const title = document.getElementById("student-category-title");
            const count = document.getElementById("student-count");
            if (title) title.textContent = categoryLabel(key);
            if (count) count.textContent = members.length + (zh ? " 人" : members.length === 1 ? " member" : " members");
            if (!members.length) grid.append(el("p", "student-empty", zh ? "该分类暂无成员。" : "No students listed in this category."));
            else members.forEach(s => grid.append(makeCard(s)));
        }
        categories.forEach(([key, name]) => {
            const b = el("button", "tab-btn", name);
            b.type = "button";
            b.addEventListener("click", () => select(key));
            buttons.set(key, b);
            tabs.append(b);
        });
        select(buttons.has(initial) ? initial : "phd");
    }
    function makeDetail(label, value, rich) {
        if (value === undefined || value === null || String(value).trim() === "") return null;
        const block = el("div", "info-block");
        const labels = {"Email": "电子邮箱", "Research Interests": "研究方向", "Education Background": "教育背景", "Enrollment Year": "入学年份", "Hometown": "家乡", "Honors & Awards": "荣誉与奖励", "Future Plan": "毕业去向", "Publications": "学术论文", "Personal": "个人信息", "Entry & Exit": "加入与离组时间", "Selected Publications": "精选论文", "Honors and Awards": "荣誉与奖励", "Honors": "荣誉", "Research Outputs": "科研成果", "Education & Research Experience": "教育与科研经历", "Education Background & Research Experience": "教育与科研经历", "Member": "成员", "Entry": "加入时间", "Graduation Year": "毕业年份"};
        if (label) block.append(el("h3", "student-detail-heading", zh ? labels[label] || label : label));
        const content = el("div", rich ? "student-detail-rich" : "student-detail-text");
        if (rich) {
            // Rich HTML is for trusted, repository-maintained profile text and links.
            content.innerHTML = value;
            content.querySelectorAll('a[target="_blank"]').forEach(a => {
                a.rel = "noopener noreferrer";
            });
        } else {
            content.textContent = value;
        }
        block.append(content);
        return block;
    }
    function showProfile() {
        const main = document.getElementById("student-profile");
        if (!main) return;
        const student = students.find(s => s.id === params.get("id"));
        const back = el("a", "back-link", zh ? "← 返回学生列表" : "← Back to Students");
        back.href = "students.html";
        if (!student) {
            main.append(el("h2", "section-title", zh ? "未找到该学生的资料" : "Student profile not found"), back);
            return;
        }
        document.title = student.name + " | VAMOS";
        const url = "https://vamosgeolab.github.io/" + (zh ? "zh/" : "") + href(student);
        const canonical = document.createElement("link");
        canonical.rel = "canonical";
        canonical.href = url;
        const description = document.createElement("meta");
        description.name = "description";
        description.content = [student.name, "VAMOS GeoLab", student.title, student.research].filter(Boolean).join(" · ");
        const schema = document.createElement("script");
        schema.type = "application/ld+json";
        schema.textContent = JSON.stringify({
            "@context": "https://schema.org", "@type": "Person", name: student.name, url
        });
        document.head.append(canonical, description, schema);
        back.href = "students.html?category=" + encodeURIComponent(categoryOf(student));
        main.append(back);
        const card = el("div", "student-container");
        const hero = el("div", student.photo ? "student-profile-hero" : "student-profile-hero student-profile-no-photo");
        const photo = image(student.photo, student.photoAlt || student.name, "student-photo");
        if (photo) hero.append(photo);
        const intro = el("div", "student-profile-intro");
        intro.append(el("p", "student-eyebrow", categoryLabel(categoryOf(student))));
        intro.append(el("h2", "", student.name));
        if (student.title) intro.append(el("p", "student-profile-role", student.title));
        const info = el("div", "student-info");
        const meta = el("div", "student-profile-meta");
        const details = Array.isArray(student.details) ? student.details : [];
        const isMeta = label => /^(Email|Enrollment Year|Graduation Year|Hometown|Personal|Entry(?: & Exit)?)$/i.test(label);
        for (const d of details) {
            const value = d.valueFrom ? student[d.valueFrom] : (d.html ?? d.text);
            const block = makeDetail(d.label, value, d.html !== undefined && !d.valueFrom);
            if (block) (isMeta(d.label) ? meta : info).append(block);
        }
        if (!details.some(d => d.label === "Enrollment Year" || /Entry/.test(d.label))) {
            const block = makeDetail("Enrollment Year", student.enrollmentYear, false);
            if (block) meta.append(block);
        }
        if (student.graduationYear && !details.some(d => /Graduation Year|Entry & Exit/.test(d.label))) {
            meta.append(makeDetail("Graduation Year", student.graduationYear, false));
        }
        if (student.futurePlan && !details.some(d => d.label === "Future Plan")) {
            info.append(makeDetail("Future Plan", student.futurePlan, false));
        }
        if (meta.children.length) intro.append(meta);
        hero.append(intro);
        card.append(hero, info);
        main.append(card);
    }
    showList();
    showProfile();
})();
