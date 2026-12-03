window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  const STORAGE_KEY = "rsi_landscape_state_v1";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // Ignore storage errors
    }
    return { theme: "light", lang: "zh" };
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {
      // Ignore storage errors
    }
  }

  const state = loadState();
  ns.lang = state.lang === "en" ? "en" : "zh";

  let activeTargetId = "model";
  let targetViewMode = "interactive"; // "interactive" | "all"
  let activeRecipeId = null;
  let activeLevelId = "L2";
  let activeLitFilter = "all";

  const MOON_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  function updateThemeButtons() {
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
    updateThemeButtons();
  }

  function renderPaperChips(papers) {
    return (
      '<div class="paper-chips">' +
      (papers || [])
        .map(
          (p) =>
            `<a class="paper-chip" href="${p.url}" target="_blank" rel="noopener noreferrer">${p.label} ↗</a>`
        )
        .join("") +
      "</div>"
    );
  }

  /* =========================================================================
   * SECTION 01: Interactive 7-Target System Map & Detailed Breakdown
   * ========================================================================= */
  function renderTargetBlock(t) {
    const rowsHtml = t.rows
      .map(
        (r) => `
      <tr>
        <td><strong>${ns.pick(r.name)}</strong></td>
        <td>${ns.pick(r.desc)}</td>
        <td>${renderPaperChips(r.papers)}</td>
      </tr>
    `
      )
      .join("");

    return `
      <article class="target-panel" data-target-id="${t.id}">
        <h3><span class="dot ${t.dot}"></span>${ns.pick(t.title)}</h3>
        <p class="target-summary">${ns.pick(t.summary)}</p>
        <div class="formula-box">
          <div class="formula-expr">${t.formulaHtml}</div>
          <div class="formula-note">${ns.pick(t.formulaNote)}</div>
        </div>
        <div class="table-wrap">
          <table class="editorial-table">
            <thead>
              <tr>
                <th style="width:24%">${ns.t("thSubdir")}</th>
                <th style="width:44%">${ns.t("thContent")}</th>
                <th style="width:32%">${ns.t("thWorks")}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="editorial-note"><strong>${ns.t("lblCoreProblem")}</strong>${ns.pick(t.challenge)}</div>
      </article>
    `;
  }

  function renderTargets() {
    const tabsEl = document.getElementById("target-tabs");
    const contentEl = document.getElementById("target-content");
    if (!tabsEl || !contentEl || !ns.TARGETS) return;

    // Highlight active node on SVG
    document.querySelectorAll("[data-svg-target]").forEach((node) => {
      const tid = node.getAttribute("data-svg-target");
      node.classList.toggle("active", targetViewMode === "interactive" && tid === activeTargetId);
    });

    // Mode toggle buttons
    document.querySelectorAll("[data-target-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-target-view") === targetViewMode);
    });

    if (targetViewMode === "all") {
      tabsEl.style.display = "none";
      contentEl.innerHTML = ns.TARGETS.map(renderTargetBlock).join("");
    } else {
      tabsEl.style.display = "flex";
      tabsEl.innerHTML = ns.TARGETS.map(
        (t) => `
        <button type="button" class="target-tab ${t.id === activeTargetId ? "active" : ""}" data-pick-target="${t.id}">
          <span class="dot ${t.dot}"></span>
          <span>${t.num} ${ns.pick(t.short)}</span>
        </button>
      `
      ).join("");

      tabsEl.querySelectorAll("[data-pick-target]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTargetId = btn.getAttribute("data-pick-target");
          renderTargets();
        });
      });

      const cur = ns.TARGETS.find((x) => x.id === activeTargetId) || ns.TARGETS[0];
      contentEl.innerHTML = renderTargetBlock(cur);
    }
  }

  function initTargetInteractions() {
    document.querySelectorAll("[data-svg-target]").forEach((node) => {
      const activate = () => {
        activeTargetId = node.getAttribute("data-svg-target");
        targetViewMode = "interactive";
        renderTargets();
      };
      node.addEventListener("click", activate);
      node.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          activate();
        }
      });
    });

    document.querySelectorAll("[data-target-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        targetViewMode = btn.getAttribute("data-target-view");
        renderTargets();
      });
    });
  }

  /* =========================================================================
   * SECTION 02: Seven Solution Mechanisms + Combinatorial Recipes + Opt Table
   * ========================================================================= */
  function renderMechanisms() {
    const recipeBtns = document.getElementById("recipe-btns");
    const recipeNote = document.getElementById("recipe-note");
    const mechGrid = document.getElementById("mechanism-grid");
    const optBody = document.getElementById("opt-table-body");
    if (!recipeBtns || !mechGrid || !optBody || !ns.MECHANISMS) return;

    const activeRecipe = ns.SYSTEM_RECIPES.find((r) => r.id === activeRecipeId) || null;
    const highlightSet = activeRecipe ? new Set(activeRecipe.mechanisms) : null;

    recipeBtns.innerHTML =
      `<button type="button" class="preset-btn ${activeRecipeId === null ? "active" : ""}" data-recipe="none">${ns.t("s2ComboClear")}</button>` +
      ns.SYSTEM_RECIPES.map(
        (r) =>
          `<button type="button" class="preset-btn ${activeRecipeId === r.id ? "active" : ""}" data-recipe="${r.id}">${r.name}</button>`
      ).join("");

    recipeBtns.querySelectorAll("[data-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rid = btn.getAttribute("data-recipe");
        activeRecipeId = rid === "none" ? null : activeRecipeId === rid ? null : rid;
        renderMechanisms();
      });
    });

    if (recipeNote) {
      if (activeRecipe) {
        const sep = ns.lang === "en" ? ": " : "：";
        recipeNote.hidden = false;
        recipeNote.innerHTML = `<strong>${activeRecipe.name}${sep}</strong>${ns.pick(activeRecipe.note)}`;
      } else {
        recipeNote.hidden = true;
      }
    }

    mechGrid.innerHTML = ns.MECHANISMS.map((m) => {
      const cls = highlightSet
        ? highlightSet.has(m.id)
          ? "mechanism-item is-highlight"
          : "mechanism-item is-dim"
        : "mechanism-item";
      return `
        <article class="${cls}">
          <div class="mechanism-head">
            <span class="mechanism-num">${m.num}</span>
            <h4>${ns.pick(m.title)}</h4>
          </div>
          <p>${ns.pick(m.desc)}</p>
          ${renderPaperChips(m.papers)}
        </article>
      `;
    }).join("");

    optBody.innerHTML = ns.MECHANISMS.map(
      (m) => `
      <tr>
        <td><strong>${ns.pick(m.title)}</strong></td>
        <td>${ns.pick(m.optView)}</td>
      </tr>
    `
    ).join("");
  }

  /* =========================================================================
   * SECTION 03: L0 - L4 Interactive Recursiveness Ladder
   * ========================================================================= */
  function renderLadder() {
    const listEl = document.getElementById("ladder-list");
    const detailEl = document.getElementById("ladder-detail");
    if (!listEl || !detailEl || !ns.LEVELS) return;

    listEl.innerHTML = ns.LEVELS.map(
      (lv) => `
      <button type="button" class="ladder-row ${lv.id === activeLevelId ? "active" : ""}" data-level="${lv.id}">
        <span class="ladder-code">${lv.code}</span>
        <div class="ladder-meta">
          <strong>${ns.pick(lv.name)}</strong>
          <span>${ns.pick(lv.short)}</span>
        </div>
        <div class="ladder-bar-track" aria-hidden="true">
          <div class="ladder-bar-fill" style="width:${lv.widthPct}%"></div>
        </div>
      </button>
    `
    ).join("");

    listEl.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLevelId = btn.getAttribute("data-level");
        renderLadder();
      });
    });

    const cur = ns.LEVELS.find((x) => x.id === activeLevelId) || ns.LEVELS[2];
    detailEl.innerHTML = `
      <h4>${cur.code} · ${ns.pick(cur.name)}</h4>
      <div><strong>${ns.t("s3LblChanges")}</strong>${ns.pick(cur.changes)}</div>
      <div class="ladder-detail-line">
        <strong>${ns.t("s3LblAgent")}</strong>
        ${renderPaperChips(cur.agentAnchors)}
      </div>
      <div class="ladder-detail-line">
        <strong>${ns.t("s3LblModel")}</strong>
        ${renderPaperChips(cur.modelAnchors)}
      </div>
      <div><strong>${ns.t("s3LblStatus")}</strong>${ns.pick(cur.status)}</div>
    `;
  }

  /* =========================================================================
   * SECTION 04: Ten Open Scientific Problems & Multi-Axis Literature Library
   * ========================================================================= */
  function renderProblems() {
    const tbody = document.getElementById("problems-table-body");
    if (!tbody || !ns.PROBLEMS) return;
    tbody.innerHTML = ns.PROBLEMS.map(
      (p) => `
      <tr>
        <td><strong>${p.dir}</strong></td>
        <td>${ns.pick(p.q)}</td>
        <td style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-muted)">${p.rel}</td>
      </tr>
    `
    ).join("");
  }

  const TARGET_BADGE_MAP = {
    model: { zh: "1.1 Model", en: "1.1 Model" },
    prompt: { zh: "1.2 Prompt", en: "1.2 Prompt" },
    memory: { zh: "1.3 Memory", en: "1.3 Memory" },
    tool: { zh: "1.4 Tool", en: "1.4 Tool" },
    architecture: { zh: "1.5 Architecture", en: "1.5 Architecture" },
    evaluator: { zh: "1.6 Evaluator", en: "1.6 Evaluator" },
    meta: { zh: "1.7 Meta-level", en: "1.7 Meta-level" },
    survey: { zh: "综述与评测", en: "Survey / Limit" }
  };

  // Crisp minimalist venue icons for literature cards (inline in card header, zero extra row)
  const ICON_ARXIV =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3.842 0a1 1 0 0 0-.922.608c-.153.369-.044.627.294 1.111l6.919 8.36l-1.023 1.106a1.04 1.04 0 0 0 .003 1.423l1.23 1.313l-5.44 6.444c-.28.3-.453.823-.297 1.199a1.025 1.025 0 0 0 .959.635a.91.91 0 0 0 .689-.34l5.783-6.126l7.49 8.005a.85.85 0 0 0 .684.26a.96.96 0 0 0 .877-.615c.158-.377-.017-.75-.306-1.14L13.73 13.9l1.064-1.13a.963.963 0 0 0 .009-1.316L4.633.464S4.26.01 3.867 0zm0 .272h.017c.218.005.487.272.564.364l.005.006l.005.005l10.17 10.99a.69.69 0 0 1-.008.946l-1.066 1.133l-1.498-1.772l-8.6-10.39c-.328-.472-.352-.619-.26-.841a.73.73 0 0 1 .671-.44Zm14.341 1.57a.88.88 0 0 0-.655.242l-5.696 6.158l1.694 1.832l5.309-6.514c.325-.433.479-.66.325-1.029a1.12 1.12 0 0 0-.977-.689m-7.655 12.282l1.318 1.414l-5.786 6.13a.65.65 0 0 1-.496.26a.75.75 0 0 1-.706-.467c-.112-.269.036-.687.244-.909l.005-.005l.005-.006z"/></svg>';
  const ICON_NATURE =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><text x="12" y="17.5" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-weight="700" font-size="18">n</text></svg>';
  const ICON_GITHUB =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.85.09-.67.35-1.12.63-1.38-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"/></svg>';
  const ICON_DOI =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>';
  const ICON_WEB =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

  function renderVenueIconLink(lk) {
    const u = lk.url || "";
    let icon = ICON_WEB;
    let kind = "web";
    if (u.includes("arxiv.org")) {
      icon = ICON_ARXIV;
      kind = "arxiv";
    } else if (u.includes("10.1038/")) {
      icon = ICON_NATURE;
      kind = "nature";
    } else if (u.includes("github.com")) {
      icon = ICON_GITHUB;
      kind = "github";
    } else if (u.includes("doi.org")) {
      icon = ICON_DOI;
      kind = "doi";
    }
    return `<a class="venue-icon-btn kind-${kind}" href="${u}" target="_blank" rel="noopener noreferrer" title="${lk.label}" aria-label="${lk.label}">${icon}</a>`;
  }

  function renderLiterature() {
    const listEl = document.getElementById("lit-list");
    const countEl = document.getElementById("lit-count");
    if (!listEl || !ns.PAPERS) return;

    const items =
      activeLitFilter === "all"
        ? ns.PAPERS
        : activeLitFilter === "key"
          ? ns.PAPERS.filter((x) => x.tier === "milestone" || x.tier === "impact")
          : ns.PAPERS.filter((x) => x.target === activeLitFilter);

    if (countEl) countEl.textContent = ns.t("litCount", items.length);

    listEl.innerHTML = items
      .map((item) => {
        const links = item.links || [];
        const titleText = ns.pick(item.title);
        const titleHtml =
          links.length === 1
            ? `<a class="timeline-title-link" href="${links[0].url}" target="_blank" rel="noopener noreferrer">${titleText}</a>`
            : titleText;

        const levelObj = (ns.LEVELS || []).find((lv) => lv.id === item.level);
        const sepColon = ns.lang === "en" ? ": " : "：";
        const levelTip = levelObj
          ? `${levelObj.code} · ${ns.pick(levelObj.name)}${sepColon}${ns.pick(levelObj.short)}`
          : item.level;

        const tierHtml =
          item.tier === "milestone"
            ? `<span class="meta-sep" aria-hidden="true">·</span><span class="tier-badge milestone">${ns.t("tierMilestone")}</span>`
            : item.tier === "impact"
              ? `<span class="meta-sep" aria-hidden="true">·</span><span class="tier-badge impact">${ns.t("tierImpact")}</span>`
              : "";

        const cardCls =
          item.tier === "milestone"
            ? "timeline-card is-milestone"
            : item.tier === "impact"
              ? "timeline-card is-impact"
              : "timeline-card";

        const catText = ns.pick(TARGET_BADGE_MAP[item.target] || { zh: item.target, en: item.target });
        const iconsHtml = links.map(renderVenueIconLink).join("");

        return `
          <article class="${cardCls}">
            <div class="timeline-top">
              <div class="timeline-meta">
                <span class="timeline-year">${item.year}</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span class="timeline-cat">${catText}</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span class="level-tag" title="${levelTip}">${item.level}</span>
                ${tierHtml}
              </div>
              <div class="venue-icon-group">${iconsHtml}</div>
            </div>
            <h4>${titleHtml}</h4>
            <div class="timeline-authors">${item.authors}</div>
            <p class="timeline-desc">${ns.pick(item.desc)}</p>
          </article>
        `;
      })
      .join("");
  }

  function initLiteratureFilters() {
    const btns = document.querySelectorAll("[data-lit-filter]");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLitFilter = btn.getAttribute("data-lit-filter");
        btns.forEach((b) => b.classList.toggle("active", b === btn));
        renderLiterature();
      });
    });
  }

  /* =========================================================================
   * Bilingual Language Controller (ZH <-> EN)
   * ========================================================================= */
  function applyLanguage(lang) {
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
      el.textContent = ns.t(el.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = ns.t(el.getAttribute("data-i18n-html"));
    });

    updateThemeButtons();
    const fb = document.getElementById("feedback-link");
    if (fb) {
      const tip = ns.t("feedbackTip");
      fb.setAttribute("title", tip);
      fb.setAttribute("aria-label", tip);
    }
    renderTargets();
    renderMechanisms();
    renderLadder();
    renderProblems();
    renderLiterature();
  }

  /* =========================================================================
   * Shell Init: Theme, Lang Switch, Mobile Drawer, Scrollspy
   * ========================================================================= */
  function initShell() {
    applyTheme(state.theme || "light");

    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang-switch");
        if (nextLang !== ns.lang) applyLanguage(nextLang);
      });
    });

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    });

    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
      sidebar.querySelectorAll(".nav-link").forEach((a) => {
        a.addEventListener("click", () => sidebar.classList.remove("open"));
      });
    }

    const progressFill = document.getElementById("reading-progress-fill");
    const sections = Array.from(document.querySelectorAll("section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-sec]"));

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressFill && docHeight > 0) {
        progressFill.style.width = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) + "%";
      }

      let activeSec = sections[0] ? sections[0].id : "";
      const offset = scrollTop + 150;
      for (const sec of sections) {
        if (sec.offsetTop <= offset) activeSec = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("data-sec") === activeSec);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShell();
    initTargetInteractions();
    initLiteratureFilters();
    applyLanguage(ns.lang);
  });
})(window.RSITutorial);
