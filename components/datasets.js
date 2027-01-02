(() => {
  const list = document.querySelector(".dataset-tabs");
  const tabs = [...list.querySelectorAll("a")];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

  function show(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  function restore() {
    show(Math.max(0, tabs.findIndex(tab => tab.hash === location.hash)));
  }

  list.setAttribute("role", "tablist");
  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== tab.hash) history.pushState(null, "", tab.hash);
      show(i);
    });
    tab.addEventListener("keydown", event => {
      const next = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0, End: tabs.length - 1, " ": i
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });

    const gallery = panel.querySelector(".dataset-gallery");
    const figures = [...gallery.querySelectorAll("figure")];
    if (figures.length < 2) return;
    const strip = document.createElement("div");
    strip.className = "dataset-thumbnails";
    figures.forEach((figure, j) => {
      const button = document.createElement("button");
      button.type = "button";
      button.append(figure.querySelector("img").cloneNode());
      button.addEventListener("click", () => {
        figures.forEach((item, k) => {
          item.hidden = j !== k;
          strip.children[k].setAttribute("aria-pressed", String(j === k));
        });
      });
      strip.append(button);
    });
    gallery.append(strip);
    strip.firstElementChild.click();
  });
  restore();
  window.addEventListener("hashchange", restore);
})();
