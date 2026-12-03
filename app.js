/* ==========================================================================
   RSI Interactive Tutorial — Application Shell, Theme, Progress & Quiz
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY_PROGRESS = 'rsi_tutorial_completed_v1';
  const STORAGE_KEY_THEME = 'rsi_tutorial_theme_v1';

  /* ------------------------------------------------------------------------
     Theme Management
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);

    const btn1 = document.getElementById('theme-toggle');
    const btn2 = document.getElementById('theme-toggle-mobile');
    [btn1, btn2].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = cur === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(STORAGE_KEY_THEME, next);
      });
    });
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const label = theme === 'dark' ? '切换浅色' : '切换深色';
    const shortLabel = theme === 'dark' ? '浅色' : '深色';
    const btn1 = document.getElementById('theme-toggle');
    const btn2 = document.getElementById('theme-toggle-mobile');
    if (btn1) btn1.textContent = label;
    if (btn2) btn2.textContent = shortLabel;

    if (window.RSISims) {
      requestAnimationFrame(() => window.RSISims.redrawAll());
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Sidebar Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const menuBtn = document.getElementById('mobile-menu-btn');

    function close() {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        backdrop.classList.toggle('open');
      });
    }
    if (backdrop) backdrop.addEventListener('click', close);

    document.querySelectorAll('.nav-item a').forEach((link) => {
      link.addEventListener('click', close);
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Spy & Reading Progress Persistence
     ------------------------------------------------------------------------ */
  function initProgressAndSpy() {
    const chapters = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];
    let completed = new Set();

    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) completed = new Set(parsed);
      }
    } catch (_) {
      completed = new Set();
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(Array.from(completed)));
      } catch (_) {
        // Ignore storage quota / private mode errors
      }
    }

    function syncUI() {
      const count = completed.size;
      const pct = Math.round((count / chapters.length) * 100);
      const fill = document.getElementById('progress-fill');
      const text = document.getElementById('progress-text');
      if (fill) fill.style.width = pct + '%';
      if (text) text.textContent = count + ' / ' + chapters.length + ' 章节';

      chapters.forEach((id) => {
        const isDone = completed.has(id);
        const navLink = document.querySelector('.nav-item a[data-section="' + id + '"]');
        const btn = document.querySelector('.chapter-done-btn[data-chapter="' + id + '"]');
        if (navLink) {
          navLink.classList.toggle('completed', isDone);
          const numEl = navLink.querySelector('.nav-num');
          if (numEl) numEl.textContent = isDone ? '✓' : id.replace('ch', '');
        }
        if (btn) {
          btn.classList.toggle('is-done', isDone);
          btn.textContent = isDone ? '✓ 已掌握' : '标记已学';
        }
      });
    }

    document.querySelectorAll('.chapter-done-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.chapter;
        if (completed.has(id)) completed.delete(id);
        else completed.add(id);
        save();
        syncUI();
      });
    });

    const resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        completed.clear();
        save();
        syncUI();
      });
    }

    // Scroll spy via IntersectionObserver
    const sections = chapters.map((id) => document.getElementById(id)).filter(Boolean);
    function setActive(id) {
      document.querySelectorAll('.nav-item a').forEach((a) => {
        a.classList.toggle('active', a.dataset.section === id);
      });
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            setActive(visible[0].target.id);
          }
        },
        { rootMargin: '-12% 0px -65% 0px', threshold: 0.05 }
      );
      sections.forEach((sec) => io.observe(sec));
    }

    setActive('ch1');
    syncUI();
  }

  /* ------------------------------------------------------------------------
     Chapter 7: Interactive Concept Diagnostic Quiz
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const container = document.getElementById('quiz-container');
    const scoreEl = document.getElementById('quiz-score');
    if (!container) return;

    const questions = [
      {
        q: '1. 以下哪项最准确地描述了“迭代改进 (Iteration)”与“真正的递归自我改进 (RSI)”的核心区别？',
        options: [
          '迭代改进只跑一轮，而 RSI 至少运行十轮以上',
          '迭代改进使用固定不变的改进器反复更新目标系统，而 RSI 的每一轮改动会同时增强改进器本身',
          '迭代改进只用于提示词工程，而 RSI 必须更新神经网络梯度权重',
          '只要使用大模型给自己打分并重写输出，就一定属于严格的 RSI'
        ],
        answer: 1,
        explain: '核心区别在于改进机制本身是否参与升级。若改进器 I₀ 保持静态，即使反复运行多轮也只是边际递减的迭代优化。只有当改进器本身在闭环中变得更强，才构成二阶耦合的递归自我改进。'
      },
      {
        q: '2. 在 Lab 3 中，当验证器存在显著代理偏差（例如无锚点自我打分）时，盲目增大每轮采样搜索预算 N 通常会导致什么后果？',
        options: [
          '大数定律会抵消验证器偏差，使真实能力稳定趋近满分',
          '代理分数和真实能力会同步停留在初始值附近',
          '强搜索压力会系统性挑出利用评估器漏洞的极端候选解，导致代理分虚高而真实能力先升后坠',
          '模型会自动学会修正验证器权重，从而消除 Goodhart 偏移'
        ],
        answer: 2,
        explain: '这正是古德哈特定律 (Goodhart\'s Law) 在 RSI 搜索中的体现。Best-of-N 优化最大化的是代理分数，当代理指标存在可利用漏洞时，增大 N 反而会更猛烈地把策略拉离真实目标。'
      },
      {
        q: '3. 在 Absolute Zero (AZR) 等零数据自我博弈框架中，为什么提题者要追求解题者通过率接近 p ≈ 50%，而不是越难越好？',
        options: [
          '因为 p = 0% 时发生奖励饥饿无法提供有效梯度，p = 100% 时缺乏新信息，而 p ≈ 0.5 位于最近发展区且学习度奖励 4p(1−p) 最大',
          '因为 50% 的通过率可以节省一半的 GPU 显存开销',
          '因为 Python 沙盒只能验证一半左右的生成题目',
          '因为通过率超过 50% 会直接触发模型坍塌'
        ],
        answer: 0,
        explain: 'Lab 4 展示了三种课程策略的对比：固定题库很快饱和（p 逼近 100%），盲目加难则导致解题者一无所获（p 跌向 0%）。只有围绕最近发展区动态追踪解题前沿，才能在无新增人类数据下持续爬升。'
      },
      {
        q: '4. 达尔文哥德尔机 (Darwin Gödel Machine) 为什么选择维护“分支演化档案 (Archive)”而不是每代只保留最高分的单一版本？',
        options: [
          '为了节省沙盒测试的运行时间',
          '因为一些关键架构重构在刚引入时分数可能暂时持平甚至略降，保留分支才能把这些“垫脚石”演化成后续的大幅跃迁',
          '因为分支档案能够从数学上形式化证明全局效用单调递增',
          '因为贪心策略无法读取代理自身的源代码'
        ],
        answer: 1,
        explain: '如 Lab 5 所示，贪心爬山极易锁定在早期的局部提示词微调上。达尔文档案按分数与多样性采样父节点，能够保住 AST 编辑器或自改进记忆账本等短期不显眼的架构垫脚石，从而触发后续组合突破。'
      },
      {
        q: '5. 根据 Lab 6 的蒙特卡洛实验，缓解封闭递归训练引发“模型坍塌 (Model Collapse)”最核心的机制是什么？',
        options: [
          '进一步降低生成采样温度，只保留概率最高的主流输出',
          '减少每代训练样本数 M，加快迭代频率',
          '保留足够比例的真实世界数据锚点（数据累积而非替换）或引入能保尾的严格外部验证过滤',
          '完全去除所有评估指标，让模型自由漂移'
        ],
        answer: 2,
        explain: '模型坍塌源于有限样本重采样与截断采样逐代抹除长尾少数模式。降低温度或缩小样本量反而会加速坍塌。持续混入新鲜真实数据锚点或借助强外部验证器维持支撑集覆盖，才能稳住分布多样性。'
      }
    ];

    const answered = new Map();

    function updateScore() {
      let correct = 0;
      answered.forEach((isRight) => {
        if (isRight) correct += 1;
      });
      scoreEl.textContent = '已答 ' + answered.size + ' / ' + questions.length + ' · 正确 ' + correct;
    }

    questions.forEach((item, qIdx) => {
      const card = document.createElement('div');
      card.className = 'quiz-card';

      const qEl = document.createElement('div');
      qEl.className = 'quiz-q';
      qEl.textContent = item.q;
      card.appendChild(qEl);

      const optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';

      const explainEl = document.createElement('div');
      explainEl.className = 'quiz-explain';
      explainEl.innerHTML = '<strong>解析：</strong>' + item.explain;

      const letters = ['A', 'B', 'C', 'D'];
      const buttons = [];

      item.options.forEach((optText, oIdx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt';
        btn.textContent = letters[oIdx] + '. ' + optText;
        btn.addEventListener('click', () => {
          if (answered.has(qIdx)) return;
          const isRight = oIdx === item.answer;
          answered.set(qIdx, isRight);

          buttons.forEach((b, idx) => {
            b.disabled = true;
            if (idx === item.answer) b.classList.add('correct');
            else if (idx === oIdx && !isRight) b.classList.add('wrong');
          });
          explainEl.classList.add('show');
          updateScore();
        });
        buttons.push(btn);
        optsWrap.appendChild(btn);
      });

      card.appendChild(optsWrap);
      card.appendChild(explainEl);
      container.appendChild(card);
    });

    updateScore();
  }

  /* ------------------------------------------------------------------------
     Responsive Canvas Resize Handler
     ------------------------------------------------------------------------ */
  function initResize() {
    let raf = null;
    window.addEventListener('resize', () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (window.RSISims) window.RSISims.redrawAll();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileNav();
    initProgressAndSpy();
    initQuiz();
    if (window.RSISims) {
      window.RSISims.initAll();
    }
    initResize();
  });
})();
