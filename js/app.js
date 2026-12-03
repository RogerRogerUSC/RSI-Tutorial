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
    return { theme: "light", lang: "en" };
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {
      // Ignore storage errors
    }
  }

  const state = loadState();
  ns.lang = state.lang === "zh" ? "zh" : "en";

  let activeTargetId = "model";
  let targetViewMode = "interactive"; // "interactive" | "all"
  let activeRecipeId = null;
  let activeLevelId = "L2";
  let activeQuadId = "autoscript";
  let activeLitFilter = "all";
  let activeEraFilter = null;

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
    const contentEl = document.getElementById("target-content");
    if (!contentEl || !ns.TARGETS) return;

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
      contentEl.innerHTML = ns.TARGETS.map(renderTargetBlock).join("");
    } else {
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
   * SECTION 02: Seven Solution Mechanisms + Interactive Optimization Loop
   * ========================================================================= */
  function renderMechanisms() {
    const recipeBtns = document.getElementById("recipe-btns");
    const recipeNote = document.getElementById("recipe-note");
    const mechGrid = document.getElementById("mechanism-grid");
    if (!recipeBtns || !mechGrid || !ns.MECHANISMS) return;

    const activeRecipe = ns.SYSTEM_RECIPES.find((r) => r.id === activeRecipeId) || null;
    const highlightSet = activeRecipe ? new Set(activeRecipe.mechanisms) : null;
    const nodeSet = activeRecipe ? new Set(activeRecipe.loopNodes || []) : null;
    const arcSet = activeRecipe ? new Set(activeRecipe.loopArcs || []) : null;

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

    // Sync interactive optimization loop SVG highlights
    const loopSvg = document.getElementById("opt-loop-svg");
    if (loopSvg) {
      loopSvg.querySelectorAll("[data-loop-node]").forEach((el) => {
        const nid = el.getAttribute("data-loop-node");
        el.classList.toggle("is-active", Boolean(nodeSet && nodeSet.has(nid)));
        el.classList.toggle("is-dim", Boolean(nodeSet && !nodeSet.has(nid)));
      });
      loopSvg.querySelectorAll("[data-loop-arc]").forEach((el) => {
        const aid = el.getAttribute("data-loop-arc");
        el.classList.toggle("is-active", Boolean(arcSet && arcSet.has(aid)));
        el.classList.toggle("is-dim", Boolean(arcSet && !arcSet.has(aid)));
      });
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
          <div class="mechanism-opt"><span class="mechanism-opt-lbl">${ns.t("s2OptPrefix")}</span>${ns.pick(m.optView)}</div>
          ${renderPaperChips(m.papers)}
        </article>
      `;
    }).join("");
  }

  /* =========================================================================
   * SECTION 03: L0 - L4 Interactive Horizontal Recursiveness Stepper + 2D Map
   * ========================================================================= */
  function renderLadder() {
    const listEl = document.getElementById("ladder-list");
    const detailEl = document.getElementById("ladder-detail");
    if (!listEl || !detailEl || !ns.LEVELS) return;

    const activeIdx = Math.max(
      0,
      ns.LEVELS.findIndex((x) => x.id === activeLevelId)
    );

    listEl.innerHTML = ns.LEVELS.map((lv, idx) => {
      const cls =
        idx === activeIdx
          ? "ladder-step active"
          : idx < activeIdx
            ? "ladder-step is-passed"
            : "ladder-step";
      return `
      <button type="button" role="tab" class="${cls}" data-level="${lv.id}" aria-selected="${idx === activeIdx ? "true" : "false"}">
        <span class="ladder-code">${lv.code}</span>
        <span class="ladder-label">${ns.pick(lv.label || lv.name)}</span>
      </button>
    `;
    }).join("");

    listEl.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLevelId = btn.getAttribute("data-level");
        renderLadder();
      });
    });

    const cur = ns.LEVELS[activeIdx] || ns.LEVELS[2];
    detailEl.innerHTML = `
      <div class="ladder-detail-head">
        <h4>${cur.code} · ${ns.pick(cur.name)}</h4>
        <p class="ladder-detail-short">${ns.pick(cur.short)}</p>
      </div>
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

  function renderQuadrant() {
    const chartEl = document.getElementById("quadrant-chart");
    const detailEl = document.getElementById("quadrant-detail");
    if (!chartEl || !detailEl || !ns.QUADRANT_POINTS) return;

    const left = 78;
    const right = 782;
    const top = 48;
    const bottom = 288;
    const width = right - left;
    const height = bottom - top;
    const midX = left + width * 0.5;
    const midY = bottom - height * 0.5;

    const levels = ["L0", "L1", "L2", "L3", "L4"];
    const gridLines = levels
      .map((lv, idx) => {
        const y = bottom - (idx / 4) * height;
        const dash = idx === 2 ? ' stroke-dasharray="5 4" stroke="var(--border-strong)"' : ' stroke="var(--border)"';
        return `
          <line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke-width="${idx === 0 ? 1.4 : 1}"${dash} />
          <text x="${left - 14}" y="${y + 4}" text-anchor="end" font-family="var(--font-mono)" font-size="12" font-weight="700" fill="var(--ink-muted)">${lv}</text>
        `;
      })
      .join("");

    const pointsHtml = ns.QUADRANT_POINTS.map((pt) => {
      const cx = +(left + (pt.x / 100) * width).toFixed(1);
      const cy = +(bottom - (pt.y / 4) * height).toFixed(1);
      const isActive = pt.id === activeQuadId;
      const isLeft = pt.anchor === "left";
      const tx = isLeft ? cx - 14 : cx + 14;
      const tAnchor = isLeft ? "end" : "start";
      const fillVar =
        pt.tone === "amber"
          ? "var(--amber)"
          : pt.tone === "primary"
            ? "var(--primary)"
            : pt.tone === "target"
              ? "none"
              : "var(--ink-muted)";
      const strokeVar =
        pt.tone === "target" ? "var(--amber)" : isActive ? "var(--ink)" : fillVar;

      return `
        <g class="quad-point ${isActive ? "active" : ""}" data-quad-id="${pt.id}" tabindex="0" role="button" aria-label="${ns.pick(pt.label)}">
          ${isActive ? `<circle cx="${cx}" cy="${cy}" r="14" fill="${pt.tone === "amber" || pt.tone === "target" ? "var(--amber-soft)" : "var(--primary-soft)"}" stroke="${strokeVar}" stroke-width="1.4" />` : ""}
          <circle cx="${cx}" cy="${cy}" r="${pt.tone === "target" ? 7.5 : 6.5}" fill="${fillVar}" stroke="${strokeVar}" stroke-width="${pt.tone === "target" ? 2 : 1.6}" ${pt.tone === "target" ? 'stroke-dasharray="3 2"' : ""} />
          <text x="${tx}" y="${cy + 4.5}" text-anchor="${tAnchor}" font-size="13" font-weight="${isActive ? 700 : 600}" fill="${isActive ? "var(--ink)" : "var(--ink-secondary)"}">${ns.pick(pt.label)}</text>
        </g>
      `;
    }).join("");

    chartEl.innerHTML = `
      <svg viewBox="0 0 820 332" class="anatomy-svg" role="img" aria-label="Autonomy versus Recursiveness Quadrant Map">
        <!-- Top quadrant labels (cleanly above top border, zero collision) -->
        <text x="${left}" y="28" font-size="12" font-weight="700" fill="var(--amber)">${ns.t("quadZoneTL")}</text>
        <text x="${right}" y="28" text-anchor="end" font-size="12" font-weight="700" fill="var(--ink-muted)">${ns.t("quadZoneTR")}</text>

        <!-- Plot frame & crosshairs -->
        <line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="var(--border-strong)" stroke-width="1.4" />
        <line x1="${midX}" y1="${top}" x2="${midX}" y2="${bottom}" stroke="var(--border-strong)" stroke-width="1.1" stroke-dasharray="5 4" />
        ${gridLines}

        <!-- Bottom quadrant quiet labels -->
        <text x="${left + 10}" y="${midY + 20}" font-size="11.5" font-weight="600" fill="var(--ink-muted)" opacity="0.85">${ns.t("quadZoneBL")}</text>
        <text x="${right - 10}" y="${midY + 20}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink-muted)" opacity="0.85">${ns.t("quadZoneBR")}</text>

        <!-- Data points -->
        ${pointsHtml}

        <!-- X-axis labels -->
        <text x="${left}" y="314" font-size="12" fill="var(--ink-muted)">${ns.t("quadLowAuto")}</text>
        <text x="${midX}" y="314" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink-secondary)">${ns.t("quadAxisX")}</text>
        <text x="${right}" y="314" text-anchor="end" font-size="12" fill="var(--ink-muted)">${ns.t("quadHighAuto")}</text>
      </svg>
    `;

    chartEl.querySelectorAll("[data-quad-id]").forEach((node) => {
      const pick = () => {
        activeQuadId = node.getAttribute("data-quad-id");
        renderQuadrant();
      };
      node.addEventListener("click", pick);
      node.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          pick();
        }
      });
    });

    const cur = ns.QUADRANT_POINTS.find((p) => p.id === activeQuadId) || ns.QUADRANT_POINTS[1];
    const papersHtml =
      cur.papers && cur.papers.length
        ? `<div class="quad-detail-papers"><strong>${ns.t("quadLblWorks")}</strong>${renderPaperChips(cur.papers)}</div>`
        : "";
    detailEl.innerHTML = `
      <div class="quad-detail-top">
        <strong>${ns.pick(cur.label)}</strong>
        <span class="quad-zone-pill">${ns.pick(cur.zone)}</span>
      </div>
      <p>${ns.pick(cur.desc)}</p>
      ${papersHtml}
    `;
  }

  /* =========================================================================
   * SECTION 04: Grouped Scientific Problems & Multi-Axis Literature Library
   * ========================================================================= */
  function renderProblems() {
    const host = document.getElementById("problem-pillars");
    if (!host || !ns.PROBLEMS || !ns.PROBLEM_GROUPS) return;

    host.innerHTML = ns.PROBLEM_GROUPS.map((grp) => {
      const items = ns.PROBLEMS.filter((p) => p.group === grp.id);
      return `
        <div class="problem-pillar">
          <div class="pillar-head">
            <span class="dot ${grp.dot}"></span>
            <h4>${ns.pick(grp.title)}</h4>
            <span class="pillar-count">${items.length}</span>
          </div>
          <div class="problem-grid">
            ${items
              .map(
                (p) => `
              <article class="problem-item">
                <div class="problem-title-row">
                  <span class="problem-num">${p.num}</span>
                  <strong>${p.dir}</strong>
                </div>
                <p>${ns.pick(p.q)}</p>
                <span class="problem-rel">${p.rel}</span>
              </article>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }).join("");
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

  function getPaperEra(year) {
    if (year === "2022") return "2022";
    if (year === "2023") return "2023";
    if (year === "2024") return "2024";
    if (year === "2025") return "2025";
    if (year === "2026" || year === "2025/26") return "2026";
    return "early";
  }

  function renderYearChart(targetItems) {
    const host = document.getElementById("year-chart");
    if (!host) return;

    const eras = [
      { id: "early", label: ns.t("yearEraEarly") },
      { id: "2022", label: "2022" },
      { id: "2023", label: "2023" },
      { id: "2024", label: "2024" },
      { id: "2025", label: "2025" },
      { id: "2026", label: ns.t("yearEra2026") }
    ];

    const counts = {};
    const milestones = {};
    eras.forEach((e) => {
      counts[e.id] = 0;
      milestones[e.id] = 0;
    });
    targetItems.forEach((p) => {
      const era = getPaperEra(p.year);
      counts[era] = (counts[era] || 0) + 1;
      if (p.tier === "milestone") milestones[era] = (milestones[era] || 0) + 1;
    });

    const maxCount = Math.max(1, ...eras.map((e) => counts[e.id]));
    const activeEraObj = activeEraFilter ? eras.find((e) => e.id === activeEraFilter) : null;

    host.innerHTML = `
      <div class="year-chart-head">
        <span class="year-chart-title">${ns.t("yearChartTitle")}</span>
        ${
          activeEraObj
            ? `<button type="button" class="year-reset-btn" data-era-reset>${ns.t("yearActivePrefix")}${activeEraObj.label} ×</button>`
            : ""
        }
      </div>
      <div class="year-bars">
        ${eras
          .map((e) => {
            const c = counts[e.id];
            const m = milestones[e.id];
            const hPct = c > 0 ? Math.max(14, Math.round((c / maxCount) * 100)) : 0;
            const mPct = c > 0 ? Math.round((m / c) * 100) : 0;
            const isAct = activeEraFilter === e.id;
            const isDim = Boolean(activeEraFilter && !isAct);
            return `
              <button type="button" class="year-bar-btn ${isAct ? "active" : ""} ${isDim ? "is-dim" : ""} ${c === 0 ? "is-empty" : ""}" data-era="${e.id}" ${c === 0 ? "disabled" : ""}>
                <span class="year-bar-count">${c}</span>
                <span class="year-bar-track">
                  <span class="year-bar-fill" style="height:${hPct}%">
                    ${m > 0 ? `<span class="year-bar-mile" style="height:${mPct}%"></span>` : ""}
                  </span>
                </span>
                <span class="year-bar-lbl">${e.label}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    host.querySelectorAll("[data-era]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eid = btn.getAttribute("data-era");
        activeEraFilter = activeEraFilter === eid ? null : eid;
        renderLiterature();
      });
    });

    const resetBtn = host.querySelector("[data-era-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeEraFilter = null;
        renderLiterature();
      });
    }
  }

  function renderLiterature() {
    const listEl = document.getElementById("lit-list");
    const countEl = document.getElementById("lit-count");
    if (!listEl || !ns.PAPERS) return;

    const targetItems =
      activeLitFilter === "all"
        ? ns.PAPERS
        : activeLitFilter === "key"
          ? ns.PAPERS.filter((x) => x.tier === "milestone" || x.tier === "impact")
          : ns.PAPERS.filter((x) => x.target === activeLitFilter);

    // Clear era filter if current target slice has no papers in that era
    if (activeEraFilter && !targetItems.some((x) => getPaperEra(x.year) === activeEraFilter)) {
      activeEraFilter = null;
    }

    renderYearChart(targetItems);

    const items = activeEraFilter
      ? targetItems.filter((x) => getPaperEra(x.year) === activeEraFilter)
      : targetItems;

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
    renderQuadrant();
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
