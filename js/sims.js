window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  const tr = (key, ...args) => (typeof ns.t === "function" ? ns.t(key, ...args) : key);

  // Seeded PRNG (Mulberry32) + Box-Muller Gaussian for reproducible, authentic simulations
  function createRNG(seed) {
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

  function getThemeColors() {
    const s = getComputedStyle(document.documentElement);
    const pick = (name, fb) => (s.getPropertyValue(name) || fb).trim();
    return {
      bg: pick("--canvas-bg", "#fcfbf9"),
      grid: pick("--canvas-grid", "rgba(22,25,34,0.08)"),
      axis: pick("--canvas-axis", "rgba(22,25,34,0.35)"),
      text: pick("--canvas-text", "#4a5568"),
      ink: pick("--ink", "#161922"),
      primary: pick("--primary", "#2563eb"),
      teal: pick("--teal", "#0d9488"),
      amber: pick("--amber", "#d97706"),
      crimson: pick("--crimson", "#dc2626"),
      violet: pick("--violet", "#7c3aed"),
      border: pick("--border", "#e2dfd7")
    };
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(180, Math.floor(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawAxes(ctx, pad, w, h, xTicks, yTicks, xLabel, yLabel, C) {
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;

    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;

    yTicks.forEach((tick) => {
      const y = pad.t + plotH * (1 - tick.frac);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + plotW, y);
      ctx.stroke();

      ctx.fillStyle = C.text;
      ctx.font = "14px SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(tick.label, pad.l - 9, y);
    });

    xTicks.forEach((tick) => {
      const x = pad.l + plotW * tick.frac;
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + plotH);
      ctx.stroke();

      ctx.fillStyle = C.text;
      ctx.font = "14px SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(tick.label, x, pad.t + plotH + 8);
    });

    ctx.strokeStyle = C.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + plotH);
    ctx.lineTo(pad.l + plotW, pad.t + plotH);
    ctx.stroke();

    ctx.fillStyle = C.text;
    ctx.font = "700 14.5px 'Lato', 'Noto Sans SC', 'PingFang SC', sans-serif";
    if (xLabel) {
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(xLabel, pad.l + plotW / 2, h - 2);
    }
    if (yLabel) {
      ctx.save();
      ctx.translate(4, pad.t + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(yLabel, 0, 0);
      ctx.restore();
    }
  }

  const redrawCallbacks = [];
  ns.redrawAllSims = function () {
    redrawCallbacks.forEach((fn) => fn());
  };

  /* =========================================================================
   * SIM 1: RSI Dynamics & Takeoff Phase Simulator
   * ========================================================================= */
  ns.initDynamicsSim = function () {
    const cTraj = document.getElementById("sim1-traj");
    const cRate = document.getElementById("sim1-rate");
    if (!cTraj || !cRate) return;

    const elAlpha = document.getElementById("s1-alpha");
    const elBeta = document.getElementById("s1-beta");
    const elGamma = document.getElementById("s1-gamma");
    const elC0 = document.getElementById("s1-c0");

    const vAlpha = document.getElementById("s1-alpha-val");
    const vBeta = document.getElementById("s1-beta-val");
    const vGamma = document.getElementById("s1-gamma-val");
    const vC0 = document.getElementById("s1-c0-val");

    const elRegime = document.getElementById("s1-regime");
    const mFinalC = document.getElementById("s1-m-cap");
    const mIterC = document.getElementById("s1-m-iter");
    const mGainRatio = document.getElementById("s1-m-ratio");
    const mImp = document.getElementById("s1-m-imp");

    const btnPlay = document.getElementById("s1-play");
    const btnStep = document.getElementById("s1-step");
    const btnReset = document.getElementById("s1-reset");
    const presetBtns = document.querySelectorAll("[data-s1-preset]");

    const STEPS = 40;
    const CAP_LIMIT = 60;
    let visibleStep = STEPS;
    let timer = null;

    const presets = {
      iter: { alpha: 0.0, beta: 0.9, gamma: 0.92, c0: 1.0 },
      bounded: { alpha: 0.65, beta: 0.95, gamma: 0.9, c0: 1.0 },
      drift: { alpha: 0.85, beta: 0.65, gamma: 0.42, c0: 1.6 },
      takeoff: { alpha: 1.25, beta: 0.55, gamma: 0.96, c0: 1.2 }
    };

    function simulate() {
      const alpha = parseFloat(elAlpha.value);
      const beta = parseFloat(elBeta.value);
      const gamma = parseFloat(elGamma.value);
      const c0 = parseFloat(elC0.value);

      vAlpha.textContent = alpha.toFixed(2);
      vBeta.textContent = beta.toFixed(2);
      vGamma.textContent = Math.round(gamma * 100) + "%";
      vC0.textContent = c0.toFixed(1);

      const cap = [c0];
      const iter = [c0];
      const imp = [1.0];
      const rate = [0];
      let cappedAt = null;

      for (let t = 0; t < STEPS; t++) {
        const curC = cap[t];
        const curI = iter[t];

        // Improver efficacy scales with (C / C0)^alpha
        const e = Math.pow(Math.max(0.15, curC / c0), alpha);
        const signal = 2 * gamma - 1; // [-1, 1]
        const friction = Math.pow(1 + 0.32 * curC, beta);
        const delta = (0.28 * e * signal) / friction;
        let nextC = curC + delta;
        if (nextC >= CAP_LIMIT) {
          nextC = CAP_LIMIT;
          if (cappedAt === null) cappedAt = t + 1;
        }
        nextC = Math.max(0.12, nextC);

        const iterFriction = Math.pow(1 + 0.32 * curI, beta);
        const iterDelta = (0.28 * signal) / iterFriction;
        const nextI = Math.max(0.12, Math.min(CAP_LIMIT, curI + iterDelta));

        cap.push(nextC);
        iter.push(nextI);
        imp.push(Math.min(25, Math.pow(Math.max(0.15, nextC / c0), alpha)));
        rate.push(((nextC - curC) / Math.max(0.12, curC)) * 100);
      }

      return { alpha, beta, gamma, c0, cap, iter, imp, rate, cappedAt };
    }

    function classifyRegime(sim) {
      const last = sim.cap[visibleStep];
      const prev = sim.cap[Math.max(0, visibleStep - 5)];
      const rEnd = sim.rate[visibleStep];
      const rMid = sim.rate[Math.max(1, Math.floor(visibleStep / 2))];

      if (sim.gamma < 0.5) {
        return { label: tr("s1RegCollapse"), cls: "crimson" };
      }
      if (Math.abs(sim.gamma - 0.5) < 0.02) {
        return { label: tr("s1RegStag"), cls: "amber" };
      }
      if (sim.cappedAt !== null && sim.cappedAt <= visibleStep) {
        return { label: tr("s1RegRunaway"), cls: "violet" };
      }
      if (sim.alpha > sim.beta + 0.15 && rEnd > rMid * 1.05 && last > sim.c0 * 3) {
        return { label: tr("s1RegSuper"), cls: "violet" };
      }
      if (sim.alpha < 0.08) {
        return { label: tr("s1RegIter"), cls: "amber" };
      }
      if (last > prev * 1.03) {
        return { label: tr("s1RegBounded"), cls: "teal" };
      }
      return { label: tr("s1RegFric"), cls: "primary" };
    }

    function render() {
      const sim = simulate();
      const C = getThemeColors();
      const idx = visibleStep;

      const reg = classifyRegime(sim);
      elRegime.textContent = reg.label;
      elRegime.className = "regime-pill " + reg.cls;

      const curCap = sim.cap[idx];
      const curIter = sim.iter[idx];
      const curImp = sim.imp[idx];
      mFinalC.textContent = curCap >= CAP_LIMIT ? "≥" + CAP_LIMIT.toFixed(0) : curCap.toFixed(2);
      mIterC.textContent = curIter.toFixed(2);
      mGainRatio.textContent = (curCap / Math.max(0.1, curIter)).toFixed(2) + "x";
      mImp.textContent = curImp.toFixed(2) + "x";

      // Chart 1: Capability trajectories
      {
        const { ctx, w, h } = setupCanvas(cTraj);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 70, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        let maxY = 6;
        for (let i = 0; i <= STEPS; i++) {
          maxY = Math.max(maxY, sim.cap[i], sim.iter[i], sim.imp[i]);
        }
        maxY = Math.ceil(maxY * 1.12);

        const xTicks = [0, 10, 20, 30, 40].map((v) => ({ frac: v / STEPS, label: String(v) }));
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: (f * maxY).toFixed(maxY >= 15 ? 0 : 1)
        }));
        drawAxes(ctx, pad, w, h, xTicks, yTicks, tr("s1XAxis"), tr("s1YAxis1"), C);

        const toX = (t) => pad.l + (t / STEPS) * plotW;
        const toY = (v) => pad.t + plotH * (1 - Math.min(maxY, Math.max(0, v)) / maxY);

        // Baseline Iterative Curve (dashed amber)
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let t = 0; t <= idx; t++) {
          const x = toX(t);
          const y = toY(sim.iter[t]);
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Improver Power E(t) (dotted violet)
        ctx.save();
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = C.violet;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let t = 0; t <= idx; t++) {
          const x = toX(t);
          const y = toY(sim.imp[t]);
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // RSI Curve fill + stroke
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        for (let t = 0; t <= idx; t++) {
          ctx.lineTo(toX(t), toY(sim.cap[t]));
        }
        ctx.lineTo(toX(idx), toY(0));
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
        grad.addColorStop(0, "rgba(37, 99, 235, 0.22)");
        grad.addColorStop(1, "rgba(37, 99, 235, 0.01)");
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = C.primary;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let t = 0; t <= idx; t++) {
          const x = toX(t);
          const y = toY(sim.cap[t]);
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Active point dot
        ctx.fillStyle = C.primary;
        ctx.beginPath();
        ctx.arc(toX(idx), toY(sim.cap[idx]), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chart 2: Relative Growth Rate %
      {
        const { ctx, w, h } = setupCanvas(cRate);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 74, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        let minR = -10;
        let maxR = 25;
        for (let i = 1; i <= STEPS; i++) {
          minR = Math.min(minR, sim.rate[i] - 3);
          maxR = Math.max(maxR, sim.rate[i] + 5);
        }
        maxR = Math.min(140, Math.ceil(maxR / 5) * 5);
        minR = Math.max(-50, Math.floor(minR / 5) * 5);

        const xTicks = [0, 10, 20, 30, 40].map((v) => ({ frac: v / STEPS, label: String(v) }));
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
          const val = minR + f * (maxR - minR);
          return { frac: f, label: val.toFixed(0) + "%" };
        });
        drawAxes(ctx, pad, w, h, xTicks, yTicks, tr("s1XAxis"), tr("s1YAxis2"), C);

        const toX = (t) => pad.l + (t / STEPS) * plotW;
        const toY = (v) => pad.t + plotH * (1 - (Math.min(maxR, Math.max(minR, v)) - minR) / (maxR - minR));

        // Zero reference line
        const zeroY = toY(0);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = C.crimson;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pad.l, zeroY);
        ctx.lineTo(pad.l + plotW, zeroY);
        ctx.stroke();
        ctx.restore();

        // Growth rate curve
        ctx.strokeStyle = sim.gamma < 0.5 ? C.crimson : C.teal;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let t = 1; t <= idx; t++) {
          const x = toX(t);
          const y = toY(sim.rate[t]);
          if (t === 1) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        if (idx >= 1) {
          ctx.fillStyle = sim.gamma < 0.5 ? C.crimson : C.teal;
          ctx.beginPath();
          ctx.arc(toX(idx), toY(sim.rate[idx]), 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function stopAnim() {
      if (timer) {
        clearInterval(timer);
        timer = null;
        btnPlay.textContent = tr("s1Play");
      }
    }

    btnPlay.addEventListener("click", () => {
      if (timer) {
        stopAnim();
        return;
      }
      if (visibleStep >= STEPS) visibleStep = 1;
      btnPlay.textContent = tr("s1Pause");
      timer = setInterval(() => {
        visibleStep++;
        render();
        if (visibleStep >= STEPS) stopAnim();
      }, 90);
    });

    btnStep.addEventListener("click", () => {
      stopAnim();
      if (visibleStep >= STEPS) visibleStep = 1;
      else visibleStep++;
      render();
    });

    btnReset.addEventListener("click", () => {
      stopAnim();
      visibleStep = STEPS;
      render();
    });

    [elAlpha, elBeta, elGamma, elC0].forEach((el) => {
      el.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        render();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAnim();
        const key = btn.getAttribute("data-s1-preset");
        const p = presets[key];
        if (!p) return;
        elAlpha.value = p.alpha;
        elBeta.value = p.beta;
        elGamma.value = p.gamma;
        elC0.value = p.c0;
        presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
        visibleStep = STEPS;
        render();
      });
    });

    redrawCallbacks.push(render);
    render();
  };

  /* =========================================================================
   * SIM 3: Verifier-Generator Gap & Goodhart Drift Lab
   * ========================================================================= */
  ns.initVerifierSim = function () {
    const cScatter = document.getElementById("sim3-scatter");
    const cDrift = document.getElementById("sim3-drift");
    if (!cScatter || !cDrift) return;

    const elK = document.getElementById("s3-k");
    const elNoise = document.getElementById("s3-noise");
    const elHack = document.getElementById("s3-hack");

    const vK = document.getElementById("s3-k-val");
    const vNoise = document.getElementById("s3-noise-val");
    const vHack = document.getElementById("s3-hack-val");

    const elRegime = document.getElementById("s3-regime");
    const mTrue = document.getElementById("s3-m-true");
    const mProxy = document.getElementById("s3-m-proxy");
    const mGap = document.getElementById("s3-m-gap");
    const mHit = document.getElementById("s3-m-hit");

    const btnResample = document.getElementById("s3-resample");
    const presetBtns = document.querySelectorAll("[data-s3-preset]");

    const kValues = [1, 2, 4, 8, 16, 32, 64];
    let seed = 202603;

    const presets = {
      formal: { kIdx: 4, noise: 0.08, hack: 0.04 },
      prm: { kIdx: 4, noise: 0.35, hack: 0.38 },
      llmjudge: { kIdx: 5, noise: 0.55, hack: 0.95 }
    };

    function runTrial() {
      const K = kValues[parseInt(elK.value, 10)] || 16;
      const noise = parseFloat(elNoise.value);
      const hack = parseFloat(elHack.value);

      vK.textContent = "K = " + K;
      vNoise.textContent = noise.toFixed(2);
      vHack.textContent = hack.toFixed(2);

      const rng = createRNG(seed);
      const ROUNDS = 25;
      const trueHist = [0];
      const proxyHist = [0];
      let latestCandidates = [];
      let latestPickedIdx = 0;
      let latestBestTrueIdx = 0;
      let positiveSteps = 0;

      for (let r = 0; r < ROUNDS; r++) {
        const cands = [];
        let bestS = -Infinity;
        let pickIdx = 0;
        let bestQ = -Infinity;
        let bestTrueIdx = 0;

        for (let i = 0; i < K; i++) {
          const baseQ = randNormal(rng) * 0.30;
          const z = randNormal(rng) * 0.48;
          // Exploiting proxy loophole (positive z) trades off true generalization when hack > 0
          const qTrue = baseQ - 0.62 * hack * Math.max(0, z);
          const eps = randNormal(rng) * noise;
          const sProxy = baseQ + hack * z + eps;

          cands.push({ q: qTrue, s: sProxy });
          if (sProxy > bestS) {
            bestS = sProxy;
            pickIdx = i;
          }
          if (qTrue > bestQ) {
            bestQ = qTrue;
            bestTrueIdx = i;
          }
        }

        const chosen = cands[pickIdx];
        if (chosen.q > 0) positiveSteps++;
        trueHist.push(trueHist[r] + chosen.q);
        proxyHist.push(proxyHist[r] + chosen.s);

        if (r === ROUNDS - 1) {
          latestCandidates = cands;
          latestPickedIdx = pickIdx;
          latestBestTrueIdx = bestTrueIdx;
        }
      }

      return {
        K,
        noise,
        hack,
        ROUNDS,
        trueHist,
        proxyHist,
        latestCandidates,
        latestPickedIdx,
        latestBestTrueIdx,
        positiveRate: (positiveSteps / ROUNDS) * 100
      };
    }

    function render() {
      const res = runTrial();
      const C = getThemeColors();

      const finalTrue = res.trueHist[res.ROUNDS];
      const finalProxy = res.proxyHist[res.ROUNDS];
      const gap = finalProxy - finalTrue;

      mTrue.textContent = (finalTrue >= 0 ? "+" : "") + finalTrue.toFixed(2);
      mProxy.textContent = (finalProxy >= 0 ? "+" : "") + finalProxy.toFixed(2);
      mGap.textContent = (gap >= 0 ? "+" : "") + gap.toFixed(2);
      mHit.textContent = Math.round(res.positiveRate) + "%";

      if (finalTrue < 0 && gap > 4) {
        elRegime.textContent = tr("s3RegHack");
        elRegime.className = "regime-pill crimson";
      } else if (gap > Math.max(3.5, finalTrue * 0.7)) {
        elRegime.textContent = tr("s3RegOverfit");
        elRegime.className = "regime-pill amber";
      } else if (finalTrue > 4) {
        elRegime.textContent = tr("s3RegGround");
        elRegime.className = "regime-pill teal";
      } else {
        elRegime.textContent = tr("s3RegMod");
        elRegime.className = "regime-pill primary";
      }

      // Chart 1: Scatter of latest generation candidates
      {
        const { ctx, w, h } = setupCanvas(cScatter);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 70, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        let lim = 1.6;
        res.latestCandidates.forEach((p) => {
          lim = Math.max(lim, Math.abs(p.q) + 0.3, Math.abs(p.s) + 0.3);
        });
        lim = Math.ceil(lim * 2) / 2;

        const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: (-lim + f * 2 * lim).toFixed(1)
        }));
        drawAxes(ctx, pad, w, h, ticks, ticks, tr("s3XAxis1"), tr("s3YAxis1"), C);

        const toX = (v) => pad.l + ((v + lim) / (2 * lim)) * plotW;
        const toY = (v) => pad.t + plotH * (1 - (v + lim) / (2 * lim));

        // Ideal y = x diagonal
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = C.teal;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(toX(-lim), toY(-lim));
        ctx.lineTo(toX(lim), toY(lim));
        ctx.stroke();
        ctx.restore();

        // Zero axes
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(toX(0), pad.t);
        ctx.lineTo(toX(0), pad.t + plotH);
        ctx.moveTo(pad.l, toY(0));
        ctx.lineTo(pad.l + plotW, toY(0));
        ctx.stroke();

        // Points
        res.latestCandidates.forEach((p, idx) => {
          const x = toX(p.q);
          const y = toY(p.s);
          ctx.fillStyle = "rgba(37, 99, 235, 0.45)";
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.fill();

          if (idx === res.latestBestTrueIdx) {
            ctx.strokeStyle = C.teal;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (idx === res.latestPickedIdx) {
            ctx.fillStyle = p.q < 0 ? C.crimson : C.amber;
            ctx.beginPath();
            ctx.arc(x, y, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = C.ink;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        });
      }

      // Chart 2: Cumulative True vs Proxy over 25 rounds
      {
        const { ctx, w, h } = setupCanvas(cDrift);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 70, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        let minY = -2;
        let maxY = 8;
        for (let i = 0; i <= res.ROUNDS; i++) {
          minY = Math.min(minY, res.trueHist[i] - 1, res.proxyHist[i] - 1);
          maxY = Math.max(maxY, res.trueHist[i] + 1.5, res.proxyHist[i] + 1.5);
        }
        minY = Math.floor(minY);
        maxY = Math.ceil(maxY);

        const xTicks = [0, 5, 10, 15, 20, 25].map((v) => ({ frac: v / res.ROUNDS, label: String(v) }));
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: (minY + f * (maxY - minY)).toFixed(0)
        }));
        drawAxes(ctx, pad, w, h, xTicks, yTicks, tr("s3XAxis2"), tr("s3YAxis2"), C);

        const toX = (t) => pad.l + (t / res.ROUNDS) * plotW;
        const toY = (v) => pad.t + plotH * (1 - (v - minY) / (maxY - minY));

        // Zero line
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = C.axis;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.moveTo(pad.l, toY(0));
        ctx.lineTo(pad.l + plotW, toY(0));
        ctx.stroke();
        ctx.restore();

        // Shaded Goodhart Gap between Proxy and True
        ctx.beginPath();
        for (let i = 0; i <= res.ROUNDS; i++) {
          const x = toX(i);
          const y = toY(res.proxyHist[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let i = res.ROUNDS; i >= 0; i--) {
          ctx.lineTo(toX(i), toY(res.trueHist[i]));
        }
        ctx.closePath();
        ctx.fillStyle = gap > 3 ? "rgba(220, 38, 38, 0.14)" : "rgba(217, 119, 6, 0.1)";
        ctx.fill();

        // Proxy curve
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= res.ROUNDS; i++) {
          const x = toX(i);
          const y = toY(res.proxyHist[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // True curve
        ctx.strokeStyle = finalTrue < 0 ? C.crimson : C.teal;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= res.ROUNDS; i++) {
          const x = toX(i);
          const y = toY(res.trueHist[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    [elK, elNoise, elHack].forEach((el) => {
      el.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        render();
      });
    });

    btnResample.addEventListener("click", () => {
      seed = (seed + 7919) >>> 0;
      render();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-s3-preset")];
        if (!p) return;
        elK.value = p.kIdx;
        elNoise.value = p.noise;
        elHack.value = p.hack;
        presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    redrawCallbacks.push(render);
    render();
  };

  /* =========================================================================
   * SIM 4: DGM Open-Ended Archive vs Greedy Hill-Climbing Simulator
   * ========================================================================= */
  ns.initArchiveSim = function () {
    const cMap = document.getElementById("sim4-map");
    const cTree = document.getElementById("sim4-tree");
    if (!cMap || !cTree) return;

    const elMut = document.getElementById("s4-mut");
    const elDiv = document.getElementById("s4-div");
    const vMut = document.getElementById("s4-mut-val");
    const vDiv = document.getElementById("s4-div-val");

    const modeBtns = document.querySelectorAll("[data-s4-mode]");
    const btnStep = document.getElementById("s4-step");
    const btnRun = document.getElementById("s4-run");
    const btnReset = document.getElementById("s4-reset");

    const mGen = document.getElementById("s4-m-gen");
    const mBest = document.getElementById("s4-m-best");
    const mArch = document.getElementById("s4-m-arch");
    const mEsc = document.getElementById("s4-m-esc");
    const inspector = document.getElementById("s4-inspector");

    const CODE_EDITS = [
      "重构字符串 Diff 定位器，减少补丁冲突",
      "增加单元测试失败栈自动摘要工具",
      "引入子任务拆解与局部回滚检查点",
      "优化文件检索索引，缩短定位上下文",
      "新增边界用例生成器进行预提交自检",
      "改写错误重试记忆表，避免重复死循环",
      "升级多文件协同编辑与依赖分析器",
      "引入精简上下文压缩策略提升长程规划",
      "新增性能剖析钩子并自动定位瓶颈函数",
      "构建跨轮次自我修改经验账本 (SIM)"
    ];

    let mode = "dgm"; // greedy | dgm | ungated
    let rng = createRNG(9001);
    let nodes = [];
    let selectedId = 0;
    let genCount = 0;
    let treeNodeCoords = [];
    let mapNodeCoords = [];

    // Rugged 2D fitness landscape with deceptive local peak & hidden global peak
    function fitness(x, y) {
      const localPeak = 0.62 * Math.exp(-((x - 0.27) ** 2 + (y - 0.66) ** 2) / 0.024);
      const bridge = 0.56 * Math.exp(-((x - 0.50) ** 2 + (y - 0.52) ** 2) / 0.048);
      const globalPeak = 0.98 * Math.exp(-((x - 0.78) ** 2 + (y - 0.28) ** 2) / 0.038);
      const ridge = 0.52 * Math.exp(-((x - 0.65) ** 2 + (y - 0.38) ** 2) / 0.035);
      const base = 0.14;
      return Math.min(0.99, base + Math.max(localPeak, bridge, globalPeak, ridge) * 0.86);
    }

    function resetArchive() {
      rng = createRNG(mode === "dgm" ? 4219 : mode === "greedy" ? 4219 : 7331);
      genCount = 0;
      const startX = 0.18;
      const startY = 0.74;
      nodes = [
        {
          id: 0,
          parentId: null,
          gen: 0,
          x: startX,
          y: startY,
          score: fitness(startX, startY),
          children: 0,
          eff: 1.0,
          noteKind: "root",
          editIdx: 0,
          accepted: true
        }
      ];
      selectedId = 0;
      render();
    }

    function pickParent() {
      const divWeight = parseFloat(elDiv.value);
      const valid = nodes.filter((n) => n.accepted);

      if (mode === "greedy") {
        let best = valid[0];
        for (const n of valid) {
          if (n.score > best.score) best = n;
        }
        return best;
      }

      if (mode === "ungated") {
        return nodes[nodes.length - 1];
      }

      // DGM open-ended selection: fitness + child-count open-endedness + k-NN behavioral novelty
      const weights = valid.map((n) => {
        const dists = valid
          .filter((o) => o.id !== n.id)
          .map((o) => Math.hypot(o.x - n.x, o.y - n.y))
          .sort((a, b) => a - b);
        const k = Math.min(3, dists.length);
        const avgDist = k > 0 ? dists.slice(0, k).reduce((a, b) => a + b, 0) / k : 0.25;
        const scoreTerm = Math.exp(n.score * (4.0 - divWeight * 1.6));
        const noveltyTerm = Math.pow(0.04 + avgDist, 0.6 + divWeight * 2.2);
        const childPenalty = 1 / Math.pow(1 + n.children, 0.7 + divWeight * 1.1);
        return scoreTerm * noveltyTerm * childPenalty;
      });
      const sum = weights.reduce((a, b) => a + b, 0);
      let r = rng() * sum;
      for (let i = 0; i < valid.length; i++) {
        r -= weights[i];
        if (r <= 0) return valid[i];
      }
      return valid[valid.length - 1];
    }

    function stepOnce() {
      genCount++;
      const parent = pickParent();
      const mutScale = parseFloat(elMut.value);

      // In DGM, higher capability gently boosts self-modification reach & quality
      const effBonus = mode === "dgm" ? Math.min(1.65, 1 + Math.max(0, parent.score - 0.45) * 1.1) : 1.0;

      // Propose candidate modification
      const angle = rng() * Math.PI * 2;
      const stepR = (0.065 + rng() * mutScale) * (mode === "dgm" ? 0.95 + 0.22 * effBonus : 1.0);
      const nx = Math.min(0.96, Math.max(0.04, parent.x + Math.cos(angle) * stepR));
      const ny = Math.min(0.96, Math.max(0.04, parent.y + Math.sin(angle) * stepR));
      const nScore = fitness(nx, ny);

      let accepted = false;
      if (mode === "greedy") {
        // Strict hill climbing: reject any stepping stone that drops fitness
        accepted = nScore > parent.score + 0.002;
      } else if (mode === "dgm") {
        // Empirical sandbox gating: accept functional variants (passes basic sanity tests) so stepping stones survive!
        accepted = nScore >= 0.32;
      } else {
        // Ungated single trunk: commits edits without strict sandbox check (risks regression / contamination)
        accepted = true;
      }

      if (accepted) {
        parent.children++;
        const id = nodes.length;
        const noteKind =
          nScore > parent.score + 0.02
            ? "edit"
            : nScore < parent.score - 0.04
              ? "stepping"
              : "tweak";

        const node = {
          id,
          parentId: parent.id,
          gen: genCount,
          x: nx,
          y: ny,
          score: nScore,
          children: 0,
          eff: effBonus,
          noteKind,
          editIdx: id % CODE_EDITS.length,
          accepted: true
        };
        nodes.push(node);
        selectedId = node.id;
      }
    }

    function formatNodeNote(n) {
      if (n.noteKind === "root") return tr("s4RootNote");
      if (n.noteKind === "stepping") return tr("s4StepNote");
      if (n.noteKind === "tweak") return tr("s4TweakNote");
      const edits = tr("s4CodeEdits");
      return Array.isArray(edits) ? edits[n.editIdx % edits.length] : CODE_EDITS[n.editIdx % CODE_EDITS.length];
    }

    function updateInspector() {
      const n = nodes.find((x) => x.id === selectedId) || nodes[nodes.length - 1];
      if (!n) return;
      const pText = n.parentId === null ? "Root" : "v" + n.parentId;
      inspector.innerHTML = tr("s4Inspector", n, pText, formatNodeNote(n));
    }

    function render() {
      vMut.textContent = parseFloat(elMut.value).toFixed(2);
      vDiv.textContent = parseFloat(elDiv.value).toFixed(2);

      const bestNode = nodes.reduce((a, b) => (b.score > a.score ? b : a), nodes[0]);
      mGen.textContent = String(genCount);
      mBest.textContent = (bestNode.score * 100).toFixed(1) + "%";
      mArch.textContent = String(nodes.length);
      const escaped = bestNode.x > 0.62 && bestNode.score > 0.72;
      mEsc.textContent = escaped ? tr("s4Escaped") : tr("s4Trapped");
      mEsc.style.color = escaped ? "var(--teal)" : "var(--amber)";

      updateInspector();
      const C = getThemeColors();

      // Canvas 1: 2D Fitness Landscape + Archive Trajectories
      {
        const { ctx, w, h } = setupCanvas(cMap);
        ctx.clearRect(0, 0, w, h);
        const pad = 12;
        const pw = w - pad * 2;
        const ph = h - pad * 2;

        // Draw crisp fitness heatmap grid
        const cols = 48;
        const rows = 36;
        const cw = pw / cols;
        const ch = ph / rows;
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const fx = (c + 0.5) / cols;
            const fy = 1 - (r + 0.5) / rows;
            const val = fitness(fx, fy);
            if (isDark) {
              const l = Math.round(14 + val * 30);
              const hue = Math.round(220 - val * 62);
              ctx.fillStyle = `hsl(${hue}, 48%, ${l}%)`;
            } else {
              const l = Math.round(97 - val * 32);
              const hue = Math.round(212 - val * 44);
              ctx.fillStyle = `hsl(${hue}, 58%, ${l}%)`;
            }
            ctx.fillRect(pad + c * cw, pad + r * ch, cw + 0.6, ch + 0.6);
          }
        }

        const toX = (x) => pad + x * pw;
        const toY = (y) => pad + (1 - y) * ph;

        // Peak annotations with crisp contrast halo
        ctx.font = "700 15px 'Lato', 'Noto Sans SC', 'PingFang SC', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = isDark ? "rgba(18,24,36,0.82)" : "rgba(255,255,255,0.88)";
        ctx.fillStyle = isDark ? "#edf2f7" : "#161922";
        const drawPeakLabel = (txt, lx, ly) => {
          ctx.strokeText(txt, lx, ly);
          ctx.fillText(txt, lx, ly);
        };
        drawPeakLabel(tr("s4LocalPeak"), toX(0.27), toY(0.66) - 11);
        drawPeakLabel(tr("s4GlobalPeak"), toX(0.80), toY(0.28) - 11);

        // Draw edges
        ctx.lineWidth = 1.6;
        nodes.forEach((n) => {
          if (n.parentId === null) return;
          const p = nodes[n.parentId];
          ctx.strokeStyle = isDark ? "rgba(255,255,255,0.38)" : "rgba(22,25,34,0.34)";
          ctx.beginPath();
          ctx.moveTo(toX(p.x), toY(p.y));
          ctx.lineTo(toX(n.x), toY(n.y));
          ctx.stroke();
        });

        // Draw nodes
        mapNodeCoords = [];
        nodes.forEach((n) => {
          const x = toX(n.x);
          const y = toY(n.y);
          mapNodeCoords.push({ id: n.id, x, y });

          const isBest = n.id === bestNode.id;
          const isSel = n.id === selectedId;
          const rad = isBest ? 6.2 : isSel ? 5.6 : 4.2;

          ctx.fillStyle = n.id === 0 ? C.amber : isBest ? C.teal : C.primary;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = isSel ? C.crimson : "#ffffff";
          ctx.lineWidth = isSel ? 2.4 : 1.4;
          ctx.stroke();
        });
      }

      // Canvas 2: Archive Lineage Tree
      {
        const { ctx, w, h } = setupCanvas(cTree);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 30, r: 30, t: 34, b: 26 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        // Compute tree depth & horizontal ordering via DFS
        const childrenMap = new Map();
        nodes.forEach((n) => childrenMap.set(n.id, []));
        nodes.forEach((n) => {
          if (n.parentId !== null && childrenMap.has(n.parentId)) {
            childrenMap.get(n.parentId).push(n.id);
          }
        });

        const depthMap = new Map();
        const orderX = new Map();
        let leafIdx = 0;
        let maxDepth = 1;

        function dfs(id, depth) {
          depthMap.set(id, depth);
          maxDepth = Math.max(maxDepth, depth);
          const ch = childrenMap.get(id) || [];
          if (ch.length === 0) {
            orderX.set(id, leafIdx++);
          } else {
            ch.forEach((cid) => dfs(cid, depth + 1));
            const first = orderX.get(ch[0]);
            const last = orderX.get(ch[ch.length - 1]);
            orderX.set(id, (first + last) / 2);
          }
        }
        dfs(0, 0);

        const maxLeaf = Math.max(1, leafIdx - 1);
        const pos = new Map();
        nodes.forEach((n) => {
          const d = depthMap.get(n.id) || 0;
          const ox = orderX.get(n.id) || 0;
          const x = pad.l + (maxLeaf === 0 ? pw / 2 : (ox / maxLeaf) * pw);
          const y = pad.t + (maxDepth === 0 ? ph / 2 : (d / maxDepth) * ph);
          pos.set(n.id, { x, y });
        });

        // Edges
        nodes.forEach((n) => {
          if (n.parentId === null) return;
          const p = pos.get(n.parentId);
          const cur = pos.get(n.id);
          ctx.strokeStyle = C.border;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.bezierCurveTo(p.x, (p.y + cur.y) / 2, cur.x, (p.y + cur.y) / 2, cur.x, cur.y);
          ctx.stroke();
        });

        // Nodes
        treeNodeCoords = [];
        nodes.forEach((n) => {
          const { x, y } = pos.get(n.id);
          treeNodeCoords.push({ id: n.id, x, y });
          const isBest = n.id === bestNode.id;
          const isSel = n.id === selectedId;
          const r = isBest ? 7.5 : isSel ? 6.5 : 5;

          // Color by score
          ctx.fillStyle = n.score > 0.72 ? C.teal : n.score > 0.55 ? C.primary : C.amber;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();

          if (isSel || isBest) {
            ctx.strokeStyle = isSel ? C.crimson : C.ink;
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          if (nodes.length <= 18 || isBest || isSel || n.id === 0) {
            ctx.fillStyle = C.text;
            ctx.font = "700 13.5px SFMono-Regular, Menlo, monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillText("v" + n.id, x, y - r - 4);
          }
        });
      }
    }

    function attachClickPicker(canvas, getList) {
      canvas.addEventListener("click", (ev) => {
        const rect = canvas.getBoundingClientRect();
        const mx = ev.clientX - rect.left;
        const my = ev.clientY - rect.top;
        let closest = null;
        let minDist = 18;
        getList().forEach((item) => {
          const d = Math.hypot(item.x - mx, item.y - my);
          if (d < minDist) {
            minDist = d;
            closest = item.id;
          }
        });
        if (closest !== null) {
          selectedId = closest;
          render();
        }
      });
    }

    attachClickPicker(cMap, () => mapNodeCoords);
    attachClickPicker(cTree, () => treeNodeCoords);

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-s4-mode");
        modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        resetArchive();
        for (let i = 0; i < 20; i++) stepOnce();
        render();
      });
    });

    btnStep.addEventListener("click", () => {
      stepOnce();
      render();
    });

    btnRun.addEventListener("click", () => {
      for (let i = 0; i < 25; i++) stepOnce();
      render();
    });

    btnReset.addEventListener("click", () => {
      resetArchive();
    });

    [elMut, elDiv].forEach((el) => el.addEventListener("input", render));

    redrawCallbacks.push(render);
    resetArchive();
    // Pre-run 18 steps on load so user immediately sees an illuminating open-ended tree
    for (let i = 0; i < 18; i++) stepOnce();
    render();
  };

  /* =========================================================================
   * SIM 5: Model Collapse Distribution Simulator
   * ========================================================================= */
  ns.initCollapseSim = function () {
    const cDist = document.getElementById("sim5-dist");
    const cMetrics = document.getElementById("sim5-metrics");
    if (!cDist || !cMetrics) return;

    const elSyn = document.getElementById("s5-syn");
    const elTemp = document.getElementById("s5-temp");
    const elN = document.getElementById("s5-n");
    const elFilter = document.getElementById("s5-filter");

    const vSyn = document.getElementById("s5-syn-val");
    const vTemp = document.getElementById("s5-temp-val");
    const vN = document.getElementById("s5-n-val");

    const mGen = document.getElementById("s5-m-gen");
    const mTail = document.getElementById("s5-m-tail");
    const mVar = document.getElementById("s5-m-var");
    const mKL = document.getElementById("s5-m-kl");
    const elRegime = document.getElementById("s5-regime");

    const btnStep = document.getElementById("s5-step");
    const btnRun = document.getElementById("s5-run");
    const btnReset = document.getElementById("s5-reset");
    const presetBtns = document.querySelectorAll("[data-s5-preset]");

    const GRID_N = 140;
    const X_MIN = -5;
    const X_MAX = 5;
    const DX = (X_MAX - X_MIN) / (GRID_N - 1);
    const XS = Array.from({ length: GRID_N }, (_, i) => X_MIN + i * DX);

    // Ground truth 3-mode mixture (Mainstream + Secondary + Rare Long Tail)
    function truePdf(x) {
      const g = (mu, sd) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
      return 0.66 * g(-0.25, 0.85) + 0.22 * g(2.15, 0.62) + 0.12 * g(-2.85, 0.52);
    }

    const P_TRUE = XS.map(truePdf);
    const normSum = P_TRUE.reduce((a, b) => a + b, 0) * DX;
    for (let i = 0; i < GRID_N; i++) P_TRUE[i] /= normSum;

    function computeStats(pdf) {
      let mean = 0;
      for (let i = 0; i < GRID_N; i++) mean += XS[i] * pdf[i] * DX;
      let variance = 0;
      let tailMass = 0;
      let kl = 0;
      for (let i = 0; i < GRID_N; i++) {
        const p = Math.max(1e-7, P_TRUE[i]);
        const q = Math.max(1e-7, pdf[i]);
        variance += (XS[i] - mean) ** 2 * pdf[i] * DX;
        if (XS[i] <= -1.9 || XS[i] >= 1.45) tailMass += pdf[i] * DX;
        kl += p * Math.log(p / q) * DX;
      }
      return { mean, variance, tailMass, kl };
    }

    const TRUE_STATS = computeStats(P_TRUE);

    function sampleFromPdf(pdf, rng, temp) {
      // Temperature sharpening mimics low-temp / nucleus sampling truncation
      const invT = 1 / Math.max(0.35, temp);
      const weights = new Float64Array(GRID_N);
      let sum = 0;
      for (let i = 0; i < GRID_N; i++) {
        const w = Math.pow(Math.max(1e-9, pdf[i]), invT);
        weights[i] = w;
        sum += w;
      }
      let r = rng() * sum;
      for (let i = 0; i < GRID_N; i++) {
        r -= weights[i];
        if (r <= 0) {
          return XS[i] + (rng() - 0.5) * DX;
        }
      }
      return XS[GRID_N - 1];
    }

    function fitKDE(samples) {
      const bw = 0.28;
      const out = new Array(GRID_N).fill(1e-6);
      const inv2b2 = 1 / (2 * bw * bw);
      for (let s = 0; s < samples.length; s++) {
        const x0 = samples[s];
        for (let i = 0; i < GRID_N; i++) {
          const d = XS[i] - x0;
          if (Math.abs(d) < 1.5) {
            out[i] += Math.exp(-d * d * inv2b2);
          }
        }
      }
      const area = out.reduce((a, b) => a + b, 0) * DX;
      for (let i = 0; i < GRID_N; i++) out[i] /= area;
      return out;
    }

    let rng = createRNG(13579);
    let historyPdfs = [];
    let historyMetrics = [];

    function resetCollapse() {
      rng = createRNG(13579);
      historyPdfs = [P_TRUE.slice()];
      historyMetrics = [
        {
          gen: 0,
          tailPct: 100,
          varPct: 100,
          kl: 0
        }
      ];
      render();
    }

    function stepGeneration() {
      const synRatio = parseFloat(elSyn.value);
      const temp = parseFloat(elTemp.value);
      const N = parseInt(elN.value, 10);
      const useFilter = elFilter.checked;
      const curPdf = historyPdfs[historyPdfs.length - 1];

      const samples = [];
      let guard = 0;
      while (samples.length < N && guard < N * 8) {
        guard++;
        const isSyn = rng() < synRatio;
        let x;
        if (isSyn) {
          x = sampleFromPdf(curPdf, rng, temp);
          // Slight approximation drift on synthetic generations
          x += randNormal(rng) * 0.06;
        } else {
          x = sampleFromPdf(P_TRUE, rng, 1.0);
        }

        if (useFilter && isSyn) {
          // External verifier checks true validity (passes rare valid modes, rejects off-support drift)
          // and applies importance correction against over-represented mainstream collapse
          const pTrueVal = truePdf(x);
          const idxNear = Math.min(GRID_N - 1, Math.max(0, Math.round((x - X_MIN) / DX)));
          const pCurVal = Math.max(0.015, curPdf[idxNear]);
          const supportOk = pTrueVal >= 0.025;
          const acceptProb = supportOk ? Math.min(1, 0.72 * (pTrueVal / pCurVal)) : 0.04;
          if (rng() > acceptProb) continue;
        }
        samples.push(Math.min(X_MAX, Math.max(X_MIN, x)));
      }

      const nextPdf = fitKDE(samples);
      const st = computeStats(nextPdf);
      historyPdfs.push(nextPdf);
      historyMetrics.push({
        gen: historyPdfs.length - 1,
        tailPct: Math.min(130, (st.tailMass / TRUE_STATS.tailMass) * 100),
        varPct: Math.min(130, (st.variance / TRUE_STATS.variance) * 100),
        kl: st.kl
      });
    }

    function render() {
      const synRatio = parseFloat(elSyn.value);
      const temp = parseFloat(elTemp.value);
      const N = parseInt(elN.value, 10);
      vSyn.textContent = Math.round(synRatio * 100) + "%";
      vTemp.textContent = temp.toFixed(2);
      vN.textContent = String(N);

      const latest = historyMetrics[historyMetrics.length - 1];
      mGen.textContent = "Gen " + latest.gen;
      mTail.textContent = latest.tailPct.toFixed(0) + "%";
      mVar.textContent = latest.varPct.toFixed(0) + "%";
      mKL.textContent = latest.kl.toFixed(2);

      if (latest.gen === 0) {
        elRegime.textContent = tr("s5RegBase");
        elRegime.className = "regime-pill primary";
      } else if (latest.tailPct < 25 || latest.kl > 0.9) {
        elRegime.textContent = tr("s5RegLate");
        elRegime.className = "regime-pill crimson";
      } else if (latest.tailPct < 65 || latest.kl > 0.3) {
        elRegime.textContent = tr("s5RegEarly");
        elRegime.className = "regime-pill amber";
      } else {
        elRegime.textContent = tr("s5RegGood");
        elRegime.className = "regime-pill teal";
      }

      const C = getThemeColors();

      // Canvas 1: Probability Density Evolution
      {
        const { ctx, w, h } = setupCanvas(cDist);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 72, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        let maxY = 0.55;
        historyPdfs.forEach((pdf) => {
          for (let i = 0; i < GRID_N; i++) maxY = Math.max(maxY, pdf[i]);
        });
        maxY = Math.min(1.4, maxY * 1.12);

        const xTicks = [-4, -2, 0, 2, 4].map((v) => ({ frac: (v - X_MIN) / (X_MAX - X_MIN), label: String(v) }));
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: (f * maxY).toFixed(2)
        }));
        drawAxes(ctx, pad, w, h, xTicks, yTicks, tr("s5XAxis1"), tr("s5YAxis1"), C);

        const toX = (x) => pad.l + ((x - X_MIN) / (X_MAX - X_MIN)) * plotW;
        const toY = (v) => pad.t + plotH * (1 - Math.min(maxY, v) / maxY);

        // Highlight long-tail zones
        ctx.fillStyle = "rgba(124, 58, 237, 0.06)";
        ctx.fillRect(toX(X_MIN), pad.t, toX(-1.9) - toX(X_MIN), plotH);
        ctx.fillRect(toX(1.45), pad.t, toX(X_MAX) - toX(1.45), plotH);

        // Ghost trails of older generations
        const total = historyPdfs.length;
        for (let g = 1; g < total - 1; g++) {
          const pdf = historyPdfs[g];
          ctx.strokeStyle = C.primary;
          ctx.globalAlpha = 0.1 + (0.22 * g) / total;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let i = 0; i < GRID_N; i++) {
            const x = toX(XS[i]);
            const y = toY(pdf[i]);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Ground Truth dashed curve
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = C.ink;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < GRID_N; i++) {
          const x = toX(XS[i]);
          const y = toY(P_TRUE[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Current generation curve + fill
        const cur = historyPdfs[total - 1];
        const curveColor = latest.tailPct < 25 ? C.crimson : latest.tailPct < 65 ? C.amber : C.teal;
        ctx.beginPath();
        ctx.moveTo(toX(XS[0]), toY(0));
        for (let i = 0; i < GRID_N; i++) ctx.lineTo(toX(XS[i]), toY(cur[i]));
        ctx.lineTo(toX(XS[GRID_N - 1]), toY(0));
        ctx.closePath();
        ctx.fillStyle =
          latest.tailPct < 25
            ? "rgba(220, 38, 38, 0.16)"
            : latest.tailPct < 65
              ? "rgba(217, 119, 6, 0.16)"
              : "rgba(13, 148, 136, 0.16)";
        ctx.fill();

        ctx.strokeStyle = curveColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < GRID_N; i++) {
          const x = toX(XS[i]);
          const y = toY(cur[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Canvas 2: Tail Retention & Variance Retention over Generations
      {
        const { ctx, w, h } = setupCanvas(cMetrics);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = C.bg;
        ctx.fillRect(0, 0, w, h);

        const pad = { l: 70, r: 18, t: 20, b: 48 };
        const plotW = w - pad.l - pad.r;
        const plotH = h - pad.t - pad.b;

        const maxG = Math.max(15, historyMetrics.length - 1);
        const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: String(Math.round(f * maxG))
        }));
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          frac: f,
          label: Math.round(f * 120) + "%"
        }));
        drawAxes(ctx, pad, w, h, xTicks, yTicks, tr("s5XAxis2"), tr("s5YAxis2"), C);

        const toX = (g) => pad.l + (g / maxG) * plotW;
        const toY = (pct) => pad.t + plotH * (1 - Math.min(120, Math.max(0, pct)) / 120);

        // 100% ideal reference
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = C.axis;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(pad.l, toY(100));
        ctx.lineTo(pad.l + plotW, toY(100));
        ctx.stroke();
        ctx.restore();

        // Tail Mass curve
        ctx.strokeStyle = C.crimson;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        historyMetrics.forEach((m, i) => {
          const x = toX(m.gen);
          const y = toY(m.tailPct);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Variance curve
        ctx.strokeStyle = C.primary;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        historyMetrics.forEach((m, i) => {
          const x = toX(m.gen);
          const y = toY(m.varPct);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
    }

    const presets = {
      collapse: { syn: 1.0, temp: 0.65, n: 180, filter: false },
      anchor: { syn: 0.75, temp: 0.85, n: 260, filter: false },
      verified: { syn: 0.95, temp: 1.0, n: 280, filter: true }
    };

    btnStep.addEventListener("click", () => {
      stepGeneration();
      render();
    });

    btnRun.addEventListener("click", () => {
      for (let i = 0; i < 12; i++) stepGeneration();
      render();
    });

    btnReset.addEventListener("click", resetCollapse);

    [elSyn, elTemp, elN, elFilter].forEach((el) => {
      el.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        render();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-s5-preset")];
        if (!p) return;
        elSyn.value = p.syn;
        elTemp.value = p.temp;
        elN.value = p.n;
        elFilter.checked = p.filter;
        presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
        resetCollapse();
        for (let i = 0; i < 12; i++) stepGeneration();
        render();
      });
    });

    redrawCallbacks.push(render);
    resetCollapse();
    // Pre-run 10 steps on default pure-synthetic preset so user immediately sees collapse!
    for (let i = 0; i < 10; i++) stepGeneration();
    render();
  };
})(window.RSITutorial);
