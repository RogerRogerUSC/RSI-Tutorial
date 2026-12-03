window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  const STORAGE_KEY = "rsi_tutorial_state_v1";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // Ignore storage errors in strict privacy contexts
    }
    return { theme: "light", completed: [], quizAnswers: {} };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  const state = loadState();

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "☀ 浅色纸面" : "☾ 深色护眼";
    state.theme = theme;
    saveState(state);
    if (typeof ns.redrawAllSims === "function") {
      requestAnimationFrame(() => ns.redrawAllSims());
    }
  }

  function updateProgressUI() {
    const totalModules = 6;
    const doneSet = new Set(state.completed || []);
    const doneCount = doneSet.size;
    const quizTotal = (ns.QUIZ || []).length;
    const quizCorrect = (ns.QUIZ || []).filter((q) => state.quizAnswers[q.id] === q.answer).length;

    const pct = Math.round(((doneCount + (quizTotal > 0 ? (quizCorrect / quizTotal) * 2 : 0)) / (totalModules + 2)) * 100);
    const bar = document.getElementById("progress-bar");
    const pctEl = document.getElementById("progress-pct");
    const metaMod = document.getElementById("progress-modules");
    const metaQuiz = document.getElementById("progress-quiz");

    if (bar) bar.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
    if (metaMod) metaMod.textContent = `已完成 ${doneCount}/${totalModules} 模块`;
    if (metaQuiz) metaQuiz.textContent = `测验 ${quizCorrect}/${quizTotal}`;

    document.querySelectorAll(".nav-link[data-mod]").forEach((link) => {
      const id = link.getAttribute("data-mod");
      link.classList.toggle("completed", doneSet.has(id));
    });

    document.querySelectorAll(".done-toggle-btn[data-mod]").forEach((btn) => {
      const id = btn.getAttribute("data-mod");
      const isDone = doneSet.has(id);
      btn.classList.toggle("is-done", isDone);
      btn.textContent = isDone ? "✓ 已掌握本模块" : "○ 标记本模块为已掌握";
    });
  }

  /* =========================================================================
   * MODULE 2: Interactive Paradigm & Loop Explorer
   * ========================================================================= */
  function initParadigmExplorer() {
    const tabsRoot = document.getElementById("paradigm-tabs");
    const detailRoot = document.getElementById("paradigm-detail");
    const captionEl = document.getElementById("loop-caption");
    if (!tabsRoot || !detailRoot || !ns.PARADIGMS) return;

    let activeId = "dgm";

    function renderDiagram(p) {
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

      if (captionEl) captionEl.textContent = p.loopCaption;
    }

    function selectParadigm(id) {
      activeId = id;
      const p = ns.PARADIGMS.find((x) => x.id === id) || ns.PARADIGMS[0];

      tabsRoot.querySelectorAll(".paradigm-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-pid") === p.id);
      });

      renderDiagram(p);

      detailRoot.innerHTML = `
        <div>
          <h4>${p.name} <span style="font-weight:500;color:var(--ink-muted);font-size:0.84rem">(${p.year})</span></h4>
          <div class="detail-badges" style="margin-top:8px">
            <span class="mini-badge ${p.type}">${p.typeLabel}</span>
            <span class="mini-badge">${p.subtitle}</span>
          </div>
        </div>
        <ul class="detail-list">
          <li><strong>改进对象：</strong>${p.target}</li>
          <li><strong>验证信号：</strong>${p.verifier}</li>
          <li><strong>改进器是否演化：</strong>${p.improverChanged}</li>
          <li><strong>核心闭环机制：</strong>${p.mechanism}</li>
          <li><strong>主要瓶颈：</strong>${p.bottleneck}</li>
        </ul>
      `;
    }

    tabsRoot.innerHTML = ns.PARADIGMS.map(
      (p) => `
      <button type="button" class="paradigm-tab" data-pid="${p.id}">
        <div class="paradigm-tab-name">
          <span>${p.name}</span>
          <span class="paradigm-tab-year">${p.year}</span>
        </div>
        <div class="paradigm-tab-sub">${p.subtitle}</div>
      </button>
    `
    ).join("");

    tabsRoot.querySelectorAll(".paradigm-tab").forEach((btn) => {
      btn.addEventListener("click", () => selectParadigm(btn.getAttribute("data-pid")));
    });

    selectParadigm(activeId);
  }

  /* =========================================================================
   * MODULE 6: Filterable RSI Timeline
   * ========================================================================= */
  function initTimeline() {
    const listEl = document.getElementById("timeline-list");
    const filterBtns = document.querySelectorAll("[data-tl-filter]");
    if (!listEl || !ns.TIMELINE) return;

    function render(cat) {
      const items = cat === "all" ? ns.TIMELINE : ns.TIMELINE.filter((x) => x.category === cat);
      listEl.innerHTML = items
        .map(
          (item) => `
        <article class="timeline-card">
          <div class="timeline-top">
            <span class="timeline-year">${item.year}</span>
            <span class="timeline-cat">${item.catLabel}</span>
          </div>
          <h4>${item.title}</h4>
          <div class="timeline-authors">${item.authors}</div>
          <p class="timeline-desc">${item.desc}</p>
        </article>
      `
        )
        .join("");
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-tl-filter");
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        render(cat);
      });
    });

    render("all");
  }

  /* =========================================================================
   * MODULE 6: Interactive Diagnostic Quiz
   * ========================================================================= */
  function initQuiz() {
    const root = document.getElementById("quiz-stack");
    const scoreText = document.getElementById("quiz-score-text");
    const resetBtn = document.getElementById("quiz-reset");
    if (!root || !ns.QUIZ) return;

    function renderQuiz() {
      let correct = 0;
      let answered = 0;

      root.innerHTML = ns.QUIZ.map((q) => {
        const picked = state.quizAnswers[q.id];
        const hasPicked = typeof picked === "number";
        if (hasPicked) {
          answered++;
          if (picked === q.answer) correct++;
        }

        const optsHtml = q.options
          .map((opt, idx) => {
            let cls = "quiz-opt";
            if (hasPicked) {
              if (idx === q.answer) cls += " correct";
              else if (idx === picked) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-qid="${q.id}" data-idx="${idx}" ${hasPicked ? "disabled" : ""}>${opt}</button>`;
          })
          .join("");

        const fbCls = hasPicked ? (picked === q.answer ? "quiz-feedback show ok" : "quiz-feedback show err") : "quiz-feedback";
        const fbHead = hasPicked ? (picked === q.answer ? "判断准确。" : "思路有偏差。") : "";

        return `
          <div class="quiz-card">
            <p class="quiz-q">${q.question}</p>
            <div class="quiz-options">${optsHtml}</div>
            <div class="${fbCls}"><strong>${fbHead}</strong> ${q.explanation}</div>
          </div>
        `;
      }).join("");

      root.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qid = btn.getAttribute("data-qid");
          const idx = parseInt(btn.getAttribute("data-idx"), 10);
          state.quizAnswers[qid] = idx;
          saveState(state);
          renderQuiz();
          updateProgressUI();
        });
      });

      if (scoreText) {
        scoreText.textContent = `当前自测得分：${correct} / ${ns.QUIZ.length}（已作答 ${answered} 题）`;
      }
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.quizAnswers = {};
        saveState(state);
        renderQuiz();
        updateProgressUI();
      });
    }

    renderQuiz();
  }

  /* =========================================================================
   * Navigation, Scrollspy, Mobile Drawer & Global Listeners
   * ========================================================================= */
  function initShell() {
    applyTheme(state.theme || "light");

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
        state.quizAnswers = {};
        saveState(state);
        initQuiz();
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

    updateProgressUI();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShell();
    initParadigmExplorer();
    initTimeline();
    initQuiz();
    if (typeof ns.initDynamicsSim === "function") ns.initDynamicsSim();
    if (typeof ns.initVerifierSim === "function") ns.initVerifierSim();
    if (typeof ns.initArchiveSim === "function") ns.initArchiveSim();
    if (typeof ns.initCollapseSim === "function") ns.initCollapseSim();
  });
})(window.RSITutorial);
