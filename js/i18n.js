window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  ns.lang = "zh";

  const DICT = {
    zh: {
      pageTitle: "Recursive Self-Improvement (RSI) 研究版图",
      mobileMenu: "☰ 目录",
      themeToDark: "深色模式",
      themeToLight: "浅色模式",
      feedbackTip: "提交问题、勘误或改进建议 (GitHub Issue)",

      // Sidebar Nav
      nav0: "核心定义与三维度",
      nav1: "1. 改进对象 (What)",
      nav2: "2. 解决方案 (How)",
      nav3: "3. 递归程度 (Level)",
      nav4: "4. 科学问题与文献库",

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
      s1SvgHint: "点击架构图中的任意模块或下方标签，查看对应方向的形式化定义、细分路线与代表工作。",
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
      s2ComboLabel: "点选代表系统，高亮它组合的技术路线：",
      s2ComboClear: "显示全部",
      s2OptHeading: "从优化理论视角统一理解",
      s2OptIntro:
        "对于 Agent-level RSI，大部分方法可统一表示为混合离散搜索空间（包含文本、代码与图结构）上的目标优化问题：",
      s2OptFormulaNote: "a：智能体配置，A：混合搜索空间，R(a, τ)：任务轨迹评测回报",
      thMethod: "RSI 方法类别",
      thOptIdea: "对应的优化理论思想",
      s2OptTakeaway:
        "<strong>统一视角：</strong>在进化式与代码改写式 RSI 中，LLM 实质上承担了带有强语义先验的提议分布 (Proposal Distribution)，而 Evaluator 提供目标函数的含噪观测。这使得 Agent-level RSI 与黑盒优化、元学习及 AutoML 紧密相连。",

      // Section 03: How Recursive
      s3Tag: "SECTION 03 · RECURSIVENESS",
      s3Title: "按递归程度分类：How Recursive?",
      s3Intro:
        "判断一项工作究竟处于什么程度的自我改进，可以采用 L0 至 L4 五级标尺。下方同时列出 Agent-level 与 Model-level 的对应锚点，便于跨路线对照。",
      s3ScaleNote: "注：条形长度仅表示概念性的递归层级跨度，不代表实际性能或工程成熟度测量。",
      s3LblChanges: "跨代持久变化：",
      s3LblAgent: "Agent / 代码路线锚点：",
      s3LblModel: "Model / 权重路线锚点：",
      s3LblStatus: "当前研究现状：",
      s3AutoHeading: "关键辨析：Autonomy（自治度）≠ Recursiveness（递归度）",
      s3Auto1Title: "高自治、低递归",
      s3Auto1Body: "全自动 7×24 运行的调度或调优脚本，若其改进算法与规则完全固定，依然只停留在迭代式 Self-Improvement（L1）。",
      s3Auto2Title: "受控自治、高递归",
      s3Auto2Body: "即便每次核心代码升级都需要人类审批或沙盒门控，只要系统能够改写自身的改进算子并提升后续改进效率，仍属于高递归机制（L2/L3）。",

      // Section 04: Open Problems & Paper Index
      s4Tag: "SECTION 04 · OPEN PROBLEMS & LITERATURE",
      s4Title: "核心科学问题与全景文献库",
      s4ProbHeading: "十大长期核心科学问题",
      s4ProbIntro: "相比不断堆叠新的脚手架框架，以下十个基础问题更具有长期研究价值。2026 年的趋势正从单组件优化迈向全脚手架演化、评估器共演化与跨组件联合改进。",
      thProbDir: "研究方向",
      thProbQ: "核心科学问题",
      thProbRel: "相关领域",

      s4LitHeading: "RSI 全景文献库 (1965–2026)",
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
      nav1: "1. What to Improve",
      nav2: "2. How to Improve",
      nav3: "3. How Recursive",
      nav4: "4. Open Problems & Papers",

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
      s1SvgHint: "Click any component in the diagram or tab bar below to inspect its formulation, sub-tracks, and key papers.",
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
      s2ComboLabel: "Click a landmark system to highlight the mechanisms it combines:",
      s2ComboClear: "Show All",
      s2OptHeading: "Unified Optimization-Theory Perspective",
      s2OptIntro:
        "Most agent-level RSI methods can be framed uniformly as optimization over a hybrid discrete search space combining text, executable code, and workflow graphs:",
      s2OptFormulaNote: "a: agent configuration, A: hybrid search space, R(a, τ): expected task evaluation return",
      thMethod: "RSI Mechanism",
      thOptIdea: "Optimization-Theory View",
      s2OptTakeaway:
        "<strong>Unifying View:</strong> In evolutionary and program-rewriting RSI, the LLM serves as a proposal distribution endowed with a rich semantic prior, while the evaluator provides noisy observations of the objective function. This links agent-level RSI tightly to black-box optimization, meta-learning, and AutoML.",

      // Section 03: How Recursive
      s3Tag: "SECTION 03 · RECURSIVENESS",
      s3Title: "By Recursion Depth: How Recursive?",
      s3Intro:
        "Use this five-level ladder (L0 through L4) to diagnose how deeply a system recursively improves itself, with both agent-level and model-level anchors shown at each tier.",
      s3ScaleNote: "Note: Bar length illustrates conceptual recursion depth, not empirical performance or engineering maturity.",
      s3LblChanges: "What Persists Across Rounds: ",
      s3LblAgent: "Agent / Code Anchors: ",
      s3LblModel: "Model / Weight Anchors: ",
      s3LblStatus: "Empirical Status: ",
      s3AutoHeading: "Key Distinction: Autonomy ≠ Recursiveness",
      s3Auto1Title: "High Autonomy, Low Recursiveness",
      s3Auto1Body: "A fully automated 24/7 tuning loop with a static optimization script remains iterative Self-Improvement (L1) regardless of automation level.",
      s3Auto2Title: "Gated Autonomy, High Recursiveness",
      s3Auto2Body: "A system requiring human or sandbox approval before committing edits can still exhibit genuine L2/L3 recursion if it rewrites its own improvement operator.",

      // Section 04: Open Problems & Paper Index
      s4Tag: "SECTION 04 · OPEN PROBLEMS & LITERATURE",
      s4Title: "Core Scientific Problems & Literature Index",
      s4ProbHeading: "Ten Long-Horizon Scientific Problems",
      s4ProbIntro: "Beyond proposing yet another wrapper framework, these ten foundational questions define the durable research agenda. In 2026, momentum is expanding from single-component tuning toward whole-harness evolution, evaluator co-evolution, and joint co-optimization.",
      thProbDir: "Research Direction",
      thProbQ: "Core Scientific Question",
      thProbRel: "Related Fields",

      s4LitHeading: "Curated RSI Literature Index (1965–2026)",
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
    const pack = DICT[ns.lang] || DICT.zh;
    const val = pack[key] !== undefined ? pack[key] : DICT.zh[key];
    if (typeof val === "function") return val(...args);
    return val !== undefined ? val : key;
  };

  ns.pick = function (obj) {
    if (obj && typeof obj === "object" && ("zh" in obj || "en" in obj)) {
      return obj[ns.lang] !== undefined ? obj[ns.lang] : obj.zh;
    }
    return obj;
  };
})(window.RSITutorial);
