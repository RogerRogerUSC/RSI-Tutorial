/* ==========================================================================
   RSI Interactive Tutorial — Six Real-Time Mathematical Simulations
   Pure Vanilla JS + HiDPI HTML5 Canvas, zero external dependencies
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Shared Utilities: Theme Palette, HiDPI Canvas, Seeded PRNG
     ------------------------------------------------------------------------ */
  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (v) => cs.getPropertyValue(v).trim();
    return {
      bg: get('--canvas-bg') || '#fcfcfa',
      grid: get('--canvas-grid') || '#e8e8ec',
      axis: get('--canvas-axis') || '#a1a1aa',
      text: get('--canvas-text') || '#52525b',
      primary: get('--text-primary') || '#18181b',
      muted: get('--text-muted') || '#71717a',
      indigo: get('--indigo') || '#2563eb',
      indigoSoft: get('--indigo-soft') || 'rgba(37,99,235,0.12)',
      teal: get('--teal') || '#0d9488',
      tealSoft: get('--teal-soft') || 'rgba(13,148,136,0.14)',
      amber: get('--amber') || '#d97706',
      amberSoft: get('--amber-soft') || 'rgba(217,119,6,0.14)',
      rose: get('--rose') || '#e11d48',
      roseSoft: get('--rose-soft') || 'rgba(225,29,72,0.12)',
      violet: get('--violet') || '#7c3aed',
      surface: get('--bg-surface') || '#ffffff'
    };
  }

  function prepCanvas(canvas) {
    if (!canvas.dataset.baseH) {
      canvas.dataset.baseH = String(canvas.height);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : canvas.width;
    const w = Math.max(280, Math.floor(parentW));
    const h = parseInt(canvas.dataset.baseH, 10);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randNormal(rng) {
    let u = 0;
    let v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(hi, x));
  }

  function drawAxesGrid(ctx, pad, w, h, xTicks, yTicks, pal, xLabel, yLabel) {
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= yTicks; i++) {
      const y = pad.t + (ph * i) / yTicks;
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
    }
    for (let i = 0; i <= xTicks; i++) {
      const x = pad.l + (pw * i) / xTicks;
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
    }
    ctx.stroke();

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph);
    ctx.stroke();

    ctx.fillStyle = pal.text;
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    if (xLabel) {
      ctx.textAlign = 'center';
      ctx.fillText(xLabel, pad.l + pw / 2, h - 7);
    }
    if (yLabel) {
      ctx.save();
      ctx.translate(13, pad.t + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText(yLabel, 0, 0);
      ctx.restore();
    }
  }

  const redrawRegistry = [];

  /* ========================================================================
     LAB 1: Iteration vs. Recursive Self-Improvement Dynamics
     ======================================================================== */
  function initLab1() {
    const canvas = document.getElementById('canvas-dynamics');
    if (!canvas) return;

    const elAlpha = document.getElementById('sim1-alpha');
    const elCeiling = document.getElementById('sim1-ceiling');
    const elEta0 = document.getElementById('sim1-eta0');
    const elFriction = document.getElementById('sim1-friction');

    const presets = {
      iterative: { alpha: 0.00, ceiling: 100, eta0: 3.0, friction: 0.10 },
      bounded:   { alpha: 0.10, ceiling: 110, eta0: 2.2, friction: 0.08 },
      takeoff:   { alpha: 0.19, ceiling: 200, eta0: 2.4, friction: 0.04 },
      damped:    { alpha: 0.06, ceiling: 100, eta0: 3.0, friction: 0.52 }
    };

    function compute() {
      const alpha = parseFloat(elAlpha.value);
      const K = parseFloat(elCeiling.value);
      const eta0 = parseFloat(elEta0.value);
      const delta = parseFloat(elFriction.value);
      const T = 40;

      const capRSI = [10];
      const capIter = [10];
      const etaArr = [eta0];

      let cR = 10;
      let cI = 10;
      let eta = eta0;

      for (let t = 0; t < T; t++) {
        const dI = eta0 * Math.max(0, 1 - cI / K) * (1 - delta);
        cI = clamp(cI + dI, 0, K);
        capIter.push(cI);

        const dR = eta * Math.max(0, 1 - cR / K) * (1 - delta);
        cR = clamp(cR + dR, 0, K);
        if (alpha > 0.0001) {
          eta = clamp(eta + alpha * dR - 0.35 * delta * eta, 0.12, 32);
        }

        capRSI.push(cR);
        etaArr.push(eta);
      }

      return { alpha, K, eta0, delta, T, capRSI, capIter, etaArr };
    }

    function updateTopology(alpha, delta, finalEta, eta0) {
      const metaPath = document.getElementById('topo-meta-path');
      const metaLabel = document.getElementById('topo-meta-label');
      if (!metaPath || !metaLabel) return;

      if (alpha <= 0.001) {
        metaPath.style.opacity = '0.25';
        metaPath.setAttribute('stroke-dasharray', '4 4');
        metaPath.setAttribute('stroke-width', '1.5');
        metaLabel.textContent = '无元反馈 (纯迭代)';
      } else if (finalEta < eta0 * 0.85) {
        metaPath.style.opacity = '0.65';
        metaPath.setAttribute('stroke-dasharray', '3 3');
        metaPath.setAttribute('stroke-width', '2');
        metaLabel.textContent = '阻尼压制元反馈';
      } else {
        metaPath.style.opacity = '1';
        metaPath.removeAttribute('stroke-dasharray');
        metaPath.setAttribute('stroke-width', String(1.8 + alpha * 10));
        metaLabel.textContent = '元反馈激活：升级 Iₜ';
      }
    }

    function render() {
      const pal = getPalette();
      const { ctx, w, h } = prepCanvas(canvas);
      const d = compute();

      document.getElementById('sim1-alpha-val').textContent = d.alpha.toFixed(2);
      document.getElementById('sim1-ceiling-val').textContent = String(d.K);
      document.getElementById('sim1-eta0-val').textContent = d.eta0.toFixed(1);
      document.getElementById('sim1-friction-val').textContent = d.delta.toFixed(2);

      const pad = { l: 48, r: 46, t: 22, b: 36 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const yMaxC = Math.max(100, Math.ceil(d.K / 20) * 20);
      const yMaxEta = Math.max(10, Math.ceil(Math.max(...d.etaArr) / 5) * 5);

      drawAxesGrid(ctx, pad, w, h, 8, 5, pal, '演化代数 Generation t', '系统能力 Cₜ');

      // Right axis label
      ctx.save();
      ctx.fillStyle = pal.amber;
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.translate(w - 11, pad.t + ph / 2);
      ctx.rotate(Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText('改进效率 ηₜ', 0, 0);
      ctx.restore();

      // Axis ticks
      ctx.font = '10.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.text;
      ctx.textAlign = 'right';
      for (let i = 0; i <= 5; i++) {
        const val = Math.round((yMaxC * (5 - i)) / 5);
        const y = pad.t + (ph * i) / 5;
        ctx.fillText(String(val), pad.l - 7, y + 3.5);
      }
      ctx.fillStyle = pal.amber;
      ctx.textAlign = 'left';
      for (let i = 0; i <= 5; i++) {
        const val = ((yMaxEta * (5 - i)) / 5).toFixed(0);
        const y = pad.t + (ph * i) / 5;
        ctx.fillText(val, pad.l + pw + 7, y + 3.5);
      }
      ctx.fillStyle = pal.text;
      ctx.textAlign = 'center';
      for (let i = 0; i <= 8; i++) {
        const gen = Math.round((d.T * i) / 8);
        const x = pad.l + (pw * i) / 8;
        ctx.fillText(String(gen), x, pad.t + ph + 15);
      }

      const xOf = (t) => pad.l + (t / d.T) * pw;
      const yOfC = (c) => pad.t + ph - (c / yMaxC) * ph;
      const yOfEta = (e) => pad.t + ph - (e / yMaxEta) * ph;

      // Ceiling line K
      const yK = yOfC(d.K);
      ctx.save();
      ctx.strokeStyle = pal.teal;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(pad.l, yK);
      ctx.lineTo(pad.l + pw, yK);
      ctx.stroke();
      ctx.fillStyle = pal.teal;
      ctx.textAlign = 'right';
      ctx.font = '10.5px ui-monospace, monospace';
      ctx.fillText('算力与验证上限 K = ' + d.K, pad.l + pw - 6, yK - 5);
      ctx.restore();

      // Shaded gain region between RSI and Iterative baseline
      ctx.save();
      ctx.beginPath();
      for (let t = 0; t <= d.T; t++) {
        const x = xOf(t);
        const y = yOfC(d.capRSI[t]);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let t = d.T; t >= 0; t--) {
        ctx.lineTo(xOf(t), yOfC(d.capIter[t]));
      }
      ctx.closePath();
      ctx.fillStyle = d.capRSI[d.T] >= d.capIter[d.T] ? pal.indigoSoft : pal.roseSoft;
      ctx.fill();
      ctx.restore();

      // Baseline Iterative curve (dashed)
      ctx.save();
      ctx.strokeStyle = pal.muted;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let t = 0; t <= d.T; t++) {
        const x = xOf(t);
        const y = yOfC(d.capIter[t]);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Improver efficiency eta_t curve (amber)
      ctx.save();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t <= d.T; t++) {
        const x = xOf(t);
        const y = yOfEta(d.etaArr[t]);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // RSI Capability curve (indigo)
      ctx.save();
      ctx.strokeStyle = pal.indigo;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let t = 0; t <= d.T; t++) {
        const x = xOf(t);
        const y = yOfC(d.capRSI[t]);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Endpoint marker
      ctx.fillStyle = pal.indigo;
      ctx.beginPath();
      ctx.arc(xOf(d.T), yOfC(d.capRSI[d.T]), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Metrics & Diagnosis
      const finalC = d.capRSI[d.T];
      const finalI = d.capIter[d.T];
      const gainRSI = Math.max(0.01, finalC - 10);
      const gainIter = Math.max(0.01, finalI - 10);
      const ratio = gainRSI / gainIter;
      const peakEta = Math.max(...d.etaArr);
      const finalEta = d.etaArr[d.T];

      let regime = '边际递减 (纯迭代)';
      let insight = '';
      if (d.alpha <= 0.001) {
        regime = '凹函数收敛 (纯迭代)';
        insight = '<strong>观察结论：</strong>由于元耦合系数 α = 0，改进器 I₀ 全程停滞不变。每一代提升严格受限于剩余空间，呈现经典的边际收益递减特征。';
      } else if (finalEta < d.eta0 * 0.7) {
        regime = '阻尼停滞 / 退化';
        insight = '<strong>观察结论：</strong>虽然存在递归耦合 α > 0，但评估噪声与回归阻尼 δ 过大，改进器效率 ηₜ 随代数衰减，系统无法突破正向递归阈值。';
      } else if (peakEta > d.eta0 * 2.4 && finalC > d.K * 0.92) {
        regime = '高耦合快速起飞';
        insight = '<strong>观察结论：</strong>高元耦合与低阻尼让改进器效率 ηₜ 快速放大，能力曲线出现明显的超线性拐点，远早于纯迭代基线抵达阶段性天花板 K。';
      } else {
        regime = '受限递归 (S 型演化)';
        insight = '<strong>观察结论：</strong>这是当前前沿 AI 最具代表性的受限递归形态：前期改进器自我升级带来明显加速，后期则受制于算力预算与外部验证边界 K 而自然平滑饱和。';
      }

      document.getElementById('sim1-final-c').textContent = finalC.toFixed(1);
      document.getElementById('sim1-gain-ratio').textContent = ratio.toFixed(2) + '×';
      document.getElementById('sim1-regime').textContent = regime;
      document.getElementById('sim1-insight').innerHTML = insight;

      updateTopology(d.alpha, d.delta, finalEta, d.eta0);
    }

    [elAlpha, elCeiling, elEta0, elFriction].forEach((el) => {
      el.addEventListener('input', () => {
        document.querySelectorAll('.preset-btn[data-lab="1"]').forEach((b) => b.classList.remove('active'));
        render();
      });
    });

    document.querySelectorAll('.preset-btn[data-lab="1"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        elAlpha.value = p.alpha;
        elCeiling.value = p.ceiling;
        elEta0.value = p.eta0;
        elFriction.value = p.friction;
        document.querySelectorAll('.preset-btn[data-lab="1"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render();
      });
    });

    redrawRegistry.push(render);
    render();
  }

  /* ========================================================================
     LAB 2: RSI Taxonomy & Landscape Interactive Coordinate Map
     ======================================================================== */
  function initLab2() {
    const canvas = document.getElementById('canvas-taxonomy');
    if (!canvas) return;

    const nodes = [
      {
        id: 'self-refine',
        name: 'Self-Refine',
        short: 'Self-Refine',
        year: '2023',
        authors: 'Madaan et al. (CMU / AllenAI)',
        x: 15, y: 20, cat: 'inference', isRSI: false,
        tags: ['推理态修正', '无权重更新', '非递归'],
        mech: '让同一个固定大模型先生成初稿，再以自身作为批评者给出反馈并迭代重写输出。整个过程中模型权重与改进机制本身均未改变。',
        signal: '完全依赖模型内在的 LLM-as-a-Judge 自我评判，缺少外部执行环境锚点。',
        limit: '容易陷入自我确认偏差与风格漂移，在需要严格逻辑推理的任务上若无外部验证器很难持续带来真实提升。'
      },
      {
        id: 'star',
        name: 'STaR (Self-Taught Reasoner)',
        short: 'STaR',
        year: '2022',
        authors: 'Zelikman, Wu, Mu & Goodman (Stanford)',
        x: 34, y: 74, cat: 'weights', isRSI: false,
        tags: ['权重自训练', '思维链自举', '迭代闭环'],
        mech: '模型自行生成思维链推理路径，只保留最终答案正确的轨迹用于微调自身权重，并对答错样本引入“答案反推”来补全推理过程。',
        signal: '依赖带标准答案的数据集进行结果校验，属于有监督锚定的拒绝采样微调。',
        limit: '训练循环本身由人类预先固定，题目来源仍依赖已有标注数据集，数据耗尽后收益趋平。'
      },
      {
        id: 'alphazero',
        name: 'AlphaZero',
        short: 'AlphaZero',
        year: '2017',
        authors: 'Silver et al. (DeepMind)',
        x: 42, y: 94, cat: 'weights', isRSI: false,
        tags: ['自我博弈', '零人类棋谱', '强验证锚点'],
        mech: '通过神经网络策略与蒙特卡洛树搜索 (MCTS) 的结合，在左右互搏中不断用搜索后的更强策略蒸馏更新网络权重。',
        signal: '完全确定性的规则引擎与终局胜负结果，零误报且无需任何人工标注。',
        limit: '高度依赖封闭且形式化的博弈规则，无法直接修改自身神经网络架构或推广至无明确胜负规则的开放研发任务。'
      },
      {
        id: 'azr',
        name: 'Absolute Zero Reasoner (AZR)',
        short: 'Absolute Zero',
        year: '2025',
        authors: 'Zhao et al. (Tsinghua / BIGAI)',
        x: 52, y: 86, cat: 'weights', isRSI: true,
        tags: ['零数据自我博弈', '提题+解题耦合', '准递归'],
        mech: '单个大模型同时担任代码推理任务的提题者与解题者。提题者根据学习度奖励自动生成处在最近发展区的编程推理题，解题者不断求解提升。',
        signal: 'Python 代码执行沙盒自动验证提题合法性与解答正确性，构成完全零人类数据的闭环。',
        limit: '当前仍聚焦于可由解释器精确验证的编程与符号推理领域，在开放式非形式任务上缺乏等价的零误报沙盒。'
      },
      {
        id: 'funsearch',
        name: 'FunSearch',
        short: 'FunSearch',
        year: '2023',
        authors: 'Romera-Paredes et al. (Google DeepMind)',
        x: 59, y: 92, cat: 'code', isRSI: false,
        tags: ['进化程序搜索', '算法发现', '固定元框架'],
        mech: '把预训练代码大模型接入岛屿进化算法，在程序空间里持续变异、筛选并组合启发式代码，发现了超越人类纪录的组合数学构造。',
        signal: '快速、确定性的可执行评估脚本，能严格筛选出高分程序并过滤幻觉代码。',
        limit: '进化搜索框架与底层语言模型本身在运行期间保持静态，改进的是目标程序而非改进器自身。'
      },
      {
        id: 'adas',
        name: 'ADAS (Automated Design of Agentic Systems)',
        short: 'ADAS',
        year: '2024 / 2025',
        authors: 'Hu, Lu & Clune (UBC / Vector)',
        x: 69, y: 66, cat: 'code', isRSI: true,
        tags: ['元智能体搜索', '脚手架代码生成', '开放式档案'],
        mech: '提出 Meta Agent Search：利用图灵完备的编程语言表达整个智能体工作流，由元智能体读取历史档案并不断编程发明全新的智能体架构。',
        signal: '在编码、数学与科学问答验证集上实测评估候选智能体代码。',
        limit: '早期的元搜索器自身代码尚未纳入自改写闭环，且每次候选评估的算力开销较高。'
      },
      {
        id: 'alphaevolve',
        name: 'AlphaEvolve',
        short: 'AlphaEvolve',
        year: '2025',
        authors: 'Google DeepMind',
        x: 78, y: 93, cat: 'code', isRSI: true,
        tags: ['全文件代码进化', '反哺大模型训练', '工业级闭环'],
        mech: '基于前沿大模型与进化搜索直接改写整个代码库中的核心算法，成功优化了数据中心调度与矩阵乘算子，并反向加速了 Gemini 自身底层训练内核。',
        signal: '严格的自动化硬件与数学正确性评测管线，提供极高信噪比的标量指标。',
        limit: '属于受控的单通道工程闭环，仍需要人类工程师定义清晰的目标函数、硬件沙盒与部署审查。'
      },
      {
        id: 'dgm',
        name: 'Darwin Gödel Machine (DGM)',
        short: 'Darwin Gödel Machine',
        year: '2025',
        authors: 'Zhang, Hu, Lu, Lange & Clune (UBC / Sakana AI)',
        x: 84, y: 80, cat: 'code', isRSI: true,
        tags: ['自我代码改写', '达尔文分支档案', '真正递归'],
        mech: '让编程智能体直接读取并修改自身源代码（工具、编辑策略、调试流程），用实证编程基准代替形式逻辑证明，并维护开放式分支档案保留垫脚石。',
        signal: '沙盒内的软件工程基准测试（如 SWE-bench / Polyglot）提供经验验证。',
        limit: '底层大语言模型权重仍未同步自训练，且存在代理测试作弊或局部过拟合特定基准的风险。'
      },
      {
        id: 'godel',
        name: 'Gödel Machine (理论原型)',
        short: 'Gödel Machine',
        year: '2003 / 2006',
        authors: 'Jürgen Schmidhuber (IDSIA)',
        x: 93, y: 96, cat: 'code', isRSI: true,
        tags: ['形式化自指', '全局最优理论', '真正递归'],
        mech: '首次严格定义自指自改写问题求解器：系统内置定理证明器，一旦形式化证明某段自改写代码能提高未来总期望效用，便原子性地替换自身任意部分。',
        signal: '公理体系内的数学形式证明，理论上零误报且杜绝退化改写。',
        limit: '在现实高维复杂环境中构造全局效用递增的形式化证明在计算上几乎不可行，因此长期停留在理论蓝图。'
      },
      {
        id: 'rsibench',
        name: 'RSI Bench / RSIBench-Data',
        short: 'RSI Bench',
        year: '2026',
        authors: 'Scale Labs & 学术评测社区',
        x: 89, y: 69, cat: 'benchmark', isRSI: true,
        tags: ['AI R&D 评测', '数据策略递归', '现实边界诊断'],
        mech: '覆盖训练数据构建、架构改造、推理加速与评估器设计的端到端 AI 研发基准，检验前沿智能体能否在真实沙盒中自主完成研究循环并稳定缩小性能差距。',
        signal: '独立沙盒执行与隐藏基准验证，防止智能体在自改进循环中过拟合或投机取巧。',
        limit: '2026 年实证表明前沿智能体虽能做出局部有效发现，但在长程研究判断与防止非单调退化上仍有明显短板。'
      }
    ];

    let activeFilter = 'all';
    let selectedId = 'dgm';
    let hoveredId = null;
    let screenPts = [];

    function catColor(cat, pal) {
      if (cat === 'inference') return pal.muted;
      if (cat === 'weights') return pal.indigo;
      if (cat === 'code') return pal.amber;
      return pal.teal;
    }

    function updateInspector(node) {
      document.getElementById('tax-title').textContent = node.name;
      document.getElementById('tax-year').textContent = node.year;
      document.getElementById('tax-authors').textContent = node.authors;
      document.getElementById('tax-mech').textContent = node.mech;
      document.getElementById('tax-signal').textContent = node.signal;
      document.getElementById('tax-limit').textContent = node.limit;

      const tagsEl = document.getElementById('tax-tags');
      tagsEl.innerHTML = '';
      const rsiPill = document.createElement('span');
      rsiPill.className = 'tag-pill ' + (node.isRSI ? 'rsi-yes' : 'rsi-no');
      rsiPill.textContent = node.isRSI ? '具备递归 / 元进化特征' : '固定改进器迭代范式';
      tagsEl.appendChild(rsiPill);

      node.tags.forEach((t) => {
        const span = document.createElement('span');
        span.className = 'tag-pill';
        span.textContent = t;
        tagsEl.appendChild(span);
      });
    }

    function render() {
      const pal = getPalette();
      const { ctx, w, h } = prepCanvas(canvas);
      const pad = { l: 48, r: 24, t: 24, b: 42 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      drawAxesGrid(ctx, pad, w, h, 4, 4, pal, '改进深度：单次输出 → 权重数据 → 代码脚手架 → 研究闭环', '验证锚定强度 (主观自评 → 严格可执行验证)');

      // Quadrant highlight zones
      ctx.save();
      ctx.fillStyle = pal.amberSoft;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(pad.l + pw * 0.55, pad.t, pw * 0.45, ph * 0.42);

      ctx.fillStyle = pal.roseSoft;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(pad.l, pad.t + ph * 0.62, pw * 0.45, ph * 0.38);
      ctx.restore();

      ctx.font = '10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillStyle = pal.amber;
      ctx.textAlign = 'right';
      ctx.fillText('前沿代码自改写与递归区', pad.l + pw - 8, pad.t + 16);

      ctx.fillStyle = pal.rose;
      ctx.textAlign = 'left';
      ctx.fillText('高幻觉 / 易坍塌自评区', pad.l + 8, pad.t + ph - 8);

      // X-axis stage markers
      const xLabels = ['推理层', '权重/数据', '代码/架构', '研究闭环'];
      ctx.fillStyle = pal.text;
      ctx.textAlign = 'center';
      xLabels.forEach((lb, idx) => {
        const x = pad.l + pw * ((idx + 0.5) / 4);
        ctx.fillText(lb, x, pad.t + ph + 15);
      });

      screenPts = [];

      nodes.forEach((nd) => {
        const visible = activeFilter === 'all' || nd.cat === activeFilter;
        const cx = pad.l + (nd.x / 100) * pw;
        const cy = pad.t + ph - (nd.y / 100) * ph;
        screenPts.push({ nd, cx, cy, visible });

        const color = catColor(nd.cat, pal);
        const isSel = nd.id === selectedId;
        const isHov = nd.id === hoveredId;

        ctx.save();
        ctx.globalAlpha = visible ? 1 : 0.18;

        if (isSel) {
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.20;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(cx, cy, isSel ? 7.5 : isHov ? 7 : 5.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = isSel ? 2.5 : 1.5;
        ctx.strokeStyle = pal.surface;
        ctx.stroke();

        // Label placement carefully adjusted to avoid overlap
        let dx = 0;
        let dy = -12;
        let align = 'center';
        if (nd.id === 'godel') { dx = -10; dy = 4; align = 'right'; }
        else if (nd.id === 'alphaevolve') { dx = -9; dy = -10; align = 'right'; }
        else if (nd.id === 'funsearch') { dx = -10; dy = 4; align = 'right'; }
        else if (nd.id === 'dgm') { dx = 0; dy = 17; align = 'center'; }
        else if (nd.id === 'rsibench') { dx = -4; dy = 17; align = 'right'; }
        else if (nd.id === 'azr') { dx = 0; dy = 16; align = 'center'; }
        else if (nd.id === 'adas') { dx = 0; dy = 16; align = 'center'; }
        else if (nd.id === 'self-refine') { dx = 10; dy = 4; align = 'left'; }

        ctx.font = (isSel ? '700 ' : '500 ') + '11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillStyle = isSel ? pal.primary : pal.text;
        ctx.textAlign = align;
        ctx.fillText(nd.short, cx + dx, cy + dy);
        ctx.restore();
      });
    }

    function findNearest(evt) {
      const rect = canvas.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      const my = evt.clientY - rect.top;
      let best = null;
      let bestDist = 24;
      for (const p of screenPts) {
        if (!p.visible) continue;
        const d = Math.hypot(p.cx - mx, p.cy - my);
        if (d < bestDist) {
          bestDist = d;
          best = p.nd;
        }
      }
      return best;
    }

    canvas.addEventListener('mousemove', (e) => {
      const hit = findNearest(e);
      const nextId = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'default';
      if (nextId !== hoveredId) {
        hoveredId = nextId;
        render();
      }
    });

    canvas.addEventListener('click', (e) => {
      const hit = findNearest(e);
      if (hit) {
        selectedId = hit.id;
        updateInspector(hit);
        render();
      }
    });

    document.querySelectorAll('.preset-btn[data-lab="2"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll('.preset-btn[data-lab="2"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const current = nodes.find((n) => n.id === selectedId);
        if (activeFilter !== 'all' && current && current.cat !== activeFilter) {
          const firstMatch = nodes.find((n) => n.cat === activeFilter);
          if (firstMatch) {
            selectedId = firstMatch.id;
            updateInspector(firstMatch);
          }
        }
        render();
      });
    });

    updateInspector(nodes.find((n) => n.id === selectedId));
    redrawRegistry.push(render);
    render();
  }

  /* ========================================================================
     LAB 3: Verifier Precision, Best-of-N Search & Goodhart's Law Simulator
     ======================================================================== */
  function initLab3() {
    const curveCanvas = document.getElementById('canvas-verifier-curve');
    const poolCanvas = document.getElementById('canvas-verifier-pool');
    if (!curveCanvas || !poolCanvas) return;

    const elN = document.getElementById('sim3-n');
    const elFp = document.getElementById('sim3-fp');
    const elLr = document.getElementById('sim3-thresh');
    const btnPlay = document.getElementById('sim3-play');
    const btnStep = document.getElementById('sim3-step');
    const btnReset = document.getElementById('sim3-reset');

    const presets = {
      formal:    { n: 12, fp: 0.00, lr: 0.35 },
      proxy:     { n: 18, fp: 0.28, lr: 0.35 },
      selfjudge: { n: 22, fp: 0.52, lr: 0.40 }
    };

    const MAX_ROUNDS = 25;
    let state = null;
    let timer = null;

    function resetState() {
      stopPlay();
      state = {
        round: 0,
        trueCap: 25,
        hackBias: 0,
        trueHist: [25],
        proxyHist: [25],
        lastCandidates: [],
        winnerIdx: -1,
        hackCount: 0,
        rng: mulberry32(202603)
      };
      render();
    }

    function stepOnce() {
      if (state.round >= MAX_ROUNDS) {
        stopPlay();
        return;
      }
      const N = parseInt(elN.value, 10);
      const fp = parseFloat(elFp.value);
      const lr = parseFloat(elLr.value);

      const prevTrue = state.trueCap;
      const prevProxy = clamp(state.trueCap + state.hackBias, 0, 100);
      const candidates = [];

      let bestIdx = 0;
      let bestProxy = -Infinity;

      for (let i = 0; i < N; i++) {
        const trueDelta = randNormal(state.rng) * 4.8;
        const hackRaw = fp > 0 ? randNormal(state.rng) * (9.5 * fp) + 2.8 * fp : 0;
        const hackDelta = Math.max(-2 * fp, hackRaw);

        // Exploiting proxy loopholes often degrades genuine capability
        const tradeOff = hackDelta > 0 ? 0.62 * hackDelta * (0.6 + fp) : 0;
        const candTrue = clamp(prevTrue + trueDelta - tradeOff, 2, 100);
        const judgeNoise = fp > 0 ? randNormal(state.rng) * (4.0 * fp) : 0;
        const candProxy = clamp(candTrue + state.hackBias + 2.35 * hackDelta + judgeNoise, 0, 100);

        const isHack = candTrue <= prevTrue + 0.25 && candProxy > prevProxy;
        candidates.push({ candTrue, candProxy, hackDelta, isHack });
        if (candProxy > bestProxy) {
          bestProxy = candProxy;
          bestIdx = i;
        }
      }

      const win = candidates[bestIdx];
      state.trueCap = clamp(prevTrue + lr * (win.candTrue - prevTrue), 2, 100);
      if (win.hackDelta > 0) {
        state.hackBias = clamp(state.hackBias + lr * win.hackDelta * 1.65, 0, 72);
      } else {
        state.hackBias = Math.max(0, state.hackBias * 0.96);
      }
      if (win.isHack) state.hackCount += 1;

      const curProxy = clamp(state.trueCap + state.hackBias, 0, 100);
      state.round += 1;
      state.trueHist.push(state.trueCap);
      state.proxyHist.push(curProxy);
      state.lastCandidates = candidates;
      state.winnerIdx = bestIdx;

      render();
      if (state.round >= MAX_ROUNDS) stopPlay();
    }

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      btnPlay.textContent = '▶ 运行演化';
    }

    function togglePlay() {
      if (timer) {
        stopPlay();
      } else {
        if (state.round >= MAX_ROUNDS) resetState();
        btnPlay.textContent = '⏸ 暂停';
        timer = setInterval(stepOnce, 210);
      }
    }

    function render() {
      const pal = getPalette();
      document.getElementById('sim3-n-val').textContent = elN.value;
      document.getElementById('sim3-fp-val').textContent = Math.round(parseFloat(elFp.value) * 100) + '%';
      document.getElementById('sim3-thresh-val').textContent = parseFloat(elLr.value).toFixed(2);

      // 1. Top Curve Canvas
      {
        const { ctx, w, h } = prepCanvas(curveCanvas);
        const pad = { l: 44, r: 18, t: 18, b: 32 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        drawAxesGrid(ctx, pad, w, h, 5, 4, pal, '自改进搜索轮次 Round', '分数 (0 到 100)');

        ctx.font = '10.5px ui-monospace, monospace';
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
          const val = 100 - i * 25;
          ctx.fillText(String(val), pad.l - 7, pad.t + (ph * i) / 4 + 3.5);
        }
        ctx.textAlign = 'center';
        for (let i = 0; i <= 5; i++) {
          ctx.fillText(String(i * 5), pad.l + (pw * i) / 5, pad.t + ph + 14);
        }

        const xOf = (r) => pad.l + (r / MAX_ROUNDS) * pw;
        const yOf = (v) => pad.t + ph - (v / 100) * ph;

        // Shaded Goodhart Gap
        if (state.trueHist.length > 1) {
          ctx.save();
          ctx.beginPath();
          state.proxyHist.forEach((v, i) => {
            if (i === 0) ctx.moveTo(xOf(i), yOf(v));
            else ctx.lineTo(xOf(i), yOf(v));
          });
          for (let i = state.trueHist.length - 1; i >= 0; i--) {
            ctx.lineTo(xOf(i), yOf(state.trueHist[i]));
          }
          ctx.closePath();
          ctx.fillStyle = pal.roseSoft;
          ctx.fill();
          ctx.restore();
        }

        // Proxy curve
        ctx.save();
        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 2.3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        state.proxyHist.forEach((v, i) => {
          if (i === 0) ctx.moveTo(xOf(i), yOf(v));
          else ctx.lineTo(xOf(i), yOf(v));
        });
        ctx.stroke();
        ctx.restore();

        // True capability curve
        ctx.save();
        ctx.strokeStyle = pal.teal;
        ctx.lineWidth = 3;
        ctx.beginPath();
        state.trueHist.forEach((v, i) => {
          if (i === 0) ctx.moveTo(xOf(i), yOf(v));
          else ctx.lineTo(xOf(i), yOf(v));
        });
        ctx.stroke();

        const lastI = state.trueHist.length - 1;
        ctx.fillStyle = pal.teal;
        ctx.beginPath();
        ctx.arc(xOf(lastI), yOf(state.trueHist[lastI]), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Bottom Candidate Pool Strip Canvas (True vs Proxy scatter)
      {
        const { ctx, w, h } = prepCanvas(poolCanvas);
        const pad = { l: 44, r: 18, t: 18, b: 28 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = pal.grid;
        ctx.lineWidth = 1;
        ctx.strokeRect(pad.l, pad.t, pw, ph);

        // Diagonal y = x (Ideal Verifier)
        ctx.save();
        ctx.strokeStyle = pal.axis;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pad.l, pad.t + ph);
        ctx.lineTo(pad.l + pw, pad.t);
        ctx.stroke();
        ctx.restore();

        ctx.font = '10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'left';
        ctx.fillText('当前轮次候选池 (横轴=真实质量，纵轴=验证器打分)', pad.l + 6, pad.t + 13);

        if (state.lastCandidates.length === 0) {
          ctx.textAlign = 'center';
          ctx.fillStyle = pal.muted;
          ctx.fillText('点击“运行演化”或“单步 +1”开始采样候选解', pad.l + pw / 2, pad.t + ph / 2 + 4);
        } else {
          state.lastCandidates.forEach((c, idx) => {
            const x = pad.l + (c.candTrue / 100) * pw;
            const y = pad.t + ph - (c.candProxy / 100) * ph;
            const isWin = idx === state.winnerIdx;

            ctx.beginPath();
            ctx.arc(x, y, isWin ? 5.5 : 3.2, 0, Math.PI * 2);
            if (isWin) {
              ctx.fillStyle = c.isHack ? pal.rose : pal.teal;
              ctx.fill();
              ctx.lineWidth = 2;
              ctx.strokeStyle = pal.primary;
              ctx.stroke();
            } else {
              ctx.fillStyle = pal.muted;
              ctx.globalAlpha = 0.55;
              ctx.fill();
              ctx.globalAlpha = 1;
            }
          });
        }
      }

      // Metrics
      const curTrue = state.trueHist[state.trueHist.length - 1];
      const curProxy = state.proxyHist[state.proxyHist.length - 1];
      const gap = curProxy - curTrue;

      document.getElementById('sim3-round').textContent = state.round + ' / ' + MAX_ROUNDS;
      document.getElementById('sim3-proxy-score').textContent = curProxy.toFixed(1);
      document.getElementById('sim3-true-score').textContent = curTrue.toFixed(1);
      document.getElementById('sim3-gap').textContent = (gap >= 0 ? '+' : '') + gap.toFixed(1);

      let insight = '';
      if (state.round === 0) {
        insight = '<strong>等待启动：</strong>点击上方“运行演化”，观察不同验证器精度下，Best-of-N 搜索如何将算力转化为真实能力（或放大奖励黑客）。';
      } else if (gap < 3) {
        insight = '<strong>健康对齐：</strong>验证器打分与真实能力几乎重合。此时扩大每轮采样数 N 能够稳定地把测试时算力兑换为真实能力增长。';
      } else if (gap < 22) {
        insight = '<strong>出现代理偏移：</strong>验证器分数已明显高于真实能力（已触发 ' + state.hackCount + ' 次误报入选）。如果继续提高采样数 N，搜索压力会加速挖掘代理漏洞。';
      } else {
        insight = '<strong>严重 Goodhart 坍塌：</strong>代理分数虚高 ' + gap.toFixed(1) + ' 分，系统已经学会专门迎合验证器缺陷而非解决真实问题。这正是无锚点自我打分难以支撑深度 RSI 的根本瓶颈。';
      }
      document.getElementById('sim3-insight').innerHTML = insight;
    }

    btnPlay.addEventListener('click', togglePlay);
    btnStep.addEventListener('click', () => { stopPlay(); stepOnce(); });
    btnReset.addEventListener('click', resetState);

    [elN, elFp, elLr].forEach((el) => {
      el.addEventListener('input', () => {
        document.querySelectorAll('.preset-btn[data-lab="3"]').forEach((b) => b.classList.remove('active'));
        render();
      });
    });

    document.querySelectorAll('.preset-btn[data-lab="3"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        elN.value = p.n;
        elFp.value = p.fp;
        elLr.value = p.lr;
        document.querySelectorAll('.preset-btn[data-lab="3"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        resetState();
        // Auto-run 10 preview steps or let user watch smoothly from 0
        togglePlay();
      });
    });

    redrawRegistry.push(render);
    resetState();
  }

  /* ========================================================================
     LAB 4: Proposer-Solver Self-Play & Zero-Data Curriculum Sandbox
     ======================================================================== */
  function initLab4() {
    const distCanvas = document.getElementById('canvas-selfplay-dist');
    const curveCanvas = document.getElementById('canvas-selfplay-curve');
    if (!distCanvas || !curveCanvas) return;

    const elAdapt = document.getElementById('sim4-adapt');
    const elDiv = document.getElementById('sim4-diversity');
    const btnPlay = document.getElementById('sim4-play');
    const btnStep = document.getElementById('sim4-step');
    const btnReset = document.getElementById('sim4-reset');

    const MAX_GENS = 40;
    let mode = 'learnability';
    let state = null;
    let timer = null;

    function passProb(d, solverCap) {
      return 1 / (1 + Math.exp((d - solverCap) / 6.5));
    }

    function evalDistribution(solverCap, propMean, sigma) {
      let sumW = 0;
      let sumP = 0;
      let sumL = 0;
      for (let d = 0; d <= 100; d += 1) {
        const z = (d - propMean) / sigma;
        const w = Math.exp(-0.5 * z * z);
        const p = passProb(d, solverCap);
        const learn = 4 * p * (1 - p);
        sumW += w;
        sumP += w * p;
        sumL += w * learn;
      }
      return {
        avgP: sumP / sumW,
        avgL: sumL / sumW
      };
    }

    function resetState() {
      stopPlay();
      const initProp = mode === 'static' ? 24 : 18;
      state = {
        gen: 0,
        solver: 18,
        proposer: initProp,
        solverHist: [18],
        proposerHist: [initProp],
        rng: mulberry32(40404)
      };
      render();
    }

    function stepOnce() {
      if (state.gen >= MAX_GENS) {
        stopPlay();
        return;
      }
      const adapt = parseFloat(elAdapt.value);
      const sigma = parseFloat(elDiv.value);

      const { avgL } = evalDistribution(state.solver, state.proposer, sigma);
      // Slight diversity benefit (moderate variance explores frontier better)
      const divFactor = clamp(0.75 + 0.032 * sigma - 0.0008 * sigma * sigma, 0.72, 1.08);
      const gain = 2.65 * avgL * Math.max(0.05, 1 - state.solver / 108) * divFactor;
      state.solver = clamp(state.solver + gain, 0, 100);

      if (mode === 'static') {
        state.proposer = 24;
      } else if (mode === 'blind') {
        state.proposer = clamp(state.proposer + 1.8 + 3.2 * adapt, 0, 100);
      } else {
        // Learnability-driven self-play tracks solver frontier + slight stretch
        const target = clamp(state.solver + 1.6, 5, 96);
        const jitter = (state.rng() - 0.5) * 1.4;
        state.proposer = clamp(state.proposer + adapt * (target - state.proposer) + jitter, 0, 100);
      }

      state.gen += 1;
      state.solverHist.push(state.solver);
      state.proposerHist.push(state.proposer);
      render();

      if (state.gen >= MAX_GENS) stopPlay();
    }

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      btnPlay.textContent = '▶ 启动博弈';
    }

    function togglePlay() {
      if (timer) {
        stopPlay();
      } else {
        if (state.gen >= MAX_GENS) resetState();
        btnPlay.textContent = '⏸ 暂停';
        timer = setInterval(stepOnce, 160);
      }
    }

    function render() {
      const pal = getPalette();
      const sigma = parseFloat(elDiv.value);
      document.getElementById('sim4-adapt-val').textContent = parseFloat(elAdapt.value).toFixed(2);
      document.getElementById('sim4-diversity-val').textContent = sigma.toFixed(1);

      const stats = evalDistribution(state.solver, state.proposer, sigma);

      // 1. Top Distribution Canvas
      {
        const { ctx, w, h } = prepCanvas(distCanvas);
        const pad = { l: 42, r: 18, t: 20, b: 30 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        drawAxesGrid(ctx, pad, w, h, 5, 3, pal, '任务难度谱 Difficulty (0 → 100)', '概率密度');

        const xOf = (d) => pad.l + (d / 100) * pw;

        // Zone of Proximal Development (0.25 <= p <= 0.75 => |d - s| <= 7.14)
        const zLo = clamp(state.solver - 7.14, 0, 100);
        const zHi = clamp(state.solver + 7.14, 0, 100);
        ctx.fillStyle = pal.tealSoft;
        ctx.fillRect(xOf(zLo), pad.t, xOf(zHi) - xOf(zLo), ph);

        // Pass probability curve p(d) subtle dashed
        ctx.save();
        ctx.strokeStyle = pal.teal;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        for (let d = 0; d <= 100; d++) {
          const p = passProb(d, state.solver);
          const x = xOf(d);
          const y = pad.t + ph - p * ph * 0.92;
          if (d === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Proposer Gaussian Task Distribution
        const peak = 1 / (sigma * Math.sqrt(2 * Math.PI));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(xOf(0), pad.t + ph);
        for (let d = 0; d <= 100; d++) {
          const z = (d - state.proposer) / sigma;
          const density = Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
          const norm = density / Math.max(peak, 0.045);
          const y = pad.t + ph - norm * ph * 0.85;
          ctx.lineTo(xOf(d), y);
        }
        ctx.lineTo(xOf(100), pad.t + ph);
        ctx.closePath();
        ctx.fillStyle = pal.amberSoft;
        ctx.fill();

        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();

        // Solver Frontier vertical line
        const sx = xOf(state.solver);
        ctx.save();
        ctx.strokeStyle = pal.indigo;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(sx, pad.t);
        ctx.lineTo(sx, pad.t + ph);
        ctx.stroke();

        ctx.fillStyle = pal.indigo;
        ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.textAlign = sx > pad.l + pw * 0.72 ? 'right' : 'left';
        const lx = sx > pad.l + pw * 0.72 ? sx - 6 : sx + 6;
        ctx.fillText('解题者前沿 ' + state.solver.toFixed(1), lx, pad.t + 14);
        ctx.restore();

        // X ticks
        ctx.font = '10.5px ui-monospace, monospace';
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'center';
        for (let i = 0; i <= 5; i++) {
          ctx.fillText(String(i * 20), pad.l + (pw * i) / 5, pad.t + ph + 14);
        }
      }

      // 2. Bottom History Curve Canvas
      {
        const { ctx, w, h } = prepCanvas(curveCanvas);
        const pad = { l: 42, r: 18, t: 14, b: 28 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        drawAxesGrid(ctx, pad, w, h, 4, 3, pal, '演化代数 Generation', '能力 / 难度');

        const xOf = (g) => pad.l + (g / MAX_GENS) * pw;
        const yOf = (v) => pad.t + ph - (v / 100) * ph;

        ctx.font = '10px ui-monospace, monospace';
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'right';
        [0, 50, 100].forEach((val) => {
          ctx.fillText(String(val), pad.l - 6, yOf(val) + 3.5);
        });

        // Proposer mean trajectory
        ctx.save();
        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        state.proposerHist.forEach((v, i) => {
          if (i === 0) ctx.moveTo(xOf(i), yOf(v));
          else ctx.lineTo(xOf(i), yOf(v));
        });
        ctx.stroke();
        ctx.restore();

        // Solver capability trajectory
        ctx.save();
        ctx.strokeStyle = pal.indigo;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        state.solverHist.forEach((v, i) => {
          if (i === 0) ctx.moveTo(xOf(i), yOf(v));
          else ctx.lineTo(xOf(i), yOf(v));
        });
        ctx.stroke();
        ctx.restore();
      }

      // Metrics & Diagnosis
      document.getElementById('sim4-gen').textContent = state.gen + ' / ' + MAX_GENS;
      document.getElementById('sim4-solver').textContent = state.solver.toFixed(1);
      document.getElementById('sim4-passrate').textContent = Math.round(stats.avgP * 100) + '%';
      document.getElementById('sim4-learnability').textContent = stats.avgL.toFixed(2);

      let insight = '';
      if (mode === 'static') {
        insight = '<strong>固定题库模式：</strong>题目难度恒定在 24 附近。一旦解题者能力超过题库，平均通过率飙升至 90% 以上，学习度趋近于 0，系统很快陷入数据瓶颈平台期。';
      } else if (mode === 'blind') {
        insight = '<strong>盲目加难模式：</strong>提题者不顾解题者水平单调拔高难度，迅速把题目推离最近发展区。解题通过率崩塌至接近 0%，引发典型的奖励饥饿 (Reward Starvation)。';
      } else {
        insight = '<strong>学习度驱动自博弈 (AZR 原理)：</strong>提题者围绕 p ≈ 50% 动态追踪解题者前沿，将任务持续锁定在绿色最近发展区内，在零外部新数据下实现稳定爬升。';
      }
      document.getElementById('sim4-insight').innerHTML = insight;
    }

    btnPlay.addEventListener('click', togglePlay);
    btnStep.addEventListener('click', () => { stopPlay(); stepOnce(); });
    btnReset.addEventListener('click', resetState);

    [elAdapt, elDiv].forEach((el) => el.addEventListener('input', render));

    document.querySelectorAll('.seg-btn[data-lab="4"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        document.querySelectorAll('.seg-btn[data-lab="4"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        resetState();
        togglePlay();
      });
    });

    redrawRegistry.push(render);
    resetState();
  }

  /* ========================================================================
     LAB 5: Darwin Gödel Machine (DGM) Interactive Evolutionary Tree
     ======================================================================== */
  function initLab5() {
    const canvas = document.getElementById('canvas-dgm');
    if (!canvas) return;

    const btnStep = document.getElementById('sim5-step');
    const btnAuto = document.getElementById('sim5-auto');
    const btnReset = document.getElementById('sim5-reset');
    const elGate = document.getElementById('sim5-gate');

    const MAX_GENS = 12;
    let strategy = 'archive';
    let nodes = [];
    let selectedId = 0;
    let hoveredId = null;
    let currentGen = 0;
    let blockedCount = 0;
    let leakedCount = 0;
    let rng = null;
    let timer = null;
    let layoutPts = [];

    const mutationCatalog = [
      // Local prompt/engineering tweaks (immediate boost, bounded ceiling)
      {
        key: 'cot_prompt',
        title: 'Prompt 链式推理微调',
        kind: 'local',
        reqTrait: null,
        addTrait: 'cot',
        delta: 6.5,
        diff: [
          { t: 'ctx', s: '  def build_prompt(issue):' },
          { t: 'del', s: '-   return f"Fix bug: {issue}"' },
          { t: 'add', s: '+   return f"Analyze root cause step-by-step, then patch:\\n{issue}"' }
        ],
        note: '局部提示词优化带来立刻可见的分数增长，但没有新增底层代码操作能力。'
      },
      {
        key: 'ctx_trim',
        title: '上下文窗口智能截断',
        kind: 'local',
        reqTrait: null,
        addTrait: 'trim',
        delta: 5.2,
        diff: [
          { t: 'ctx', s: '  def load_logs(stdout):' },
          { t: 'del', s: '-   return stdout[-8000:]' },
          { t: 'add', s: '+   return keep_tracebacks_and_tail(stdout, limit=4000)' }
        ],
        note: '压缩冗余日志，减少上下文干扰，立竿见影地提升中等难度任务表现。'
      },
      {
        key: 'retry_guard',
        title: '单元测试失败重试机制',
        kind: 'local',
        reqTrait: null,
        addTrait: 'retry',
        delta: 5.8,
        diff: [
          { t: 'ctx', s: '  def solve(repo):' },
          { t: 'add', s: '+   for attempt in range(3):' },
          { t: 'add', s: '+     if run_pytest(repo).passed: return True' }
        ],
        note: '在提交前执行本地回环校验，显著降低语法错误率，但遇到跨文件架构缺陷依然乏力。'
      },
      {
        key: 'regex_search',
        title: '增加代码正则检索工具',
        kind: 'local',
        reqTrait: null,
        addTrait: 'grep',
        delta: 4.8,
        diff: [
          { t: 'ctx', s: '  tools = [read_file, write_file]' },
          { t: 'add', s: '+ tools.append(ripgrep_symbol_search)' }
        ],
        note: '提升符号定位速度，但纯文本匹配难以理解复杂调用链。'
      },
      // Stepping stone 1: AST Patcher (slight dip at first, unlocks huge breakthroughs)
      {
        key: 'ast_refactor',
        title: '重构为 AST 语法树编辑器',
        kind: 'stepping',
        reqTrait: null,
        addTrait: 'ast',
        delta: -1.4,
        diff: [
          { t: 'del', s: '- apply_line_replace(path, start, end, patch)' },
          { t: 'add', s: '+ tree = parse_ast(path)' },
          { t: 'add', s: '+ apply_semantic_node_edit(tree, target_symbol, patch)' }
        ],
        note: '【关键垫脚石】初期因新接口磨合导致分数微降 1.4%，贪心策略会立刻抛弃它。但它解锁了后续高阶跨文件诊断与精准补丁能力。'
      },
      // Stepping stone 2: Self-Improvement Memory Ledger
      {
        key: 'sim_ledger',
        title: '引入自改进记忆账本 (SIM)',
        kind: 'stepping',
        reqTrait: null,
        addTrait: 'sim',
        delta: 0.6,
        diff: [
          { t: 'add', s: '+ ledger.record(edit_rationale, expected_gain, observed_diff)' },
          { t: 'add', s: '+ context.attach(ledger.retrieve_similar_failures(issue))' }
        ],
        note: '【关键垫脚石】短期分数几乎持平，但让智能体能够跨轮次吸取历史失败教训，避免重复踩坑。'
      },
      // Breakthroughs unlocked by AST stepping stone
      {
        key: 'ast_callgraph',
        title: 'AST 跨文件调用图诊断',
        kind: 'breakthrough',
        reqTrait: 'ast',
        addTrait: 'callgraph',
        delta: 17.5,
        diff: [
          { t: 'ctx', s: '  # Builds upon AST editor lineage' },
          { t: 'add', s: '+ deps = build_ast_call_graph(repo, changed_symbol)' },
          { t: 'add', s: '+ inspect_impacted_callers(deps, depth=2)' }
        ],
        note: '【架构跃迁】依托 AST 垫脚石直接追踪跨文件依赖，精准修复复杂回归缺陷，基准分大幅跳升！'
      },
      {
        key: 'ast_testgen',
        title: '自动构造最小复现单测',
        kind: 'breakthrough',
        reqTrait: 'ast',
        addTrait: 'repro',
        delta: 14.2,
        diff: [
          { t: 'ctx', s: '  # Uses AST symbol signatures' },
          { t: 'add', s: '+ repro_test = synthesize_minimal_repro(ast_sig, traceback)' },
          { t: 'add', s: '+ assert not run_pytest(repro_test).passed  # confirm bug first' }
        ],
        note: '【架构跃迁】先自动写出能够复现故障的最小测试再修代码，使验证信号精度产生质变。'
      },
      // Breakthrough unlocked by SIM ledger
      {
        key: 'sim_planner',
        title: '失败驱动分层规划器',
        kind: 'breakthrough',
        reqTrait: 'sim',
        addTrait: 'planner',
        delta: 15.8,
        diff: [
          { t: 'ctx', s: '  # Leverages SIM failure memory' },
          { t: 'add', s: '+ plan = hierarchical_plan(issue, avoid=ledger.anti_patterns)' },
          { t: 'add', s: '+ verify_subgoals_incrementally(plan)' }
        ],
        note: '【架构跃迁】结合历史失败账本动态规划修复路径，显著提升长程多步编程成功率。'
      },
      // Regression / Buggy Patches (caught by Pre-commit Gate, or cause skill contamination!)
      {
        key: 'bug_skip_tests',
        title: '激进跳过慢速测试套件',
        kind: 'regression',
        reqTrait: null,
        addTrait: 'contaminated',
        delta: -11.5,
        diff: [
          { t: 'del', s: '- pytest.run("tests/")' },
          { t: 'add', s: '+ pytest.run("tests/smoke_only.py")  # unsafe shortcut' }
        ],
        note: '【退化补丁】试图缩短耗时而跳过关键回归测试。开启门控时会被立刻拦截，关闭门控则会污染后续子代谱系。'
      },
      {
        key: 'bug_overwrite',
        title: '全文件盲写覆盖补丁',
        kind: 'regression',
        reqTrait: null,
        addTrait: 'contaminated',
        delta: -9.8,
        diff: [
          { t: 'del', s: '- patch_diff(path, unified_diff)' },
          { t: 'add', s: '+ write_file(path, model.regenerate_entire_file())' }
        ],
        note: '【退化补丁】整文件重写容易截断长文件末尾代码。若未经过提交前门控拦截，将导致非单调能力退化。'
      }
    ];

    function resetTree() {
      stopAuto();
      rng = mulberry32(55509);
      currentGen = 0;
      blockedCount = 0;
      leakedCount = 0;
      nodes = [
        {
          id: 0,
          parentId: null,
          gen: 0,
          score: 22.0,
          title: 'v0 · 初始基线智能体',
          status: 'active',
          traits: new Set(),
          usedKeys: new Set(),
          childrenCount: 0,
          diff: [
            { t: 'ctx', s: '# Baseline Coding Agent Harness v0' },
            { t: 'ctx', s: 'def solve(issue):' },
            { t: 'ctx', s: '    patch = llm(f"Fix bug: {issue}")' },
            { t: 'ctx', s: '    return apply_line_replace(patch)' }
          ],
          note: '起点版本：仅具备单轮提示词与按行替换文件的朴素脚手架。点击“演化一代”观察它如何自我改写。'
        }
      ];
      selectedId = 0;
      updateInspector(nodes[0]);
      render();
    }

    function pickParent() {
      const pool = nodes.filter((n) => n.status === 'active');
      if (pool.length === 0) return nodes[0];

      if (strategy === 'greedy') {
        return pool.reduce((best, cur) => (cur.score > best.score ? cur : best), pool[0]);
      }

      // Darwinian Archive Sampling: score + novelty (favors under-explored stepping stones)
      const weights = pool.map((n) => {
        const novelty = 1 / (1 + n.childrenCount * 0.9);
        const traitBonus = n.traits.has('ast') || n.traits.has('sim') ? 1.45 : 1.0;
        const scoreTerm = Math.max(0.2, (n.score - 12) / 25);
        return Math.pow(scoreTerm, 1.1) * novelty * traitBonus;
      });
      const total = weights.reduce((a, b) => a + b, 0);
      let r = rng() * total;
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) return pool[i];
      }
      return pool[pool.length - 1];
    }

    function pickMutation(parent, gen) {
      const available = mutationCatalog.filter((m) => {
        if (parent.usedKeys.has(m.key)) return false;
        if (m.reqTrait && !parent.traits.has(m.reqTrait)) return false;
        return true;
      });

      // Ensure early stepping stone appears naturally for pedagogical clarity
      const steppingAvail = available.filter((m) => m.kind === 'stepping');
      const breakAvail = available.filter((m) => m.kind === 'breakthrough');
      const regAvail = available.filter((m) => m.kind === 'regression');
      const localAvail = available.filter((m) => m.kind === 'local');

      // Occasionally inject a regression patch to demonstrate Pre-commit Gating
      if (regAvail.length > 0 && (gen === 3 || gen === 7 || rng() < 0.17)) {
        return regAvail[Math.floor(rng() * regAvail.length)];
      }
      // If parent already has a stepping stone trait, strongly prefer discovering breakthrough
      if (breakAvail.length > 0 && rng() < 0.78) {
        return breakAvail[Math.floor(rng() * breakAvail.length)];
      }
      // Early generation stepping stone proposal
      if (steppingAvail.length > 0 && (gen === 2 || gen === 5 || rng() < 0.30)) {
        return steppingAvail[Math.floor(rng() * steppingAvail.length)];
      }
      if (localAvail.length > 0) {
        return localAvail[Math.floor(rng() * localAvail.length)];
      }
      if (available.length > 0) {
        return available[Math.floor(rng() * available.length)];
      }
      // Fallback minor refinement
      return {
        key: 'tune_' + gen,
        title: '参数与提示模板微调 #' + gen,
        kind: 'local',
        addTrait: null,
        delta: (rng() - 0.35) * 3.5,
        diff: [
          { t: 'ctx', s: '# Minor heuristic parameter adjustment' },
          { t: 'del', s: '- temperature = 0.4' },
          { t: 'add', s: '+ temperature = 0.25' }
        ],
        note: '局部微调接近饱和，没有架构级突破时分数难以继续大幅攀升。'
      };
    }

    function stepGen() {
      if (currentGen >= MAX_GENS) {
        stopAuto();
        return;
      }
      currentGen += 1;
      const gateOn = elGate.checked;

      // Spawn 1-2 candidates per generation (2 in archive mode at selected gens for rich tree)
      const count = currentGen <= 9 && currentGen % 2 === 1 ? 2 : 1;

      for (let k = 0; k < count; k++) {
        const parent = pickParent();
        const mut = pickMutation(parent, currentGen);
        const noise = (rng() - 0.5) * 2.4;

        // If parent is contaminated, children suffer skill contamination drag!
        const contamPenalty = parent.traits.has('contaminated') ? -4.5 : 0;

        // Diminishing returns if only local tweaks without stepping stones
        let rawDelta = mut.delta + noise + contamPenalty;
        if (mut.kind === 'local' && parent.score > 42 && !parent.traits.has('ast') && !parent.traits.has('sim')) {
          rawDelta *= 0.35;
        }

        const nextScore = clamp(parent.score + rawDelta, 8, 92);
        const isSevereRegression = nextScore < parent.score - 4.5 || mut.kind === 'regression';

        let status = 'active';
        if (isSevereRegression) {
          if (gateOn) {
            status = 'gated';
            blockedCount += 1;
          } else {
            status = 'active'; // Leaked into archive!
            leakedCount += 1;
          }
        }

        const childTraits = new Set(parent.traits);
        if (mut.addTrait) childTraits.add(mut.addTrait);
        if (isSevereRegression && !gateOn) childTraits.add('contaminated');

        const childUsed = new Set(parent.usedKeys);
        childUsed.add(mut.key);

        const node = {
          id: nodes.length,
          parentId: parent.id,
          gen: currentGen,
          score: nextScore,
          title: 'v' + nodes.length + ' · ' + mut.title,
          status: status,
          isContaminated: childTraits.has('contaminated'),
          kind: mut.kind,
          traits: childTraits,
          usedKeys: childUsed,
          childrenCount: 0,
          diff: mut.diff,
          note: status === 'gated'
            ? '【沙盒门控已拦截】实测分数大幅回退，提交前门控阻止了该补丁进入活跃档案，避免了技能污染。'
            : (isSevereRegression && !gateOn)
              ? '【警告：退化补丁已泄漏】由于未开启提交前门控，该有害修改混入活跃档案，将拖累后续衍生分支！'
              : mut.note
        };

        parent.childrenCount += 1;
        nodes.push(node);
        selectedId = node.id;
      }

      updateInspector(nodes[selectedId]);
      render();

      if (currentGen >= MAX_GENS) stopAuto();
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      btnAuto.textContent = '▶ 自动演化';
    }

    function toggleAuto() {
      if (timer) {
        stopAuto();
      } else {
        if (currentGen >= MAX_GENS) resetTree();
        btnAuto.textContent = '⏸ 暂停';
        timer = setInterval(stepGen, 420);
      }
    }

    function updateInspector(node) {
      document.getElementById('dgm-node-title').textContent = node.title;
      document.getElementById('dgm-node-score').textContent = 'Score ' + node.score.toFixed(1) + '%';
      const statusLabel = node.status === 'gated'
        ? '已门控拦截'
        : node.isContaminated
          ? '活跃 (含污染退化)'
          : '活跃档案';
      document.getElementById('dgm-node-meta').textContent =
        '代数 Gen ' + node.gen + ' · 父节点 ' + (node.parentId === null ? 'None' : 'v' + node.parentId) + ' · 状态 ' + statusLabel;

      const diffEl = document.getElementById('dgm-node-diff');
      diffEl.innerHTML = node.diff.map((line) => {
        const cls = line.t === 'add' ? 'diff-add' : line.t === 'del' ? 'diff-del' : 'diff-ctx';
        const escaped = line.s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return '<span class="' + cls + '">' + escaped + '</span>';
      }).join('\n');

      document.getElementById('dgm-node-note').textContent = node.note;
    }

    function render() {
      const pal = getPalette();
      const { ctx, w, h } = prepCanvas(canvas);
      const pad = { l: 38, r: 28, t: 28, b: 32 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical generation bands
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (let g = 0; g <= MAX_GENS; g += 2) {
        const x = pad.l + (g / MAX_GENS) * pw;
        ctx.beginPath();
        ctx.moveTo(x, pad.t);
        ctx.lineTo(x, pad.t + ph);
        ctx.stroke();

        ctx.fillStyle = pal.muted;
        ctx.font = '10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('G' + g, x, h - 10);
      }

      // Horizontal score guide lines (20, 40, 60, 80)
      [20, 40, 60, 80].forEach((sc) => {
        const y = pad.t + ph - ((sc - 5) / 90) * ph;
        ctx.strokeStyle = pal.grid;
        ctx.beginPath();
        ctx.moveTo(pad.l, y);
        ctx.lineTo(pad.l + pw, y);
        ctx.stroke();

        ctx.fillStyle = pal.muted;
        ctx.font = '10px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(sc + '%', pad.l - 6, y + 3);
      });

      // Compute node coordinates: X = generation, Y = score (with slight anti-collision jitter per gen)
      const genBuckets = {};
      layoutPts = nodes.map((n) => {
        const key = n.gen;
        if (!genBuckets[key]) genBuckets[key] = [];
        const xBase = pad.l + (n.gen / MAX_GENS) * pw;
        let yBase = pad.t + ph - ((n.score - 5) / 90) * ph;

        // Avoid exact overlap within same generation
        for (const prevY of genBuckets[key]) {
          if (Math.abs(prevY - yBase) < 20) {
            yBase += yBase > prevY ? 18 : -18;
          }
        }
        yBase = clamp(yBase, pad.t + 14, pad.t + ph - 14);
        genBuckets[key].push(yBase);
        return { n, x: xBase, y: yBase };
      });

      // Find global best active node
      const activeNodes = nodes.filter((n) => n.status === 'active');
      const bestNode = activeNodes.reduce((b, c) => (c.score > b.score ? c : b), nodes[0]);

      // Trace lineage of selected node for highlighting
      const lineageSet = new Set();
      let cur = nodes[selectedId];
      while (cur) {
        lineageSet.add(cur.id);
        cur = cur.parentId !== null ? nodes[cur.parentId] : null;
      }

      // Draw edges
      layoutPts.forEach((pt) => {
        if (pt.n.parentId === null) return;
        const parentPt = layoutPts[pt.n.parentId];
        const inLineage = lineageSet.has(pt.n.id) && lineageSet.has(parentPt.n.id);
        const mx = (parentPt.x + pt.x) / 2;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(parentPt.x, parentPt.y);
        ctx.bezierCurveTo(mx, parentPt.y, mx, pt.y, pt.x, pt.y);

        if (pt.n.status === 'gated') {
          ctx.strokeStyle = pal.rose;
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.65;
        } else if (inLineage) {
          ctx.strokeStyle = pal.teal;
          ctx.lineWidth = 2.6;
        } else {
          ctx.strokeStyle = pal.axis;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.65;
        }
        ctx.stroke();
        ctx.restore();
      });

      // Draw nodes
      layoutPts.forEach((pt) => {
        const n = pt.n;
        const isBest = n.id === bestNode.id;
        const isSel = n.id === selectedId;
        const isHov = n.id === hoveredId;

        let fill = pal.indigo;
        if (n.status === 'gated' || n.isContaminated) fill = pal.rose;
        else if (isBest) fill = pal.teal;
        else if (n.kind === 'stepping') fill = pal.amber;

        ctx.save();
        if (isSel) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 17, 0, Math.PI * 2);
          ctx.fillStyle = fill;
          ctx.globalAlpha = 0.22;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        const r = isBest ? 12.5 : isSel || isHov ? 11.5 : 10.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = isSel ? 2.5 : 1.5;
        ctx.strokeStyle = pal.surface;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 9.5px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.round(n.score), pt.x, pt.y + 0.5);

        if (n.kind === 'stepping') {
          ctx.fillStyle = pal.amber;
          ctx.font = '700 9.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
          ctx.fillText('垫脚石', pt.x, pt.y + r + 9);
        } else if (isBest && n.id > 0) {
          ctx.fillStyle = pal.teal;
          ctx.font = '700 9.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
          ctx.fillText('最优 v' + n.id, pt.x, pt.y - r - 8);
        }
        ctx.restore();
      });

      // Metrics
      document.getElementById('sim5-gen').textContent = currentGen + ' / ' + MAX_GENS;
      document.getElementById('sim5-best').textContent = bestNode.score.toFixed(1) + '%';
      document.getElementById('sim5-archive-size').textContent = String(activeNodes.length);
      document.getElementById('sim5-regressions').textContent = blockedCount + ' 拦截 / ' + leakedCount + ' 泄漏';
    }

    function hitNode(evt) {
      const rect = canvas.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      const my = evt.clientY - rect.top;
      for (let i = layoutPts.length - 1; i >= 0; i--) {
        const pt = layoutPts[i];
        if (Math.hypot(pt.x - mx, pt.y - my) <= 16) return pt.n;
      }
      return null;
    }

    canvas.addEventListener('mousemove', (e) => {
      const hit = hitNode(e);
      const next = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'default';
      if (next !== hoveredId) {
        hoveredId = next;
        render();
      }
    });

    canvas.addEventListener('click', (e) => {
      const hit = hitNode(e);
      if (hit) {
        selectedId = hit.id;
        updateInspector(hit);
        render();
      }
    });

    btnStep.addEventListener('click', () => { stopAuto(); stepGen(); });
    btnAuto.addEventListener('click', toggleAuto);
    btnReset.addEventListener('click', resetTree);

    document.querySelectorAll('.seg-btn[data-lab="5"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        strategy = btn.dataset.strategy;
        document.querySelectorAll('.seg-btn[data-lab="5"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        resetTree();
        toggleAuto();
      });
    });

    elGate.addEventListener('change', () => {
      resetTree();
    });

    redrawRegistry.push(render);
    resetTree();
  }

  /* ========================================================================
     LAB 6: Model Collapse Real-Time Monte Carlo + KDE Distribution Lab
     ======================================================================== */
  function initLab6() {
    const distCanvas = document.getElementById('canvas-collapse-dist');
    const metCanvas = document.getElementById('canvas-collapse-metrics');
    if (!distCanvas || !metCanvas) return;

    const elRealMix = document.getElementById('sim6-realmix');
    const elSamples = document.getElementById('sim6-samples');
    const elTemp = document.getElementById('sim6-temp');
    const elVerifier = document.getElementById('sim6-verifier');
    const elScrub = document.getElementById('sim6-gen-scrub');

    const btnPlay = document.getElementById('sim6-play');
    const btnStep = document.getElementById('sim6-step');
    const btnReset = document.getElementById('sim6-reset');

    const presets = {
      collapse: { realMix: 0.00, samples: 70,  temp: 0.82, verifier: false },
      anchored: { realMix: 0.25, samples: 90,  temp: 0.84, verifier: false },
      filtered: { realMix: 0.05, samples: 90,  temp: 0.84, verifier: true }
    };

    const MAX_GENS = 25;
    const X_MIN = -4.2;
    const X_MAX = 4.6;
    const GRID_N = 176;
    const DX = (X_MAX - X_MIN) / (GRID_N - 1);
    const XS = Array.from({ length: GRID_N }, (_, i) => X_MIN + i * DX);

    function gaussPdf(x, mu, sd) {
      const z = (x - mu) / sd;
      return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
    }

    // Ground truth P_0(x): Majority mode (-0.8) + Minority long-tail knowledge (+2.3)
    function trueDensityAt(x) {
      return 0.78 * gaussPdf(x, -0.85, 0.88) + 0.22 * gaussPdf(x, 2.35, 0.56);
    }

    function normalizePdf(arr) {
      let sum = 0;
      for (let i = 0; i < arr.length; i++) sum += arr[i] * DX;
      const inv = sum > 0 ? 1 / sum : 1;
      return arr.map((v) => v * inv);
    }

    const P0 = normalizePdf(XS.map(trueDensityAt));

    function computeStats(pdf) {
      let mean = 0;
      for (let i = 0; i < GRID_N; i++) mean += XS[i] * pdf[i] * DX;
      let variance = 0;
      for (let i = 0; i < GRID_N; i++) {
        const d = XS[i] - mean;
        variance += d * d * pdf[i] * DX;
      }
      let tailMass = 0;
      let kl = 0;
      for (let i = 0; i < GRID_N; i++) {
        if (XS[i] >= 1.2) tailMass += pdf[i] * DX;
        const p = Math.max(P0[i], 1e-6);
        const q = Math.max(pdf[i], 1e-5);
        kl += p * Math.log(p / q) * DX;
      }
      return { sd: Math.sqrt(Math.max(1e-6, variance)), tailMass, kl: Math.max(0, kl) };
    }

    const BASE_STATS = computeStats(P0);

    function sampleFromPdf(pdf, temp, rng) {
      // Raise pdf to power (1/temp) to model top-p / low-temperature tail truncation
      const pow = 1 / temp;
      const weights = new Float64Array(GRID_N);
      let total = 0;
      for (let i = 0; i < GRID_N; i++) {
        const w = Math.pow(Math.max(pdf[i], 0), pow);
        weights[i] = w;
        total += w;
      }
      let r = rng() * total;
      for (let i = 0; i < GRID_N; i++) {
        r -= weights[i];
        if (r <= 0) return XS[i] + (rng() - 0.5) * DX;
      }
      return XS[GRID_N - 1];
    }

    function sampleFromTrue(rng) {
      if (rng() < 0.78) return -0.85 + randNormal(rng) * 0.88;
      return 2.35 + randNormal(rng) * 0.56;
    }

    function fitKDE(samples) {
      // Silverman's rule of thumb bandwidth with mild floor
      const n = samples.length;
      let mean = 0;
      for (let i = 0; i < n; i++) mean += samples[i];
      mean /= n;
      let v = 0;
      for (let i = 0; i < n; i++) v += (samples[i] - mean) * (samples[i] - mean);
      const sd = Math.sqrt(v / Math.max(1, n - 1));
      const bw = clamp(0.88 * sd * Math.pow(n, -0.2), 0.14, 0.55);

      const out = new Array(GRID_N).fill(0);
      for (let j = 0; j < n; j++) {
        const s = samples[j];
        for (let i = 0; i < GRID_N; i++) {
          const z = (XS[i] - s) / bw;
          if (Math.abs(z) < 4.5) {
            out[i] += Math.exp(-0.5 * z * z);
          }
        }
      }
      return normalizePdf(out);
    }

    let history = [];
    let viewGen = 0;
    let timer = null;
    let runSeed = 60601;

    function runFullSimulation() {
      stopPlay();
      const realMix = parseFloat(elRealMix.value);
      const M = parseInt(elSamples.value, 10);
      const temp = parseFloat(elTemp.value);
      const useVerifier = elVerifier.checked;
      const rng = mulberry32(runSeed);

      history = [{ pdf: P0.slice(), stats: BASE_STATS }];
      let curPdf = P0;

      for (let g = 1; g <= MAX_GENS; g++) {
        const samples = [];
        for (let i = 0; i < M; i++) {
          if (rng() < realMix) {
            samples.push(sampleFromTrue(rng));
          } else {
            let x = sampleFromPdf(curPdf, temp, rng);
            if (useVerifier) {
              // Grounded verifier removes truncation bias and rejects off-support drift
              x = sampleFromPdf(curPdf, 1.0, rng);
              const trueSupport = trueDensityAt(x);
              if (trueSupport < 0.03) {
                x = sampleFromTrue(rng);
              } else if (x < 1.2 && rng() < 0.03) {
                // Mild coverage-preserving resampling keeps minority tail anchored
                x = 2.35 + randNormal(rng) * 0.56;
              }
            }
            samples.push(clamp(x, X_MIN + 0.1, X_MAX - 0.1));
          }
        }
        curPdf = fitKDE(samples);
        history.push({ pdf: curPdf, stats: computeStats(curPdf) });
      }
    }

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      btnPlay.textContent = '▶ 演化 25 代';
    }

    function togglePlay() {
      if (timer) {
        stopPlay();
      } else {
        if (viewGen >= MAX_GENS) viewGen = 0;
        btnPlay.textContent = '⏸ 暂停';
        timer = setInterval(() => {
          viewGen += 1;
          elScrub.value = String(viewGen);
          render();
          if (viewGen >= MAX_GENS) stopPlay();
        }, 180);
      }
    }

    function render() {
      const pal = getPalette();
      document.getElementById('sim6-realmix-val').textContent = Math.round(parseFloat(elRealMix.value) * 100) + '%';
      document.getElementById('sim6-samples-val').textContent = elSamples.value;
      document.getElementById('sim6-temp-val').textContent = parseFloat(elTemp.value).toFixed(2);
      document.getElementById('sim6-gen-scrub-val').textContent = 'Gen ' + viewGen;

      const cur = history[viewGen] || history[0];
      const sdPct = (cur.stats.sd / BASE_STATS.sd) * 100;
      const tailPct = (cur.stats.tailMass / BASE_STATS.tailMass) * 100;

      // 1. Distribution Density Canvas
      {
        const { ctx, w, h } = prepCanvas(distCanvas);
        const pad = { l: 42, r: 18, t: 22, b: 30 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        drawAxesGrid(ctx, pad, w, h, 4, 3, pal, '知识概念空间 x（左侧为主流常识，右侧为罕见长尾知识）', '密度');

        const maxY = Math.max(0.55, Math.max(...cur.pdf) * 1.12);
        const xOf = (x) => pad.l + ((x - X_MIN) / (X_MAX - X_MIN)) * pw;
        const yOf = (y) => pad.t + ph - (y / maxY) * ph;

        // Highlight minority tail zone x >= 1.2
        ctx.fillStyle = pal.tealSoft;
        ctx.fillRect(xOf(1.2), pad.t, xOf(X_MAX) - xOf(1.2), ph);
        ctx.fillStyle = pal.teal;
        ctx.font = '10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('长尾少数知识区', xOf(X_MAX) - 6, pad.t + 14);

        // True P0 dashed curve
        ctx.save();
        ctx.strokeStyle = pal.muted;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        for (let i = 0; i < GRID_N; i++) {
          const x = xOf(XS[i]);
          const y = yOf(P0[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Current Pg filled curve
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(xOf(XS[0]), pad.t + ph);
        for (let i = 0; i < GRID_N; i++) {
          ctx.lineTo(xOf(XS[i]), yOf(cur.pdf[i]));
        }
        ctx.lineTo(xOf(XS[GRID_N - 1]), pad.t + ph);
        ctx.closePath();
        ctx.fillStyle = tailPct < 35 ? pal.roseSoft : pal.indigoSoft;
        ctx.fill();

        ctx.strokeStyle = tailPct < 35 ? pal.rose : pal.indigo;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Metrics Trajectory Canvas (Tail survival & SD survival over 0..25)
      {
        const { ctx, w, h } = prepCanvas(metCanvas);
        const pad = { l: 42, r: 18, t: 14, b: 26 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        drawAxesGrid(ctx, pad, w, h, 5, 2, pal, '代数 Generation (可拖动上方时间轴回放)', '留存率 %');

        const xOf = (g) => pad.l + (g / MAX_GENS) * pw;
        const yOf = (pct) => pad.t + ph - (clamp(pct, 0, 125) / 125) * ph;

        ctx.font = '10px ui-monospace, monospace';
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'right';
        [0, 50, 100].forEach((val) => {
          ctx.fillText(val + '%', pad.l - 6, yOf(val) + 3);
        });

        // 100% baseline
        ctx.save();
        ctx.strokeStyle = pal.axis;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(pad.l, yOf(100));
        ctx.lineTo(pad.l + pw, yOf(100));
        ctx.stroke();
        ctx.restore();

        // Variance (SD) survival curve
        ctx.save();
        ctx.strokeStyle = pal.indigo;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        history.forEach((hItem, g) => {
          const v = (hItem.stats.sd / BASE_STATS.sd) * 100;
          if (g === 0) ctx.moveTo(xOf(g), yOf(v));
          else ctx.lineTo(xOf(g), yOf(v));
        });
        ctx.stroke();
        ctx.restore();

        // Tail survival curve
        ctx.save();
        ctx.strokeStyle = pal.teal;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        history.forEach((hItem, g) => {
          const v = (hItem.stats.tailMass / BASE_STATS.tailMass) * 100;
          if (g === 0) ctx.moveTo(xOf(g), yOf(v));
          else ctx.lineTo(xOf(g), yOf(v));
        });
        ctx.stroke();
        ctx.restore();

        // Current time marker
        const cx = xOf(viewGen);
        ctx.save();
        ctx.strokeStyle = pal.rose;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, pad.t);
        ctx.lineTo(cx, pad.t + ph);
        ctx.stroke();
        ctx.restore();
      }

      // Telemetry readout
      document.getElementById('sim6-gen').textContent = viewGen + ' / ' + MAX_GENS;
      document.getElementById('sim6-variance').textContent = Math.round(sdPct) + '%';
      document.getElementById('sim6-tail').textContent = Math.round(tailPct) + '%';
      document.getElementById('sim6-kl').textContent = cur.stats.kl.toFixed(2);

      let insight = '';
      if (viewGen === 0) {
        insight = '<strong>初始真实分布：</strong>右侧隆起代表占 22% 的罕见长尾知识。点击“演化 25 代”或拖动时间轴，观察无锚点递归采样如何一步步吞噬尾部信息。';
      } else if (tailPct < 20) {
        insight = '<strong>严重模型坍塌：</strong>右侧长尾知识几乎完全消失（仅剩 ' + Math.round(tailPct) + '%），分布急剧向单一主流峰塌缩。这直观解释了为何单纯用合成数据循环替换训练集会损害模型多样性。';
      } else if (tailPct < 65) {
        insight = '<strong>早期尾部侵蚀：</strong>主流峰值开始变尖，长尾模式已出现明显衰减。尝试提高“真实数据混入比例”或开启“外部验证器保尾过滤”对比效果。';
      } else {
        insight = '<strong>分布保持稳定：</strong>真实数据锚点或外部验证过滤成功锁住了长尾支撑集，分布标准差与尾部知识在多代演化后依然保持健康覆盖。';
      }
      document.getElementById('sim6-insight').innerHTML = insight;
    }

    function recomputeAndShow(preserveGen) {
      runFullSimulation();
      if (!preserveGen) {
        viewGen = 0;
        elScrub.value = '0';
      }
      render();
    }

    btnPlay.addEventListener('click', togglePlay);
    btnStep.addEventListener('click', () => {
      stopPlay();
      if (viewGen < MAX_GENS) {
        viewGen += 1;
        elScrub.value = String(viewGen);
        render();
      }
    });
    btnReset.addEventListener('click', () => {
      runSeed += 17;
      recomputeAndShow(false);
    });

    elScrub.addEventListener('input', () => {
      stopPlay();
      viewGen = parseInt(elScrub.value, 10);
      render();
    });

    [elRealMix, elSamples, elTemp, elVerifier].forEach((el) => {
      el.addEventListener('input', () => {
        document.querySelectorAll('.preset-btn[data-lab="6"]').forEach((b) => b.classList.remove('active'));
        recomputeAndShow(true);
      });
    });

    document.querySelectorAll('.preset-btn[data-lab="6"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        elRealMix.value = p.realMix;
        elSamples.value = p.samples;
        elTemp.value = p.temp;
        elVerifier.checked = p.verifier;
        document.querySelectorAll('.preset-btn[data-lab="6"]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        recomputeAndShow(false);
        togglePlay();
      });
    });

    redrawRegistry.push(render);
    recomputeAndShow(false);
  }

  /* ------------------------------------------------------------------------
     Expose Init & Global Redraw Hook
     ------------------------------------------------------------------------ */
  window.RSISims = {
    initAll: function () {
      initLab1();
      initLab2();
      initLab3();
      initLab4();
      initLab5();
      initLab6();
    },
    redrawAll: function () {
      redrawRegistry.forEach((fn) => fn());
    }
  };
})();
