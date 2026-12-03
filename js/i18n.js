window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  ns.lang = "en";

  const DICT = {
    zh: {
      pageTitle: "Recursive Self-Improvement (RSI) 研究版图",
      mobileMenu: "☰ 目录",
      themeToDark: "深色模式",
      themeToLight: "浅色模式",
      feedbackTip: "提交问题、勘误或改进建议 (GitHub Issue)",

      // Sidebar Nav
      nav0: "核心定义与三维度",
      nav1: "改进对象 (What)",
      nav2: "解决方案 (How)",
      nav3: "递归程度 (Level)",
      nav4: "科学问题与文献库",

      // Hero & Section 00
      heroTitle: "Recursive Self-Improvement (RSI) 研究版图",
      heroLead:
        "Recursive Self-Improvement（递归自我改进）的核心研究问题是：如何让 AI 系统利用自身能力改进自身，并让改进后的系统具备更强的后续自我改进能力。",
      s0TriHeading: "三层概念辨析",
      s0c1Title: "Self-Refinement",
      s0c1Body: "改进当前任务的输出。优化仅停留在单次推理上下文内，不产生跨任务的持久能力提升。",
      s0c2Title: "Self-Improvement",
      s0c2Body: "改进系统解决未来任务的能力。系统本身在变强，但负责产生改进的算法或机制保持固定。",
      s0c3Title: "Recursive Self-Improvement",
      s0c3Body: "改进系统解决任务的能力，同时进一步改进系统自身的改进能力，形成跨代递归放大。",
      s0Svg1Cap: "M 固定 · 仅改本次输出",
      s0Svg2Cap: "Aₜ 升级 · U 保持固定",
      s0Svg3Cap: "Aₜ 与 Uₜ 同步递归进化",
      s0Caveat:
        "<strong>研究现状说明：</strong>目前许多被归入 RSI 的工作实际上仍属于迭代式 Self-Improvement，尚未充分证明「改进能力本身」也在持续提升。",
      s0AxesHeading: "三个正交分类维度",
      s0AxesNote: "相比单纯按论文或算法名称归类，从以下三个正交维度切入更适合建立长期研究框架。",
      thAxis: "分类维度",
      thCoreQ: "核心问题",
      thScope: "本页对应章节",
      ax1Name: "Improvement Target",
      ax1Q: "系统在改进什么？",
      ax1Scope: "第 1 节：7 大研究对象 + 跨组件 Co-Evolution",
      ax2Name: "Improvement Mechanism",
      ax2Q: "系统通过什么方法改进自己？",
      ax2Scope: "第 2 节：7 类技术路线 + 优化理论统一视角",
      ax3Name: "Recursiveness",
      ax3Q: "系统的自我改进能力是否也在进化？",
      ax3Scope: "第 3 节：L0 至 L4 五级递归标尺",

      // Section 01: What to Improve
      s1Tag: "SECTION 01 · IMPROVEMENT TARGET",
      s1Title: "按研究对象分类：What to Improve?",
      s1Intro:
        "这是理解 RSI 版图最核心的维度。整个领域可以划分为七个主要研究对象：1.1 至 1.6 聚焦系统内部的具体组件，1.7 跃升至改进算子本身（与递归维度 L3 呼应），而 Co-Evolution 贯穿跨组件的联合演化。",
      s1ModeInteractive: "交互架构视图",
      s1ModeAll: "展开全部 7 项",
      s1SvgHint: "点击架构图中的任意模块，查看对应方向的形式化定义、细分路线与代表工作。",
      svgCoEvo: "跨组件联合演化 (Co-Evolution)",
      svgHarness: "1.5 Agent 架构与脚手架 Aₜ = (M, Pₜ, Kₜ, Tₜ, Wₜ, Cₜ)",
      svgModel: "1.1 模型权重 θₜ",
      svgModelSub: "Model-level",
      svgPrompt: "1.2 提示词 Pₜ",
      svgPromptSub: "Prompt-level",
      svgMemory: "1.3 记忆与技能 Kₜ",
      svgMemorySub: "Memory & Skill",
      svgTool: "1.4 工具空间 Tₜ",
      svgToolSub: "Tool-level",
      svgEval: "1.6 评估器 Eₜ",
      svgEvalSub: "Evaluator-level",
      svgMeta: "1.7 元改进算子 Uₜ",
      svgMetaSub: "Meta-level RSI",
      svgFeedback: "反馈信号 Fₜ",
      svgUpdate: "更新系统",
      svgSelfEdit: "改写 Uₜ 本身",
      lblSubTracks: "细分方向与代表工作",
      lblCoreProblem: "核心科学问题与挑战：",
      lblKeyNote: "关键观察：",
      thSubdir: "方向 / 工作",
      thContent: "核心内容与方法",
      thWorks: "代表性工作",

      // Section 02: How to Improve
      s2Tag: "SECTION 02 · IMPROVEMENT MECHANISM",
      s2Title: "按解决方案分类：How to Improve?",
      s2Intro:
        "从底层实现机制出发，现有 RSI 解决方案可分为七类技术路线。需要注意，这七类路线并非互斥分类，前沿系统往往同时组合多种机制。",
      s2ComboLabel: "点选代表系统，同步高亮闭环环节与技术路线：",
      s2ComboClear: "显示全部",
      s2OptPrefix: "优化视角：",
      optArcCurr: "自演化课程 Dₜ",
      optArcEval: "评估器共演化 Eₜ",
      optArcMeta: "改写算子 Uₜ",
      optN1Title: "候选系统 aₜ",
      optN1Sub: "提示 · 代码 · 权重",
      optN2Title: "任务轨迹 τ ~ D",
      optN2Sub: "环境执行与采样",
      optN3Title: "评估器 R(a, τ)",
      optN3Sub: "验证器 · 裁判 · 反馈",
      optN4Title: "更新算子 Uₜ",
      optN4Sub: "反思 · 进化 · 搜索 · RL",
      optReturnLbl: "产出升级后的系统 aₜ₊₁ = Uₜ(aₜ, R)",
      s2OptFormulaNote: "a：智能体配置，A：混合搜索空间，R(a, τ)：任务轨迹评测回报",
      s2OptTakeaway:
        "<strong>统一视角：</strong>在进化式与代码改写式 RSI 中，LLM 实质上承担了带有强语义先验的提议分布 (Proposal Distribution)，而 Evaluator 提供目标函数的含噪观测。这使得 Agent-level RSI 与黑盒优化、元学习及 AutoML 紧密相连。",

      // Section 03: How Recursive
      s3Tag: "SECTION 03 · RECURSIVENESS",
      s3Title: "按递归程度分类：How Recursive?",
      s3Intro:
        "判断一项工作究竟处于什么程度的自我改进，可以采用 L0 至 L4 五级标尺。下方同时列出 Agent-level 与 Model-level 的对应锚点，便于跨路线对照。",
      s3LblChanges: "跨代持久变化：",
      s3LblAgent: "Agent / 代码路线锚点：",
      s3LblModel: "Model / 权重路线锚点：",
      s3LblStatus: "当前研究现状：",
      s3AutoHeading: "关键辨析：Autonomy（自治度）≠ Recursiveness（递归度）",
      s3QuadIntro: "运行自治度与递归深度是两条独立坐标轴。点击图中任意系统，查看它落在该象限的原因。",
      quadAxisX: "运行自治度 (Autonomy) →",
      quadAxisY: "递归深度 (Recursiveness)",
      quadLowAuto: "人类审批 / 沙盒门控",
      quadHighAuto: "7×24 全自动无人值守",
      quadZoneBL: "单次交互修正",
      quadZoneBR: "高自治、低递归",
      quadZoneTL: "受控自治、高递归",
      quadZoneTR: "高自治递归前沿",
      quadLblWorks: "代表文献：",

      // Section 04: Open Problems & Paper Index
      s4Tag: "SECTION 04 · OPEN PROBLEMS & LITERATURE",
      s4Title: "核心科学问题与全景文献库",
      s4ProbHeading: "十大长期核心科学问题",
      s4ProbIntro: "相比不断堆叠新的脚手架框架，以下十个基础问题更具有长期研究价值。2026 年的趋势正从单组件优化迈向全脚手架演化、评估器共演化与跨组件联合改进。",
      thProbDir: "研究方向",
      thProbQ: "核心科学问题",
      thProbRel: "相关领域",

      s4LitHeading: "RSI 全景文献库 (1965–2026)",
      yearChartTitle: "按年份分布（点击柱条可叠加筛选）",
      yearChartReset: "全部年份",
      yearEraEarly: "≤2021",
      yearEra2026: "2026*",
      yearActivePrefix: "已选时期：",
      fAll: "全部文献",
      fKey: "★ 仅看里程碑与重大工作",
      fModel: "1.1 Model",
      fPrompt: "1.2 Prompt",
      fMemory: "1.3 Memory & Skill",
      fTool: "1.4 Tool",
      fArch: "1.5 Architecture",
      fEval: "1.6 Evaluator",
      fMeta: "1.7 Meta-level",
      fSurvey: "综述、边界与评测",
      tierMilestone: "★ 关键里程碑",
      tierImpact: "◆ 重大影响力",
      legendMilestone: "改变领域范式的转折点工作",
      legendImpact: "开创子方向或广泛引用的核心工作",
      litCount: (n) => `共 ${n} 篇文献`
    },

    en: {
      pageTitle: "Recursive Self-Improvement (RSI) Research Landscape",
      mobileMenu: "☰ Menu",
      themeToDark: "Dark mode",
      themeToLight: "Light mode",
      feedbackTip: "Report an issue, ask a question, or suggest edits (GitHub)",

      // Sidebar Nav
      nav0: "Overview & 3 Axes",
      nav1: "What to Improve",
      nav2: "How to Improve",
      nav3: "How Recursive",
      nav4: "Open Problems & Papers",

      // Hero & Section 00
      heroTitle: "Recursive Self-Improvement (RSI) Research Landscape",
      heroLead:
        "The core research question of Recursive Self-Improvement (RSI) is how an AI system can use its own capabilities to improve itself so that the upgraded system becomes even stronger at generating future improvements.",
      s0TriHeading: "Three Core Distinctions",
      s0c1Title: "Self-Refinement",
      s0c1Body: "Improves the output for the current task only. Gains stay within one inference context with no persistent upgrade.",
      s0c2Title: "Self-Improvement",
      s0c2Body: "Improves capability on future tasks, while the optimization procedure generating updates remains fixed.",
      s0c3Title: "Recursive Self-Improvement",
      s0c3Body: "Improves task capability while simultaneously upgrading the system's own capacity to improve itself across generations.",
      s0Svg1Cap: "M fixed · draft revised once",
      s0Svg2Cap: "Aₜ upgrades · U stays fixed",
      s0Svg3Cap: "Both Aₜ and Uₜ co-evolve",
      s0Caveat:
        "<strong>Current Reality:</strong> Most work labeled as RSI today is iterative Self-Improvement and has not yet established sustained, accelerating gains in the improvement capability itself.",
      s0AxesHeading: "Three Orthogonal Taxonomy Axes",
      s0AxesNote: "Organizing the field along three orthogonal questions provides a far more durable mental map than grouping by paper or algorithm names.",
      thAxis: "Axis",
      thCoreQ: "Core Question",
      thScope: "Section",
      ax1Name: "Improvement Target",
      ax1Q: "What component is the system improving?",
      ax1Scope: "Section 1: 7 Targets + Cross-Component Co-Evolution",
      ax2Name: "Improvement Mechanism",
      ax2Q: "By what mechanism does it update itself?",
      ax2Scope: "Section 2: 7 Solution Tracks + Optimization Theory View",
      ax3Name: "Recursiveness",
      ax3Q: "Is the improvement capability itself evolving?",
      ax3Scope: "Section 3: L0–L4 Recursiveness Ladder",

      // Section 01: What to Improve
      s1Tag: "SECTION 01 · IMPROVEMENT TARGET",
      s1Title: "By Research Target: What to Improve?",
      s1Intro:
        "This is the primary organizing axis of the RSI landscape. Subfields split into seven targets: 1.1 through 1.6 operate on concrete system components, 1.7 elevates the target to the update operator itself (aligning with L3), and Co-Evolution couples multiple components jointly.",
      s1ModeInteractive: "Interactive Map",
      s1ModeAll: "Expand All 7",
      s1SvgHint: "Click any component in the diagram to inspect its formulation, sub-tracks, and key papers.",
      svgCoEvo: "Cross-Component Co-Evolution",
      svgHarness: "1.5 Architecture & Harness Aₜ = (M, Pₜ, Kₜ, Tₜ, Wₜ, Cₜ)",
      svgModel: "1.1 Model Weights θₜ",
      svgModelSub: "Model-level",
      svgPrompt: "1.2 Prompts Pₜ",
      svgPromptSub: "Prompt-level",
      svgMemory: "1.3 Memory & Skills Kₜ",
      svgMemorySub: "Memory & Skill",
      svgTool: "1.4 Tool Space Tₜ",
      svgToolSub: "Tool-level",
      svgEval: "1.6 Evaluator Eₜ",
      svgEvalSub: "Evaluator-level",
      svgMeta: "1.7 Meta-Operator Uₜ",
      svgMetaSub: "Meta-level RSI",
      svgFeedback: "Feedback Fₜ",
      svgUpdate: "Update System",
      svgSelfEdit: "Rewrite Uₜ",
      lblSubTracks: "Sub-Directions & Representative Works",
      lblCoreProblem: "Core Scientific Question & Challenges: ",
      lblKeyNote: "Key Takeaway: ",
      thSubdir: "Sub-Track / Work",
      thContent: "Core Idea & Method",
      thWorks: "Representative Papers",

      // Section 02: How to Improve
      s2Tag: "SECTION 02 · IMPROVEMENT MECHANISM",
      s2Title: "By Solution Mechanism: How to Improve?",
      s2Intro:
        "Existing RSI solutions rely on seven underlying optimization mechanisms. These routes are composable building blocks rather than mutually exclusive buckets.",
      s2ComboLabel: "Click a landmark system to highlight its loop stages & mechanisms:",
      s2ComboClear: "Show All",
      s2OptPrefix: "Optimization view: ",
      optArcCurr: "Self-Curriculum Dₜ",
      optArcEval: "Co-evolve Eₜ",
      optArcMeta: "Rewrite Uₜ",
      optN1Title: "Candidate aₜ",
      optN1Sub: "Prompt · Code · Weights",
      optN2Title: "Rollout τ ~ D",
      optN2Sub: "Tasks & Trajectories",
      optN3Title: "Evaluator R(a, τ)",
      optN3Sub: "Verifier · Critic · Judge",
      optN4Title: "Updater Uₜ",
      optN4Sub: "Proposal · Search · RL",
      optReturnLbl: "Emit upgraded candidate aₜ₊₁ = Uₜ(aₜ, R)",
      s2OptFormulaNote: "a: agent configuration, A: hybrid search space, R(a, τ): expected task evaluation return",
      s2OptTakeaway:
        "<strong>Unifying View:</strong> In evolutionary and program-rewriting RSI, the LLM serves as a proposal distribution endowed with a rich semantic prior, while the evaluator provides noisy observations of the objective function. This links agent-level RSI tightly to black-box optimization, meta-learning, and AutoML.",

      // Section 03: How Recursive
      s3Tag: "SECTION 03 · RECURSIVENESS",
      s3Title: "By Recursion Depth: How Recursive?",
      s3Intro:
        "Use this five-level ladder (L0 through L4) to diagnose how deeply a system recursively improves itself, with both agent-level and model-level anchors shown at each tier.",
      s3LblChanges: "What Persists Across Rounds: ",
      s3LblAgent: "Agent / Code Anchors: ",
      s3LblModel: "Model / Weight Anchors: ",
      s3LblStatus: "Empirical Status: ",
      s3AutoHeading: "Key Distinction: Autonomy ≠ Recursiveness",
      s3QuadIntro: "Operational autonomy and recursion depth are independent axes. Click any point on the map to inspect why it occupies that quadrant.",
      quadAxisX: "Operational Autonomy →",
      quadAxisY: "Recursion Depth",
      quadLowAuto: "Human-gated / Sandboxed",
      quadHighAuto: "Fully Autonomous 24/7",
      quadZoneBL: "Interactive Refinement",
      quadZoneBR: "High Autonomy, Low Recursion",
      quadZoneTL: "Gated Autonomy, High Recursion",
      quadZoneTR: "Autonomous Recursive Frontier",
      quadLblWorks: "Key Papers: ",

      // Section 04: Open Problems & Paper Index
      s4Tag: "SECTION 04 · OPEN PROBLEMS & LITERATURE",
      s4Title: "Core Scientific Problems & Literature Index",
      s4ProbHeading: "Ten Long-Horizon Scientific Problems",
      s4ProbIntro: "Beyond proposing yet another wrapper framework, these ten foundational questions define the durable research agenda. In 2026, momentum is expanding from single-component tuning toward whole-harness evolution, evaluator co-evolution, and joint co-optimization.",
      thProbDir: "Research Direction",
      thProbQ: "Core Scientific Question",
      thProbRel: "Related Fields",

      s4LitHeading: "Curated RSI Literature Index (1965–2026)",
      yearChartTitle: "Publications by Era (click any bar to filter)",
      yearChartReset: "All Years",
      yearEraEarly: "≤2021",
      yearEra2026: "2026*",
      yearActivePrefix: "Era filter: ",
      fAll: "All Works",
      fKey: "★ Milestones & High-Impact",
      fModel: "1.1 Model",
      fPrompt: "1.2 Prompt",
      fMemory: "1.3 Memory & Skill",
      fTool: "1.4 Tool",
      fArch: "1.5 Architecture",
      fEval: "1.6 Evaluator",
      fMeta: "1.7 Meta-level",
      fSurvey: "Surveys, Limits & Benchmarks",
      tierMilestone: "★ Milestone",
      tierImpact: "◆ High Impact",
      legendMilestone: "Paradigm-defining turning point",
      legendImpact: "Seminal sub-track or widely cited work",
      litCount: (n) => `${n} works`
    }
  };

  ns.t = function (key, ...args) {
    const pack = DICT[ns.lang] || DICT.en;
    const val = pack[key] !== undefined ? pack[key] : DICT.en[key];
    if (typeof val === "function") return val(...args);
    return val !== undefined ? val : key;
  };

  ns.pick = function (obj) {
    if (obj && typeof obj === "object" && ("zh" in obj || "en" in obj)) {
      return obj[ns.lang] !== undefined ? obj[ns.lang] : obj.en;
    }
    return obj;
  };
})(window.RSITutorial);
