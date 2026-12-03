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
    return { theme: "light", lang: "zh" };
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

  const MOON_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  function updateThemeButton() {
    const isDark = state.theme === "dark";
    const label = isDark ? ns.t("themeToLight") : ns.t("themeToDark");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
    });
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
    const paperLink = p.paperUrl
      ? `<a class="paper-link-pill" href="${p.paperUrl}" target="_blank" rel="noopener noreferrer">${p.paperLabel || "Paper"} ↗</a>`
      : "";
    detailRoot.innerHTML = `
      <div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
          <h4>${p.name} <span style="font-weight:500;color:var(--ink-muted);font-size:0.84rem">(${p.year})</span></h4>
          ${paperLink}
        </div>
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

    grid.innerHTML = ns.DIRECTIONS.map((d) => {
      const worksHtml = Array.isArray(d.works)
        ? d.works
            .map(
              (w) =>
                `<a class="dir-work-chip" href="${w.url}" target="_blank" rel="noopener noreferrer">${w.label} ↗</a>`
            )
            .join("")
        : `<span class="direction-works">${d.works}</span>`;
      return `
      <article class="direction-card">
        <div class="direction-head">
          <span class="dot ${d.dot}"></span>
          <h4>${ns.pick(d.title)}</h4>
          <span class="direction-tag">${ns.pick(d.tag)}</span>
        </div>
        <ul class="direction-meta">
          <li><strong>${ns.t("dirLblQ")}</strong>${ns.pick(d.question)}</li>
          <li><strong>${ns.t("dirLblWorks")}</strong><div class="dir-works-wrap">${worksHtml}</div></li>
          <li><strong>${ns.t("dirLblOpen")}</strong>${ns.pick(d.open)}</li>
        </ul>
      </article>
    `;
    }).join("");
  }

  function renderTimeline() {
    const listEl = document.getElementById("timeline-list");
    const countEl = document.getElementById("timeline-count");
    if (!listEl || !ns.TIMELINE) return;

    const items =
      activeTimelineCat === "all"
        ? ns.TIMELINE
        : activeTimelineCat === "key"
          ? ns.TIMELINE.filter((x) => x.tier === "milestone" || x.tier === "impact")
          : ns.TIMELINE.filter((x) => x.category === activeTimelineCat);

    if (countEl) countEl.textContent = ns.t("tlCount", items.length);

    listEl.innerHTML = items
      .map((item) => {
        const links = item.links || [];
        const titleText = ns.pick(item.title);
        const titleHtml =
          links.length === 1
            ? `<a class="timeline-title-link" href="${links[0].url}" target="_blank" rel="noopener noreferrer">${titleText}</a>`
            : titleText;
        const tierBadge =
          item.tier === "milestone"
            ? `<span class="tier-badge milestone">${ns.t("tierMilestone")}</span>`
            : item.tier === "impact"
              ? `<span class="tier-badge impact">${ns.t("tierImpact")}</span>`
              : "";
        const cardCls =
          item.tier === "milestone"
            ? "timeline-card is-milestone"
            : item.tier === "impact"
              ? "timeline-card is-impact"
              : "timeline-card";
        const linksHtml = links.length
          ? `<div class="timeline-links">${links
              .map(
                (lk) =>
                  `<a class="paper-link-pill" href="${lk.url}" target="_blank" rel="noopener noreferrer">${ns.pick(lk.label)} ↗</a>`
              )
              .join("")}</div>`
          : "";

        return `
      <article class="${cardCls}">
        <div class="timeline-top">
          <div class="timeline-top-left">
            <span class="timeline-year">${item.year}</span>
            ${tierBadge}
          </div>
          <span class="timeline-cat">${ns.pick(item.catLabel)}</span>
        </div>
        <h4>${titleHtml}</h4>
        <div class="timeline-authors">${item.authors}</div>
        <p class="timeline-desc">${ns.pick(item.desc)}</p>
        ${linksHtml}
      </article>
    `;
      })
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

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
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
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (typeof ns.redrawAllSims === "function") ns.redrawAllSims();
      });
    }
  });
})(window.RSITutorial);
