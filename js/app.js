window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  const STORAGE_KEY = "rsi_tutorial_state_v2";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // Ignore storage errors in strict privacy contexts
    }
    return { theme: "light", lang: "zh", completed: [] };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  const state = loadState();
  ns.lang = state.lang === "en" ? "en" : "zh";

  let activeParadigmId = "dgm";
  let activeTimelineCat = "all";

  function updateThemeButton() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.textContent = state.theme === "dark" ? ns.t("themeToLight") : ns.t("themeToDark");
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    state.theme = theme;
    saveState(state);
    updateThemeButton();
    if (typeof ns.redrawAllSims === "function") {
      requestAnimationFrame(() => ns.redrawAllSims());
    }
  }

  function updateProgressUI() {
    const totalModules = 6;
    const doneSet = new Set(state.completed || []);
    const doneCount = doneSet.size;
    const pct = Math.round((doneCount / totalModules) * 100);

    const bar = document.getElementById("progress-bar");
    const pctEl = document.getElementById("progress-pct");
    const metaMod = document.getElementById("progress-modules");
    const metaHint = document.getElementById("progress-hint");

    if (bar) bar.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
    if (metaMod) metaMod.textContent = ns.t("progressModules", doneCount, totalModules);
    if (metaHint) metaHint.textContent = ns.t("progressHint");

    document.querySelectorAll(".nav-link[data-mod]").forEach((link) => {
      const id = link.getAttribute("data-mod");
      link.classList.toggle("completed", doneSet.has(id));
    });

    document.querySelectorAll(".done-toggle-btn[data-mod]").forEach((btn) => {
      const id = btn.getAttribute("data-mod");
      const isDone = doneSet.has(id);
      btn.classList.toggle("is-done", isDone);
      btn.textContent = isDone ? ns.t("markedDone") : ns.t("markDone");
    });
  }

  /* =========================================================================
   * MODULE 2: Interactive Paradigm & Loop Explorer
   * ========================================================================= */
  function renderParadigmDiagram(p) {
    const nodeIds = ["proposer", "artifact", "verifier", "archive", "updater"];
    nodeIds.forEach((nid) => {
      const g = document.getElementById("node-" + nid);
      if (!g) return;
      const isActive = p.activeNodes.includes(nid);
      const isMod = p.modifiedNodes.includes(nid);
      g.setAttribute("opacity", isActive ? "1" : "0.28");
      const rect = g.querySelector("rect");
      const badge = g.querySelector(".mod-badge");
      if (rect) {
        rect.setAttribute("stroke-width", isMod ? "2.6" : isActive ? "1.8" : "1.2");
        rect.setAttribute(
          "stroke",
          isMod
            ? p.type === "recursive"
              ? "var(--violet)"
              : "var(--primary)"
            : isActive
              ? "var(--border-strong)"
              : "var(--border)"
        );
      }
      if (badge) {
        badge.setAttribute("opacity", isMod ? "1" : "0");
      }
    });

    const edgeMap = {
      "edge-gen": p.edges.gen,
      "edge-eval": p.edges.eval,
      "edge-local": p.edges.localRefine,
      "edge-artifact": p.edges.updateArchive,
      "edge-weights": p.edges.updateWeights,
      "edge-meta": p.edges.metaRewrite
    };

    Object.keys(edgeMap).forEach((eid) => {
      const el = document.getElementById(eid);
      if (!el) return;
      const on = Boolean(edgeMap[eid]);
      el.setAttribute("opacity", on ? "1" : "0.14");
      el.setAttribute("stroke-width", on ? (eid === "edge-meta" ? "3" : "2.2") : "1.2");
    });

    const captionEl = document.getElementById("loop-caption");
    if (captionEl) captionEl.textContent = ns.pick(p.loopCaption);
  }

  function renderParadigmDetail(p) {
    const detailRoot = document.getElementById("paradigm-detail");
    if (!detailRoot) return;
    detailRoot.innerHTML = `
      <div>
        <h4>${p.name} <span style="font-weight:500;color:var(--ink-muted);font-size:0.84rem">(${p.year})</span></h4>
        <div class="detail-badges" style="margin-top:8px">
          <span class="mini-badge ${p.type}">${ns.pick(p.typeLabel)}</span>
          <span class="mini-badge">${ns.pick(p.subtitle)}</span>
        </div>
      </div>
      <ul class="detail-list">
        <li><strong>${ns.t("pLblTarget")}</strong>${ns.pick(p.target)}</li>
        <li><strong>${ns.t("pLblVerifier")}</strong>${ns.pick(p.verifier)}</li>
        <li><strong>${ns.t("pLblImprover")}</strong>${ns.pick(p.improverChanged)}</li>
        <li><strong>${ns.t("pLblMech")}</strong>${ns.pick(p.mechanism)}</li>
        <li><strong>${ns.t("pLblBottle")}</strong>${ns.pick(p.bottleneck)}</li>
      </ul>
    `;
  }

  function renderParadigmExplorer() {
    const tabsRoot = document.getElementById("paradigm-tabs");
    if (!tabsRoot || !ns.PARADIGMS) return;

    tabsRoot.innerHTML = ns.PARADIGMS.map(
      (p) => `
      <button type="button" class="paradigm-tab ${p.id === activeParadigmId ? "active" : ""}" data-pid="${p.id}">
        <div class="paradigm-tab-name">
          <span>${p.name}</span>
          <span class="paradigm-tab-year">${p.year}</span>
        </div>
        <div class="paradigm-tab-sub">${ns.pick(p.subtitle)}</div>
      </button>
    `
    ).join("");

    tabsRoot.querySelectorAll(".paradigm-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeParadigmId = btn.getAttribute("data-pid");
        renderParadigmExplorer();
      });
    });

    const cur = ns.PARADIGMS.find((x) => x.id === activeParadigmId) || ns.PARADIGMS[0];
    renderParadigmDiagram(cur);
    renderParadigmDetail(cur);
  }

  /* =========================================================================
   * MODULE 6: Five Active Research Directions & Filterable Timeline
   * ========================================================================= */
  function renderDirections() {
    const grid = document.getElementById("directions-grid");
    if (!grid || !ns.DIRECTIONS) return;

    grid.innerHTML = ns.DIRECTIONS.map(
      (d) => `
      <article class="direction-card">
        <div class="direction-head">
          <span class="dot ${d.dot}"></span>
          <h4>${ns.pick(d.title)}</h4>
          <span class="direction-tag">${ns.pick(d.tag)}</span>
        </div>
        <ul class="direction-meta">
          <li><strong>${ns.t("dirLblQ")}</strong>${ns.pick(d.question)}</li>
          <li><strong>${ns.t("dirLblWorks")}</strong><span class="direction-works">${d.works}</span></li>
          <li><strong>${ns.t("dirLblOpen")}</strong>${ns.pick(d.open)}</li>
        </ul>
      </article>
    `
    ).join("");
  }

  function renderTimeline() {
    const listEl = document.getElementById("timeline-list");
    if (!listEl || !ns.TIMELINE) return;

    const items =
      activeTimelineCat === "all"
        ? ns.TIMELINE
        : ns.TIMELINE.filter((x) => x.category === activeTimelineCat);

    listEl.innerHTML = items
      .map(
        (item) => `
      <article class="timeline-card">
        <div class="timeline-top">
          <span class="timeline-year">${item.year}</span>
          <span class="timeline-cat">${ns.pick(item.catLabel)}</span>
        </div>
        <h4>${ns.pick(item.title)}</h4>
        <div class="timeline-authors">${item.authors}</div>
        <p class="timeline-desc">${ns.pick(item.desc)}</p>
      </article>
    `
      )
      .join("");
  }

  function initTimelineFilters() {
    const filterBtns = document.querySelectorAll("[data-tl-filter]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTimelineCat = btn.getAttribute("data-tl-filter");
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        renderTimeline();
      });
    });
  }

  /* =========================================================================
   * Bilingual Language Controller (ZH <-> EN)
   * ========================================================================= */
  function applyLanguage(lang, shouldRedrawSims) {
    ns.lang = lang === "en" ? "en" : "zh";
    state.lang = ns.lang;
    saveState(state);

    document.documentElement.setAttribute("lang", ns.lang === "en" ? "en" : "zh-CN");
    document.title = ns.t("pageTitle");

    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      const target = btn.getAttribute("data-lang-switch");
      btn.classList.toggle("active", target === ns.lang);
      btn.setAttribute("aria-pressed", target === ns.lang ? "true" : "false");
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = ns.t(key);
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      el.innerHTML = ns.t(key);
    });

    updateThemeButton();
    updateProgressUI();
    renderParadigmExplorer();
    renderDirections();
    renderTimeline();

    if (shouldRedrawSims && typeof ns.redrawAllSims === "function") {
      ns.redrawAllSims();
    }
  }

  /* =========================================================================
   * Navigation, Scrollspy, Mobile Drawer & Global Listeners
   * ========================================================================= */
  function initShell() {
    applyTheme(state.theme || "light");

    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang-switch");
        if (nextLang !== ns.lang) {
          applyLanguage(nextLang, true);
        }
      });
    });

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    }

    const resetAllBtn = document.getElementById("reset-progress");
    if (resetAllBtn) {
      resetAllBtn.addEventListener("click", () => {
        state.completed = [];
        saveState(state);
        updateProgressUI();
      });
    }

    document.querySelectorAll(".done-toggle-btn[data-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mod");
        const set = new Set(state.completed || []);
        if (set.has(id)) set.delete(id);
        else set.add(id);
        state.completed = Array.from(set);
        saveState(state);
        updateProgressUI();
      });
    });

    // Mobile sidebar toggle
    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
      });
      sidebar.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => sidebar.classList.remove("open"));
      });
    }

    // Reading progress bar + scrollspy
    const progressFill = document.getElementById("reading-progress-fill");
    const sections = Array.from(document.querySelectorAll("section.module[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-mod]"));

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressFill && docHeight > 0) {
        progressFill.style.width = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) + "%";
      }

      let activeMod = sections[0] ? sections[0].id : "";
      const offset = scrollTop + 140;
      for (const sec of sections) {
        if (sec.offsetTop <= offset) activeMod = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("data-mod") === activeMod);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Debounced resize redraw for crisp Canvas rendering
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (typeof ns.redrawAllSims === "function") ns.redrawAllSims();
      }, 120);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShell();
    initTimelineFilters();
    applyLanguage(ns.lang, false);
    if (typeof ns.initDynamicsSim === "function") ns.initDynamicsSim();
    if (typeof ns.initVerifierSim === "function") ns.initVerifierSim();
    if (typeof ns.initArchiveSim === "function") ns.initArchiveSim();
    if (typeof ns.initCollapseSim === "function") ns.initCollapseSim();
  });
})(window.RSITutorial);
