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

  const ORG_RULES = [
    [/Google DeepMind|Google Research|Google Cloud AI|\bGoogle\b|\bDeepMind\b/i, "Google/DM"],
    [/\bMeta\b|Meta FAIR|Meta AI/i, "Meta"],
    [/\bMIT\b|MIT CSAIL/i, "MIT"],
    [/\bStanford\b/i, "Stanford"],
    [/\bTsinghua\b/i, "Tsinghua"],
    [/Sakana AI/i, "Sakana AI"],
    [/\bUIUC\b/i, "UIUC"],
    [/ETH Zurich/i, "ETH Zurich"],
    [/\bCMU\b/i, "CMU"],
    [/\bUBC\b/i, "UBC"],
    [/Shanghai AI Lab/i, "Shanghai AI"],
    [/\bSJTU\b/i, "SJTU"],
    [/Uber AI/i, "Uber AI"],
    [/\bAmazon\b/i, "Amazon"],
    [/\bMicrosoft\b|\bMSRA\b/i, "Microsoft"],
    [/\bKAUST\b/i, "KAUST"],
    [/\bNUS\b|LV-NUS/i, "NUS"],
    [/\bOxford\b/i, "Oxford"],
    [/\bCambridge\b/i, "Cambridge"],
    [/\bTencent\b/i, "Tencent"],
    [/\bPrinceton\b/i, "Princeton"],
    [/UC Berkeley/i, "Berkeley"],
    [/\bOpenAI\b/i, "OpenAI"],
    [/\bApple\b/i, "Apple"],
    [/\bDeepSeek\b/i, "DeepSeek"],
    [/\bNVIDIA\b/i, "NVIDIA"],
    [/Weco AI/i, "Weco AI"],
    [/Scale Labs/i, "Scale Labs"],
    [/\bIDSIA\b/i, "IDSIA"],
    [/Northeastern/i, "Northeastern"],
    [/\bRutgers\b/i, "Rutgers"],
    [/\bToronto\b/i, "Toronto"],
    [/\bUCLA\b/i, "UCLA"],
    [/\bPKU\b/i, "PKU"],
    [/\bUW\b/i, "UW"],
    [/\bHKUST-GZ\b/i, "HKUST-GZ"],
    [/\bBristol\b/i, "Bristol"],
    [/\bMonash\b/i, "Monash"],
    [/LMU Munich/i, "LMU Munich"],
    [/CityU HK/i, "CityU HK"],
    [/\bZJU\b/i, "ZJU"],
    [/\bNTU\b/i, "NTU"],
    [/\bOSU\b/i, "OSU"],
    [/\bUIC\b/i, "UIC"],
    [/\bNJUST\b/i, "NJUST"],
    [/\bUNT\b/i, "UNT"],
    [/St Andrews/i, "St Andrews"]
  ];

  function extractPaperOrgs(authors) {
    const found = [];
    for (const [re, name] of ORG_RULES) {
      if (re.test(authors || "") && !found.includes(name)) found.push(name);
    }
    return found;
  }

  function getPaperEra(year) {
    if (year === "2022") return "2022";
    if (year === "2023") return "2023";
    if (year === "2024") return "2024";
    if (year === "2025") return "2025";
    if (year === "2026" || year === "2025/26") return "2026";
    return "early";
  }

  const ORG_LOGO_MAP = {
    "Google/DM": { file: "assets/logos/google.svg", mode: "contain" },
    Meta: { file: "assets/logos/meta.svg", mode: "contain" },
    MIT: { file: "assets/logos/mit.svg", mode: "contain" },
    Stanford: { file: "assets/logos/stanford.png", mode: "seal" },
    Tsinghua: { file: "assets/logos/tsinghua.png", mode: "seal" },
    "Sakana AI": { file: "assets/logos/sakana.png", mode: "cover" },
    "Uber AI": { file: "assets/logos/uber.png", mode: "cover" },
    Microsoft: { file: "assets/logos/microsoft.svg", mode: "contain" },
    Amazon: { file: "assets/logos/amazon.svg", mode: "contain" },
    NVIDIA: { file: "assets/logos/nvidia.png", mode: "contain" },
    DeepSeek: { file: "assets/logos/deepseek.svg", mode: "contain" },
    "Scale Labs": { file: "assets/logos/scale.svg", mode: "contain" },
    CMU: { file: "assets/logos/cmu.png", mode: "seal" },
    UIUC: { file: "assets/logos/uiuc.svg", mode: "contain" },
    SJTU: { file: "assets/logos/sjtu.png", mode: "seal" },
    "ETH Zurich": { file: "assets/logos/eth.svg", mode: "contain" },
    Berkeley: { file: "assets/logos/berkeley.png", mode: "seal" },
    Oxford: { file: "assets/logos/oxford.png", mode: "contain" },
    Cambridge: { file: "assets/logos/cambridge.png", mode: "contain" },
    Princeton: { file: "assets/logos/princeton.svg", mode: "contain" },
    UBC: { file: "assets/logos/ubc.png", mode: "contain" },
    NUS: { file: "assets/logos/nus.png", mode: "contain" },
    Toronto: { file: "assets/logos/toronto.png", mode: "contain" },
    UCLA: { file: "assets/logos/ucla.svg", mode: "contain" },
    Northeastern: { file: "assets/logos/northeastern.png", mode: "seal" },
    "LMU Munich": { file: "assets/logos/lmu.svg", mode: "contain" },
    "St Andrews": { file: "assets/logos/st-andrews.png", mode: "contain" },
    KAUST: { file: "assets/logos/kaust.svg", mode: "contain" },
    "HKUST-GZ": { file: "assets/logos/hkust.png", mode: "contain" },
    IDSIA: { file: "assets/logos/idsia.png", mode: "cover" }
  };

  function renderOrgLogoSvg(name, cx, cy, count, eraLabel, clipIdx) {
    const tip = `${name} (${ns.t("litCount", count)}, ${eraLabel})`;
    const spec = ORG_LOGO_MAP[name];
    const r = 13;

    if (!spec) {
      const mono = name.slice(0, 2).toUpperCase();
      return `
        <g class="org-logo-badge">
          <title>${tip}</title>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.1" />
          <text x="${cx}" y="${+(cy + 3.5).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="9" font-weight="700" fill="var(--ink-secondary)">${mono}</text>
        </g>
      `;
    }

    const clipId = `logo-clip-${clipIdx}`;
    const size = spec.mode === "cover" ? r * 2 : spec.mode === "seal" ? r * 2 - 2 : r * 2 - 6;
    const half = size / 2;
    const ix = +(cx - half).toFixed(1);
    const iy = +(cy - half).toFixed(1);
    const ratio = spec.mode === "cover" ? "xMidYMid slice" : "xMidYMid meet";

    return `
      <g class="org-logo-badge">
        <title>${tip}</title>
        <defs><clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${r - 0.5}" /></clipPath></defs>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="var(--border-strong)" stroke-width="1.1" />
        <image href="${spec.file}" x="${ix}" y="${iy}" width="${size}" height="${size}" preserveAspectRatio="${ratio}" clip-path="url(#${clipId})" />
      </g>
    `;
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
    const orgStats = {};
    eras.forEach((e) => {
      counts[e.id] = 0;
      milestones[e.id] = 0;
      orgStats[e.id] = {};
    });
    targetItems.forEach((p) => {
      const era = getPaperEra(p.year);
      counts[era] = (counts[era] || 0) + 1;
      const isMile = p.tier === "milestone";
      if (isMile) milestones[era] = (milestones[era] || 0) + 1;
      extractPaperOrgs(p.authors).forEach((org) => {
        if (!orgStats[era][org]) orgStats[era][org] = { c: 0, m: 0 };
        orgStats[era][org].c += 1;
        if (isMile) orgStats[era][org].m += 1;
      });
    });

    const topOrgsByEra = {};
    eras.forEach((e) => {
      topOrgsByEra[e.id] = Object.entries(orgStats[e.id])
        .sort((a, b) => b[1].c - a[1].c || b[1].m - a[1].m || a[0].localeCompare(b[0]))
        .slice(0, 3)
        .map(([name, st]) => ({ name, c: st.c }));
    });

    const rawMax = Math.max(1, ...eras.map((e) => counts[e.id]));
    let yMax;
    let tickStep;
    if (rawMax <= 4) {
      yMax = 4;
      tickStep = 1;
    } else if (rawMax <= 8) {
      yMax = 8;
      tickStep = 2;
    } else if (rawMax <= 12) {
      yMax = 12;
      tickStep = 3;
    } else if (rawMax <= 20) {
      yMax = 20;
      tickStep = 5;
    } else if (rawMax <= 30) {
      yMax = 30;
      tickStep = 10;
    } else {
      yMax = Math.ceil(rawMax / 10) * 10;
      tickStep = Math.ceil(yMax / 4 / 5) * 5 || 10;
    }

    const left = 78;
    const right = 778;
    const top = 74;
    const bottom = 210;
    const plotW = right - left;
    const plotH = bottom - top;
    const stepX = plotW / (eras.length - 1);

    const pts = eras.map((e, i) => {
      const c = counts[e.id];
      const m = milestones[e.id];
      const x = +(left + i * stepX).toFixed(1);
      const y = +(bottom - (c / yMax) * plotH).toFixed(1);
      const ym = +(bottom - (m / yMax) * plotH).toFixed(1);
      return { id: e.id, label: e.label, c, m, x, y, ym, topOrgs: topOrgsByEra[e.id] };
    });

    const totalLine = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const totalArea = `M ${pts[0].x} ${bottom} ` + pts.map((p) => `L ${p.x} ${p.y}`).join(" ") + ` L ${pts[pts.length - 1].x} ${bottom} Z`;
    const mileLine = pts.map((p) => `${p.x},${p.ym}`).join(" ");

    const ticks = [];
    for (let v = 0; v <= yMax; v += tickStep) ticks.push(v);
    if (ticks[ticks.length - 1] < yMax) ticks.push(yMax);

    const gridHtml = ticks
      .map((v) => {
        const y = +(bottom - (v / yMax) * plotH).toFixed(1);
        return `
          <line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="var(--border)" stroke-width="${v === 0 ? 1.3 : 1}" ${v === 0 ? "" : 'stroke-dasharray="4 4"'} />
          <text x="${left - 34}" y="${y + 4}" text-anchor="end" font-family="var(--font-mono)" font-size="11.5" fill="var(--ink-muted)">${v}</text>
        `;
      })
      .join("");

    let clipSeq = 0;
    const nodesHtml = pts
      .map((p) => {
        const isAct = activeEraFilter === p.id;
        const isDim = Boolean(activeEraFilter && !isAct);
        const isEmpty = p.c === 0;
        const hitW = 122;
        const hitX = +(p.x - hitW / 2).toFixed(1);
        const top2 = p.topOrgs.slice(0, 2);
        const badgeY = +(p.y - 44).toFixed(1);
        const badgesHtml =
          top2.length === 2
            ? renderOrgLogoSvg(top2[0].name, +(p.x - 16).toFixed(1), badgeY, top2[0].c, p.label, ++clipSeq) +
              renderOrgLogoSvg(top2[1].name, +(p.x + 16).toFixed(1), badgeY, top2[1].c, p.label, ++clipSeq)
            : top2.length === 1
              ? renderOrgLogoSvg(top2[0].name, p.x, badgeY, top2[0].c, p.label, ++clipSeq)
              : "";
        const top3Text = p.topOrgs.map((o) => `${o.name} (${o.c})`).join(", ");
        const tip = `${p.label}: ${ns.t("litCount", p.c)} (${ns.t("yearLegendMile")}: ${p.m})${top3Text ? ` | ${ns.t("yearTopOrgsTip")}${top3Text}` : ""}`;
        return `
          <g class="trend-col ${isAct ? "active" : ""} ${isDim ? "is-dim" : ""} ${isEmpty ? "is-empty" : ""}" data-era="${p.id}" ${isEmpty ? "" : 'tabindex="0" role="button"'} aria-label="${tip}">
            <title>${tip}</title>
            <line class="trend-guide" x1="${p.x}" y1="${top}" x2="${p.x}" y2="${bottom}" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 3" />
            <rect x="${hitX}" y="4" width="${hitW}" height="244" fill="transparent" />
            ${p.m > 0 ? `<circle cx="${p.x}" cy="${p.ym}" r="3.6" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.8" />` : ""}
            ${isAct ? `<circle cx="${p.x}" cy="${p.y}" r="11" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.4" />` : ""}
            <circle class="trend-dot" cx="${p.x}" cy="${p.y}" r="${isAct ? 5.8 : 4.8}" fill="${isAct ? "var(--primary)" : "var(--surface)"}" stroke="var(--primary)" stroke-width="2.4" />
            <text class="trend-val" x="${p.x}" y="${p.y - 13}" text-anchor="middle" font-family="var(--font-mono)" font-size="13" font-weight="700" fill="${isAct ? "var(--primary)" : "var(--ink)"}">${p.c}</text>
            ${badgesHtml}
            <text class="trend-lbl" x="${p.x}" y="${bottom + 26}" text-anchor="middle" font-family="var(--font-mono)" font-size="12.5" font-weight="700" fill="${isAct ? "var(--ink)" : "var(--ink-secondary)"}">${p.label}</text>
          </g>
        `;
      })
      .join("");

    const c25 = counts["2025"] || 0;
    const c26 = counts["2026"] || 0;
    let deltaHtml = "";
    if (c25 > 0 && c26 > 0) {
      const pct = Math.round(((c26 - c25) / c25) * 100);
      const sign = pct >= 0 ? "+" : "";
      deltaHtml = `<span class="trend-stat">2025: <strong>${c25}</strong> → 2026: <strong>${c26}</strong> (${sign}${pct}%)</span>`;
    } else if (c25 > 0 || c26 > 0) {
      deltaHtml = `<span class="trend-stat">2025: <strong>${c25}</strong> → 2026: <strong>${c26}</strong></span>`;
    }

    const activeEraObj = activeEraFilter ? eras.find((e) => e.id === activeEraFilter) : null;
    const activeEraOrgs = activeEraObj && topOrgsByEra[activeEraObj.id] && topOrgsByEra[activeEraObj.id].length
      ? `<div class="trend-era-orgs"><strong>${activeEraObj.label} ${ns.t("yearTopOrgsTip")}</strong>${topOrgsByEra[activeEraObj.id].map((o) => `${o.name} (${o.c})`).join(" · ")}</div>`
      : "";

    host.innerHTML = `
      <div class="year-chart-head">
        <div class="year-chart-title-wrap">
          <span class="year-chart-title">${ns.t("yearChartTitle")}</span>
          ${deltaHtml}
        </div>
        <div class="year-chart-right">
          <span class="trend-legend-item"><span class="trend-swatch total"></span>${ns.t("yearLegendTotal")}</span>
          <span class="trend-legend-item"><span class="trend-swatch mile"></span>${ns.t("yearLegendMile")}</span>
          ${
            activeEraObj
              ? `<button type="button" class="year-reset-btn" data-era-reset>${ns.t("yearActivePrefix")}${activeEraObj.label} ×</button>`
              : ""
          }
        </div>
      </div>
      <svg viewBox="0 0 820 250" class="anatomy-svg trend-svg" role="img" aria-label="${ns.t("yearChartTitle")}">
        <defs>
          <linearGradient id="trend-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.18" />
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridHtml}
        <path d="${totalArea}" fill="url(#trend-area-grad)" />
        <polyline points="${mileLine}" fill="none" stroke="var(--amber)" stroke-width="1.8" stroke-dasharray="5 4" stroke-linejoin="round" stroke-linecap="round" />
        <polyline points="${totalLine}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
        ${nodesHtml}
      </svg>
      ${activeEraOrgs}
    `;

    host.querySelectorAll("[data-era]").forEach((node) => {
      if (node.classList.contains("is-empty")) return;
      const toggle = () => {
        const eid = node.getAttribute("data-era");
        activeEraFilter = activeEraFilter === eid ? null : eid;
        renderLiterature();
      };
      node.addEventListener("click", toggle);
      node.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          toggle();
        }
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

  /* =========================================================================
   * Per-Paper Authenticated Comments (Supabase Auth GitHub/Google + RLS CRUD)
   * ========================================================================= */
  const COMMENTS_CONFIG = {
    supabaseUrl: "",     // e.g. "https://xxxxxxxxxxxx.supabase.co"
    supabaseAnonKey: "", // Public anon key from Supabase Project Settings -> API
    table: "paper_comments"
  };

  const ICON_DISCUSS =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

  const ICON_GOOGLE_SM =
    '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>';

  const LOCAL_COMMENTS_KEY = "rsi_local_comments_v2";
  const LOCAL_DEMO_USER_KEY = "rsi_demo_user_v1";
  const REOPEN_PAPER_KEY = "rsi_reopen_paper_idx";
  const POST_COOLDOWN_MS = 10000;

  let sbClient = null;
  let sbLoadPromise = null;
  let currentUser = null; // { id, name, avatar }
  let discussionCounts = {};
  let activeDiscussIdx = null;
  let activeComments = [];
  let isLoadingComments = false;
  let editingCommentId = null;
  let confirmDeleteId = null;
  let lastPostTs = 0;

  function hasRemoteComments() {
    return Boolean(COMMENTS_CONFIG.supabaseUrl && COMMENTS_CONFIG.supabaseAnonKey);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeHttpsUrl(url) {
    return typeof url === "string" && /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : "";
  }

  function getPaperDiscussKey(item) {
    const first = (item.links && item.links[0]) || {};
    const u = first.url || "";
    const arx = u.match(/arxiv\.org\/abs\/([^?#]+)/);
    if (arx) return `arxiv:${arx[1]}`;
    if (u.includes("10.1038/")) return `nature:${item.year}:${item.title.en.slice(0, 24).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (u.includes("github.com/")) return `github:${item.year}:${item.title.en.slice(0, 24).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (u.includes("doi.org/")) return `doi:${item.year}:${item.title.en.slice(0, 24).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    return `paper:${item.year}:${item.title.en.slice(0, 28).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  }

  function mapSupabaseUser(user) {
    if (!user) return null;
    const meta = user.user_metadata || {};
    const name = meta.full_name || meta.name || meta.user_name || (user.email ? user.email.split("@")[0] : "Researcher");
    const avatar = safeHttpsUrl(meta.avatar_url || meta.picture || "");
    return { id: String(user.id), name: String(name).slice(0, 40), avatar };
  }

  function ensureSupabase() {
    if (!hasRemoteComments()) return Promise.resolve(null);
    if (sbClient) return Promise.resolve(sbClient);
    if (sbLoadPromise) return sbLoadPromise;

    sbLoadPromise = new Promise((resolve, reject) => {
      const initClient = () => {
        if (!window.supabase || typeof window.supabase.createClient !== "function") {
          reject(new Error("Supabase SDK unavailable"));
          return;
        }
        sbClient = window.supabase.createClient(COMMENTS_CONFIG.supabaseUrl, COMMENTS_CONFIG.supabaseAnonKey, {
          auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true }
        });
        sbClient.auth.onAuthStateChange((_event, session) => {
          currentUser = mapSupabaseUser(session && session.user);
          if (activeDiscussIdx !== null) renderDrawerFeed();
        });
        resolve(sbClient);
      };

      if (window.supabase && typeof window.supabase.createClient === "function") {
        initClient();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      script.async = true;
      script.onload = initClient;
      script.onerror = () => reject(new Error("Failed to load Supabase SDK"));
      document.head.appendChild(script);
    });
    return sbLoadPromise;
  }

  function initAuthSession() {
    if (!hasRemoteComments()) {
      try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_DEMO_USER_KEY) || "null");
        if (saved && saved.id) currentUser = saved;
      } catch (e) {
        // Ignore storage errors
      }
      return;
    }

    ensureSupabase()
      .then((client) => (client ? client.auth.getSession() : null))
      .then((res) => {
        if (res && res.data && res.data.session) {
          currentUser = mapSupabaseUser(res.data.session.user);
        }
        // Reopen the paper drawer if returning from GitHub/Google OAuth redirect
        try {
          const idxRaw = sessionStorage.getItem(REOPEN_PAPER_KEY);
          if (idxRaw !== null) {
            sessionStorage.removeItem(REOPEN_PAPER_KEY);
            const idx = parseInt(idxRaw, 10);
            if (!Number.isNaN(idx) && ns.PAPERS[idx]) openDiscussion(idx);
          }
        } catch (e) {
          // Ignore storage errors
        }
      })
      .catch(() => {
        // Ignore init errors gracefully
      });
  }

  function signInWithProvider(provider) {
    if (!hasRemoteComments()) return;
    try {
      if (activeDiscussIdx !== null) sessionStorage.setItem(REOPEN_PAPER_KEY, String(activeDiscussIdx));
    } catch (e) {
      // Ignore
    }
    const redirectTo = window.location.origin + window.location.pathname;
    ensureSupabase()
      .then((client) => {
        if (!client) return;
        return client.auth.signInWithOAuth({ provider, options: { redirectTo } });
      })
      .catch(() => {
        const st = document.getElementById("discuss-status");
        if (st) st.textContent = ns.t("discussErrNet");
      });
  }

  function signInDemoLocal() {
    currentUser = { id: "demo-user-local", name: "Demo Reader", avatar: "" };
    try {
      localStorage.setItem(LOCAL_DEMO_USER_KEY, JSON.stringify(currentUser));
    } catch (e) {
      // Ignore
    }
    renderDrawerFeed();
  }

  function signOutUser() {
    editingCommentId = null;
    confirmDeleteId = null;
    if (!hasRemoteComments()) {
      currentUser = null;
      try {
        localStorage.removeItem(LOCAL_DEMO_USER_KEY);
      } catch (e) {
        // Ignore
      }
      renderDrawerFeed();
      return;
    }
    ensureSupabase()
      .then((client) => (client ? client.auth.signOut() : null))
      .then(() => {
        currentUser = null;
        renderDrawerFeed();
      })
      .catch(() => {
        // Ignore
      });
  }

  function readLocalStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_COMMENTS_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function writeLocalStore(store) {
    try {
      localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(store));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function formatRelativeTime(iso) {
    const ts = Date.parse(iso);
    if (Number.isNaN(ts)) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return ns.t("discussJustNow");
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return ns.t("discussMinsAgo", mins);
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return ns.t("discussHoursAgo", hrs);
    const days = Math.floor(hrs / 24);
    if (days < 30) return ns.t("discussDaysAgo", days);
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadDiscussionCounts() {
    if (!hasRemoteComments()) {
      const store = readLocalStore();
      discussionCounts = {};
      Object.keys(store).forEach((k) => {
        if (Array.isArray(store[k]) && store[k].length > 0) discussionCounts[k] = store[k].length;
      });
      renderLiterature();
      return;
    }

    ensureSupabase()
      .then((client) => (client ? client.from(COMMENTS_CONFIG.table).select("paper_key") : null))
      .then((res) => {
        if (!res || res.error || !Array.isArray(res.data)) return;
        const next = {};
        res.data.forEach((r) => {
          if (r && r.paper_key) next[r.paper_key] = (next[r.paper_key] || 0) + 1;
        });
        discussionCounts = next;
        renderLiterature();
      })
      .catch(() => {
        // Ignore network errors silently
      });
  }

  function fetchCommentsForPaper(paperKey) {
    if (!hasRemoteComments()) {
      const store = readLocalStore();
      return Promise.resolve(Array.isArray(store[paperKey]) ? store[paperKey].slice() : []);
    }
    return ensureSupabase()
      .then((client) => {
        if (!client) return [];
        return client
          .from(COMMENTS_CONFIG.table)
          .select("id,user_id,author,avatar_url,body,created_at,updated_at")
          .eq("paper_key", paperKey)
          .order("created_at", { ascending: false })
          .limit(100)
          .then((res) => {
            if (res.error) throw res.error;
            return Array.isArray(res.data) ? res.data : [];
          });
      });
  }

  function postCommentForPaper(paperKey, body) {
    if (!currentUser) return Promise.reject(new Error("Sign in required"));
    const cleanBody = body.trim().slice(0, 1200);
    if (!hasRemoteComments()) {
      const now = new Date().toISOString();
      const entry = {
        id: `local-${Date.now()}`,
        user_id: currentUser.id,
        author: currentUser.name,
        avatar_url: currentUser.avatar || "",
        body: cleanBody,
        created_at: now,
        updated_at: null
      };
      const store = readLocalStore();
      store[paperKey] = [entry].concat(Array.isArray(store[paperKey]) ? store[paperKey] : []);
      writeLocalStore(store);
      return Promise.resolve(entry);
    }
    return ensureSupabase().then((client) =>
      client
        .from(COMMENTS_CONFIG.table)
        .insert({
          paper_key: paperKey,
          user_id: currentUser.id,
          author: currentUser.name,
          avatar_url: currentUser.avatar || null,
          body: cleanBody
        })
        .select("id,user_id,author,avatar_url,body,created_at,updated_at")
        .single()
        .then((res) => {
          if (res.error) throw res.error;
          return res.data;
        })
    );
  }

  function updateCommentForPaper(paperKey, commentId, newBody) {
    if (!currentUser) return Promise.reject(new Error("Sign in required"));
    const cleanBody = newBody.trim().slice(0, 1200);
    const now = new Date().toISOString();
    if (!hasRemoteComments()) {
      const store = readLocalStore();
      const list = Array.isArray(store[paperKey]) ? store[paperKey] : [];
      let updated = null;
      store[paperKey] = list.map((c) => {
        if (String(c.id) === String(commentId) && String(c.user_id) === String(currentUser.id)) {
          updated = Object.assign({}, c, { body: cleanBody, updated_at: now });
          return updated;
        }
        return c;
      });
      if (!updated) return Promise.reject(new Error("Not authorized"));
      writeLocalStore(store);
      return Promise.resolve(updated);
    }
    return ensureSupabase().then((client) =>
      client
        .from(COMMENTS_CONFIG.table)
        .update({ body: cleanBody, updated_at: now })
        .eq("id", commentId)
        .eq("user_id", currentUser.id)
        .select("id,user_id,author,avatar_url,body,created_at,updated_at")
        .single()
        .then((res) => {
          if (res.error) throw res.error;
          return res.data;
        })
    );
  }

  function deleteCommentForPaper(paperKey, commentId) {
    if (!currentUser) return Promise.reject(new Error("Sign in required"));
    if (!hasRemoteComments()) {
      const store = readLocalStore();
      const list = Array.isArray(store[paperKey]) ? store[paperKey] : [];
      const next = list.filter(
        (c) => !(String(c.id) === String(commentId) && String(c.user_id) === String(currentUser.id))
      );
      if (next.length === list.length) return Promise.reject(new Error("Not authorized"));
      store[paperKey] = next;
      writeLocalStore(store);
      return Promise.resolve();
    }
    return ensureSupabase().then((client) =>
      client
        .from(COMMENTS_CONFIG.table)
        .delete()
        .eq("id", commentId)
        .eq("user_id", currentUser.id)
        .then((res) => {
          if (res.error) throw res.error;
        })
    );
  }

  function renderAvatarHtml(name, avatarUrl) {
    const safeUrl = safeHttpsUrl(avatarUrl);
    if (safeUrl) {
      return `<img class="discuss-avatar" src="${escapeHtml(safeUrl)}" alt="" loading="lazy" />`;
    }
    const ch = (name || "?").trim().slice(0, 1).toUpperCase();
    return `<span class="discuss-avatar-fallback" aria-hidden="true">${escapeHtml(ch)}</span>`;
  }

  function renderDrawerFeed() {
    const mountEl = document.getElementById("discuss-mount");
    if (!mountEl || activeDiscussIdx === null || !ns.PAPERS[activeDiscussIdx]) return;

    const item = ns.PAPERS[activeDiscussIdx];
    const paperKey = getPaperDiscussKey(item);
    const isRemote = hasRemoteComments();

    const composerHtml = currentUser
      ? `
        <div class="discuss-user-bar">
          <div class="discuss-user-info">
            ${renderAvatarHtml(currentUser.name, currentUser.avatar)}
            <span class="discuss-user-name">${escapeHtml(currentUser.name)}</span>
          </div>
          <button type="button" class="discuss-text-btn" id="discuss-signout">${ns.t("discussSignOut")}</button>
        </div>
        <form class="discuss-form" id="discuss-form" novalidate>
          <textarea class="discuss-textarea" id="discuss-body-input" maxlength="1200" placeholder="${escapeHtml(ns.t("discussBodyPlaceholder"))}"></textarea>
          <div class="discuss-form-foot">
            <span class="discuss-hint">${ns.t("discussHint")}</span>
            <button type="submit" class="discuss-submit" id="discuss-submit">${ns.t("discussPostBtn")}</button>
          </div>
          <div class="discuss-status" id="discuss-status" role="status" aria-live="polite"></div>
        </form>
      `
      : `
        <div class="discuss-auth-box">
          <p class="discuss-auth-prompt">${ns.t("discussSignInPrompt")}</p>
          <div class="discuss-auth-btns">
            <button type="button" class="auth-btn" data-oauth="github" ${isRemote ? "" : "disabled"}>
              ${ICON_GITHUB}
              <span>${ns.t("discussSignInGithub")}</span>
            </button>
            <button type="button" class="auth-btn" data-oauth="google" ${isRemote ? "" : "disabled"}>
              ${ICON_GOOGLE_SM}
              <span>${ns.t("discussSignInGoogle")}</span>
            </button>
            ${!isRemote ? `<button type="button" class="auth-btn demo" id="discuss-demo-login">${ns.t("discussDemoSignIn")}</button>` : ""}
          </div>
          <div class="discuss-status" id="discuss-status" role="status" aria-live="polite"></div>
        </div>
      `;

    const listHtml = isLoadingComments
      ? `<div class="discuss-empty">${ns.t("discussLoading")}</div>`
      : activeComments.length === 0
        ? `<div class="discuss-empty">${ns.t("discussEmpty")}</div>`
        : `<div class="discuss-list">${activeComments
            .map((c) => {
              const cid = String(c.id);
              const isOwner = Boolean(currentUser && c.user_id && String(c.user_id) === String(currentUser.id));
              const isEditing = isOwner && editingCommentId === cid;
              const isConfirming = isOwner && confirmDeleteId === cid;
              const editedHtml = c.updated_at ? `<span class="discuss-edited">(${ns.t("discussEdited")})</span>` : "";

              const actionsHtml =
                isOwner && !isEditing
                  ? `
                    <button type="button" class="discuss-text-btn" data-edit-id="${escapeHtml(cid)}">${ns.t("discussEdit")}</button>
                    <button type="button" class="discuss-text-btn danger ${isConfirming ? "confirming" : ""}" data-delete-id="${escapeHtml(cid)}">${isConfirming ? ns.t("discussConfirmDelete") : ns.t("discussDelete")}</button>
                  `
                  : "";

              const bodyHtml = isEditing
                ? `
                  <div class="discuss-edit-box">
                    <textarea class="discuss-textarea" id="discuss-edit-textarea" maxlength="1200">${escapeHtml(c.body)}</textarea>
                    <div class="discuss-edit-actions">
                      <button type="button" class="discuss-text-btn" data-cancel-edit>${ns.t("discussCancel")}</button>
                      <button type="button" class="discuss-submit sm" data-save-edit="${escapeHtml(cid)}">${ns.t("discussSave")}</button>
                    </div>
                  </div>
                `
                : `<p class="discuss-text">${escapeHtml(c.body)}</p>`;

              return `
                <article class="discuss-item">
                  <div class="discuss-item-head">
                    <div class="discuss-item-meta">
                      ${renderAvatarHtml(c.author, c.avatar_url)}
                      <span class="discuss-author">${escapeHtml(c.author || "Researcher")}</span>
                      ${editedHtml}
                    </div>
                    <div class="discuss-item-right">
                      ${actionsHtml}
                      <span class="discuss-time">${escapeHtml(formatRelativeTime(c.created_at))}</span>
                    </div>
                  </div>
                  ${bodyHtml}
                </article>
              `;
            })
            .join("")}</div>`;

    mountEl.innerHTML = `
      ${!isRemote ? `<div class="discuss-local-note">${ns.t("discussLocalBanner")}</div>` : ""}
      ${composerHtml}
      <div>
        <div class="discuss-feed-head">${ns.t("discussSectionTitle", activeComments.length)}</div>
        ${listHtml}
      </div>
    `;

    // Auth buttons
    mountEl.querySelectorAll("[data-oauth]").forEach((btn) => {
      btn.addEventListener("click", () => signInWithProvider(btn.getAttribute("data-oauth")));
    });
    const demoBtn = document.getElementById("discuss-demo-login");
    if (demoBtn) demoBtn.addEventListener("click", signInDemoLocal);
    const signOutBtn = document.getElementById("discuss-signout");
    if (signOutBtn) signOutBtn.addEventListener("click", signOutUser);

    // Post form
    const form = document.getElementById("discuss-form");
    const bodyInput = document.getElementById("discuss-body-input");
    const submitBtn = document.getElementById("discuss-submit");
    const statusEl = document.getElementById("discuss-status");

    if (bodyInput && form) {
      bodyInput.addEventListener("keydown", (ev) => {
        if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter") {
          ev.preventDefault();
          form.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      });
    }

    if (form) {
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const bodyVal = bodyInput ? bodyInput.value.trim() : "";
        if (bodyVal.length < 2) {
          if (statusEl) statusEl.textContent = ns.t("discussErrShort");
          return;
        }
        const elapsed = Date.now() - lastPostTs;
        if (lastPostTs > 0 && elapsed < POST_COOLDOWN_MS) {
          const waitSec = Math.ceil((POST_COOLDOWN_MS - elapsed) / 1000);
          if (statusEl) statusEl.textContent = ns.t("discussErrWait", waitSec);
          return;
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = ns.t("discussPosting");
        }
        if (statusEl) statusEl.textContent = "";

        postCommentForPaper(paperKey, bodyVal)
          .then((created) => {
            lastPostTs = Date.now();
            activeComments = [created].concat(activeComments);
            discussionCounts[paperKey] = activeComments.length;
            renderLiterature();
            renderDrawerFeed();
          })
          .catch(() => {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = ns.t("discussPostBtn");
            }
            if (statusEl) statusEl.textContent = ns.t("discussErrNet");
          });
      });
    }

    // Edit & Delete handlers (strictly bound to current user's own items)
    mountEl.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingCommentId = btn.getAttribute("data-edit-id");
        confirmDeleteId = null;
        renderDrawerFeed();
      });
    });

    const cancelEditBtn = mountEl.querySelector("[data-cancel-edit]");
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener("click", () => {
        editingCommentId = null;
        renderDrawerFeed();
      });
    }

    const saveEditBtn = mountEl.querySelector("[data-save-edit]");
    if (saveEditBtn) {
      saveEditBtn.addEventListener("click", () => {
        const cid = saveEditBtn.getAttribute("data-save-edit");
        const editArea = document.getElementById("discuss-edit-textarea");
        const nextBody = editArea ? editArea.value.trim() : "";
        if (nextBody.length < 2) {
          if (statusEl) statusEl.textContent = ns.t("discussErrShort");
          return;
        }
        saveEditBtn.disabled = true;
        updateCommentForPaper(paperKey, cid, nextBody)
          .then((updated) => {
            activeComments = activeComments.map((c) => (String(c.id) === String(cid) ? updated : c));
            editingCommentId = null;
            renderDrawerFeed();
          })
          .catch(() => {
            saveEditBtn.disabled = false;
            if (statusEl) statusEl.textContent = ns.t("discussErrNet");
          });
      });
    }

    mountEl.querySelectorAll("[data-delete-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.getAttribute("data-delete-id");
        if (confirmDeleteId !== cid) {
          confirmDeleteId = cid;
          editingCommentId = null;
          renderDrawerFeed();
          return;
        }
        btn.disabled = true;
        deleteCommentForPaper(paperKey, cid)
          .then(() => {
            activeComments = activeComments.filter((c) => String(c.id) !== String(cid));
            confirmDeleteId = null;
            discussionCounts[paperKey] = activeComments.length;
            if (activeComments.length === 0) delete discussionCounts[paperKey];
            renderLiterature();
            renderDrawerFeed();
          })
          .catch(() => {
            btn.disabled = false;
            if (statusEl) statusEl.textContent = ns.t("discussErrNet");
          });
      });
    });
  }

  function renderDrawerContent() {
    if (activeDiscussIdx === null || !ns.PAPERS[activeDiscussIdx]) return;
    const item = ns.PAPERS[activeDiscussIdx];
    const metaEl = document.getElementById("discuss-meta");
    const titleEl = document.getElementById("discuss-title");
    const authorsEl = document.getElementById("discuss-authors");
    const descEl = document.getElementById("discuss-desc");
    const linksEl = document.getElementById("discuss-links");
    const closeBtn = document.getElementById("discuss-close");
    const catText = ns.pick(TARGET_BADGE_MAP[item.target] || { zh: item.target, en: item.target });

    if (metaEl) metaEl.textContent = `${item.year} · ${catText} · ${item.level}`;
    if (titleEl) titleEl.textContent = ns.pick(item.title);
    if (authorsEl) authorsEl.textContent = item.authors;
    if (descEl) descEl.textContent = ns.pick(item.desc);
    if (linksEl) linksEl.innerHTML = renderPaperChips(item.links || []);
    if (closeBtn) closeBtn.setAttribute("aria-label", ns.t("discussClose"));
  }

  function openDiscussion(paperIdx) {
    const drawer = document.getElementById("discuss-drawer");
    const backdrop = document.getElementById("discuss-backdrop");
    if (!drawer || !backdrop || !ns.PAPERS[paperIdx]) return;

    activeDiscussIdx = paperIdx;
    editingCommentId = null;
    confirmDeleteId = null;
    const paperKey = getPaperDiscussKey(ns.PAPERS[paperIdx]);
    activeComments = [];
    isLoadingComments = true;

    renderDrawerContent();
    renderDrawerFeed();

    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        backdrop.classList.add("open");
        drawer.classList.add("open");
      });
    } else {
      backdrop.classList.add("open");
      drawer.classList.add("open");
    }

    fetchCommentsForPaper(paperKey)
      .then((rows) => {
        if (activeDiscussIdx !== paperIdx) return;
        activeComments = rows;
        isLoadingComments = false;
        discussionCounts[paperKey] = rows.length;
        renderLiterature();
        renderDrawerFeed();
      })
      .catch(() => {
        if (activeDiscussIdx !== paperIdx) return;
        isLoadingComments = false;
        renderDrawerFeed();
      });
  }

  function closeDiscussion() {
    const drawer = document.getElementById("discuss-drawer");
    const backdrop = document.getElementById("discuss-backdrop");
    if (!drawer || !backdrop) return;
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
    document.body.style.overflow = "";
    activeDiscussIdx = null;
    editingCommentId = null;
    confirmDeleteId = null;
    setTimeout(() => {
      if (activeDiscussIdx === null) {
        backdrop.hidden = true;
        drawer.hidden = true;
      }
    }, 220);
  }

  function initDiscussionDrawer() {
    const closeBtn = document.getElementById("discuss-close");
    const backdrop = document.getElementById("discuss-backdrop");
    if (closeBtn) closeBtn.addEventListener("click", closeDiscussion);
    if (backdrop) backdrop.addEventListener("click", closeDiscussion);

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && activeDiscussIdx !== null) closeDiscussion();
    });

    initAuthSession();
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
        const paperIdx = ns.PAPERS.indexOf(item);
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
        const paperKey = getPaperDiscussKey(item);
        const cCount = discussionCounts[paperKey] || 0;
        const discussTip = cCount > 0 ? ns.t("discussCountTip", cCount) : ns.t("discussOpen");
        const discussBtnHtml = `
          <button type="button" class="card-discuss-btn ${cCount > 0 ? "has-comments" : ""}" data-discuss-idx="${paperIdx}" title="${discussTip}" aria-label="${discussTip}">
            ${ICON_DISCUSS}
            ${cCount > 0 ? `<span class="discuss-count">${cCount}</span>` : ""}
          </button>
        `;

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
              <div class="venue-icon-group">${discussBtnHtml}${iconsHtml}</div>
            </div>
            <h4>${titleHtml}</h4>
            <div class="timeline-authors">${item.authors}</div>
            <p class="timeline-desc">${ns.pick(item.desc)}</p>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-discuss-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-discuss-idx"), 10);
        if (!Number.isNaN(idx)) openDiscussion(idx);
      });
    });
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
    if (activeDiscussIdx !== null) {
      renderDrawerContent();
      renderDrawerFeed();
    }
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
    initDiscussionDrawer();
    applyLanguage(ns.lang);
    loadDiscussionCounts();
  });
})(window.RSITutorial);
