window.RSITutorial = window.RSITutorial || {};

window.RSITutorial.PARADIGMS = [
  {
    id: "self-refine",
    name: "Self-Refine",
    year: "2023",
    paperUrl: "https://arxiv.org/abs/2303.17651",
    paperLabel: "arXiv:2303.17651",
    subtitle: { zh: "推理期输出反思润色", en: "Inference-Time Output Critique" },
    type: "iterative",
    typeLabel: { zh: "推理期迭代 (非持久)", en: "Inference Iteration (Ephemeral)" },
    target: { zh: "单次输出文本 (Output Draft)", en: "Single-Task Output Draft" },
    verifier: { zh: "模型自身自然语言反馈 (L3 内部自评)", en: "Intrinsic Natural-Language Critique (L3)" },
    improverChanged: { zh: "否 (模型权重与反思模板固定)", en: "No (Weights and critique scaffold stay fixed)" },
    bottleneck: {
      zh: "没有跨任务持久状态积累，且内部自评在复杂推理中容易产生自证偏差或改错正确答案。",
      en: "No persistent state carries across tasks, and ungrounded self-critique frequently hallucinates flaws or overturns valid answers."
    },
    mechanism: {
      zh: "生成初稿后，由同一 LLM 给出修改建议并重写输出，循环数轮后停止。改进仅存在于当前上下文窗口内，任务结束后归零。",
      en: "After generating an initial draft, the same frozen LLM critiques and rewrites its output for several turns within the context window."
    },
    activeNodes: ["proposer", "artifact", "verifier"],
    modifiedNodes: ["artifact"],
    edges: {
      gen: true,
      eval: true,
      localRefine: true,
      updateArchive: false,
      updateWeights: false,
      metaRewrite: false
    },
    loopCaption: {
      zh: "仅在单次任务的上下文中局部循环修改输出，不更新模型权重或改进机制。",
      en: "Iterates strictly on the local output draft inside one context window without persistent weight or mechanism updates."
    }
  },
  {
    id: "star",
    name: "STaR",
    year: "2022",
    paperUrl: "https://arxiv.org/abs/2203.14465",
    paperLabel: "arXiv:2203.14465",
    subtitle: { zh: "推理链自举微调", en: "Bootstrapped Reasoning SFT" },
    type: "iterative",
    typeLabel: { zh: "权重级迭代自训练", en: "Iterative Weight Bootstrapping" },
    target: { zh: "模型策略权重 (Policy Weights)", en: "Model Policy Weights" },
    verifier: { zh: "标准答案精确匹配 (L1 外部真值)", en: "Ground-Truth Answer Check (L1)" },
    improverChanged: {
      zh: "部分间接 (模型变强提升采样质量，但训练与筛选脚本固定)",
      en: "Indirectly (Stronger weights sample better traces, while the training and filtering loop stays fixed)"
    },
    bottleneck: {
      zh: "高度依赖带标注的题目与标准答案，容易对固定题目集过拟合，缺乏自主出题或改写训练算法的能力。",
      en: "Relies on curated human datasets with labeled answers and cannot invent harder curricula or rewrite its own training pipeline."
    },
    mechanism: {
      zh: "模型生成思维链与最终答案，过滤保留答对的推理轨迹，对答错样本给出答案提示进行合理化 (Rationalization)，再用筛选出的轨迹微调自身权重。",
      en: "Generates chain-of-thought rationales, filters for correct final answers, rationalizes failures with answer hints, and fine-tunes policy weights across rounds."
    },
    activeNodes: ["proposer", "artifact", "verifier", "archive"],
    modifiedNodes: ["proposer"],
    edges: {
      gen: true,
      eval: true,
      localRefine: false,
      updateArchive: true,
      updateWeights: true,
      metaRewrite: false
    },
    loopCaption: {
      zh: "通过外部答案筛选高质量推理链并回灌微调权重，形成跨代权重自举闭环。",
      en: "Filters verified reasoning traces against ground truth and fine-tunes weights across iterations."
    }
  },
  {
    id: "adas",
    name: "ADAS",
    year: "2024/2025",
    paperUrl: "https://arxiv.org/abs/2408.08435",
    paperLabel: "arXiv:2408.08435",
    subtitle: { zh: "元智能体代码搜索", en: "Meta-Agent Architecture Search" },
    type: "iterative",
    typeLabel: { zh: "元层脚手架搜索", en: "Meta-Level Harness Search" },
    target: { zh: "Agent 脚手架代码 (Harness / Workflow)", en: "Agent Scaffolding Code (Harness)" },
    verifier: { zh: "下游基准评测集 (L1/L2 经验评测)", en: "Downstream Benchmark Suites (L1/L2)" },
    improverChanged: {
      zh: "否 (Meta Agent 搜索器本身保持固定)",
      en: "No (The Meta Agent searcher itself remains static)"
    },
    bottleneck: {
      zh: "搜索得到的更强 Agent 不会反过来接管元搜索流程，搜索上限受制于固定元智能体的编程与构想能力。",
      en: "Discovered agents do not replace the meta-agent itself, capping search creativity at the fixed meta-agent's capability."
    },
    mechanism: {
      zh: "利用编程语言的图灵完备性，让 Meta Agent 读取历史发现档案库，用代码编写新的 Agent 架构（如新的反思、辩论或工具调用流），并在验证集上评测入库。",
      en: "Represents agent workflows directly in code. A Meta Agent inspects an archive of prior designs to program novel agent architectures and benchmarks them."
    },
    activeNodes: ["proposer", "artifact", "verifier", "archive"],
    modifiedNodes: ["artifact", "archive"],
    edges: {
      gen: true,
      eval: true,
      localRefine: false,
      updateArchive: true,
      updateWeights: false,
      metaRewrite: false
    },
    loopCaption: {
      zh: "元智能体不断在代码空间中发现新 Agent 并存入档案库，但元搜索器本身未被改写。",
      en: "The Meta Agent accumulates better code-defined agents in an archive while remaining unmodified itself."
    }
  },
  {
    id: "azr",
    name: "Absolute Zero",
    year: "2025",
    paperUrl: "https://arxiv.org/abs/2505.03335",
    paperLabel: "arXiv:2505.03335",
    subtitle: { zh: "零数据可执行自博弈", en: "Zero-Data Verifiable Self-Play" },
    type: "recursive",
    typeLabel: { zh: "零数据自博弈闭环", en: "Zero-Data Co-Evolutionary Loop" },
    target: { zh: "模型权重与任务课程分布 (Policy + Curriculum)", en: "Policy Weights & Task Curriculum" },
    verifier: { zh: "Python 解释器执行验证 (L1 形式化沙盒)", en: "Python Code Executor Sandbox (L1)" },
    improverChanged: {
      zh: "是 (同一模型同时演进出题能力与解题能力)",
      en: "Yes (One shared model co-evolves both task-proposing and problem-solving skill)"
    },
    bottleneck: {
      zh: "依赖可由代码执行器精确验证的任务结构，向开放式非形式化研究领域迁移仍有挑战。",
      en: "Depends on executable tasks with exact programmatic verification, leaving transfer to open-ended non-formal domains challenging."
    },
    mechanism: {
      zh: "完全不依赖人类标注数据集。同一个模型轮流扮演 Proposer（提出难度恰到好处的代码推理任务）与 Solver（求解任务），通过代码执行器获得绝对可验证奖励并进行强化学习。",
      en: "Eliminates external human datasets. One model alternates as Proposer (inventing tasks near its learnability frontier) and Solver, trained via RL grounded in a code executor."
    },
    activeNodes: ["proposer", "artifact", "verifier", "archive"],
    modifiedNodes: ["proposer", "artifact"],
    edges: {
      gen: true,
      eval: true,
      localRefine: false,
      updateArchive: true,
      updateWeights: true,
      metaRewrite: true
    },
    loopCaption: {
      zh: "Proposer 与 Solver 共享参数并协同演化，由沙盒执行器提供零幻觉的外部锚点。",
      en: "Proposer and Solver share weights and co-evolve together under exact execution-based grounding."
    }
  },
  {
    id: "alphaevolve",
    name: "AlphaEvolve",
    year: "2025",
    paperUrl: "https://arxiv.org/abs/2506.13131",
    paperLabel: "arXiv:2506.13131",
    subtitle: { zh: "LLM 进化算法发现", en: "LLM-Guided Algorithm Evolution" },
    type: "iterative",
    typeLabel: { zh: "严格验证驱动的算法进化", en: "Verifier-Grounded Program Evolution" },
    target: { zh: "完整算法代码与底层系统核 (Algorithms & Kernels)", en: "Full Codebases & Compute Kernels" },
    verifier: { zh: "自动化程序评估器 (L1 数学与性能基准)", en: "Automated Exact Program Evaluators (L1)" },
    improverChanged: {
      zh: "间接闭环 (发现的底层优化核可加速未来基座模型训练)",
      en: "Indirectly (Discovered compute kernels accelerate training for future base models)"
    },
    bottleneck: {
      zh: "需要能快速自动打分的精确程序评估器，难以直接用于缺乏清晰量化目标的开放科研品味问题。",
      en: "Requires fast, exact programmatic evaluators and does not directly handle open-ended research taste without crisp metrics."
    },
    mechanism: {
      zh: "组合多规模 LLM 对完整代码库提出结构化差异修改 (Diff)，借助进化数据库维持多样本探索，并通过精确执行测试筛选出超越人类已知最优解的算法与矩阵乘法核。",
      en: "Pairs ensembles of LLMs proposing structured diffs with an evolutionary program database and strict automated evaluators to discover superior algorithms and matrix kernels."
    },
    activeNodes: ["proposer", "artifact", "verifier", "archive"],
    modifiedNodes: ["artifact", "archive"],
    edges: {
      gen: true,
      eval: true,
      localRefine: false,
      updateArchive: true,
      updateWeights: false,
      metaRewrite: false
    },
    loopCaption: {
      zh: "强验证器保障了无幻觉筛选，进化档案库持续推动算法与训练基础设施逼近前沿。",
      en: "Exact evaluators eliminate hallucinations while the evolutionary archive steadily pushes algorithmic frontiers."
    }
  },
  {
    id: "dgm",
    name: "Darwin Gödel Machine",
    year: "2025",
    paperUrl: "https://arxiv.org/abs/2505.22954",
    paperLabel: "arXiv:2505.22954",
    subtitle: { zh: "自指源码开放式进化", en: "Self-Referential Code Evolution" },
    type: "recursive",
    typeLabel: { zh: "典型代码级递归自改进", en: "Canonical Code-Level RSI" },
    target: { zh: "Agent 自身的完整源代码 (Self-Referential Codebase)", en: "The Agent's Own Source Codebase" },
    verifier: { zh: "沙盒编程基准实证评测 (L1 经验替代数学证明)", en: "Empirical Coding Benchmarks (L1 Sandbox)" },
    improverChanged: {
      zh: "是 (被改写的新 Agent 成为下一代代码修改者)",
      en: "Yes (Upgraded agents directly become the code editors for future generations)"
    },
    bottleneck: {
      zh: "需要控制高昂的评测算力成本，并防范跨代演化中的技能污染、评测过拟合与安全漂移。",
      en: "High sandbox evaluation costs plus ongoing risks of skill contamination, benchmark overfitting, and safety drift."
    },
    mechanism: {
      zh: "放弃经典 Gödel Machine 不可判定的形式化数学证明，转而维护开放式 Agent 档案库。从档案库采样父代 Agent，令其直接修改自身源码（工具、工作流、编辑策略），经沙盒基准测试通过后加入档案库，成为更强的下一代自修改者。",
      en: "Replaces intractable formal proofs with empirical sandbox testing and an open-ended archive. Sampled parent agents directly edit their own codebase and join the archive as stronger future self-editors."
    },
    activeNodes: ["proposer", "artifact", "verifier", "archive"],
    modifiedNodes: ["proposer", "artifact", "archive"],
    edges: {
      gen: true,
      eval: true,
      localRefine: false,
      updateArchive: true,
      updateWeights: false,
      metaRewrite: true
    },
    loopCaption: {
      zh: "系统本身就是修改对象：每一次被接受的源码升级都会直接增强下一轮自我改进的能力。",
      en: "The improver is its own editing target: every validated code upgrade strengthens the next round of self-modification."
    }
  }
];

window.RSITutorial.DIRECTIONS = [
  {
    id: "dir-selfplay",
    dot: "primary",
    tag: { zh: "方向 01", en: "Track 01" },
    title: { zh: "可验证推理、自博弈与权重演化", en: "Verifiable Reasoning, Self-Play & Weight Evolution" },
    question: {
      zh: "当高质量人类标注数据耗尽后，模型如何通过自博弈、自我奖励或自适应编辑持续升级权重？",
      en: "Once curated human datasets saturate, how can models upgrade weights via self-play, self-rewarding, or self-edits?"
    },
    works: [
      { label: "AlphaZero", url: "https://arxiv.org/abs/1712.01815" },
      { label: "STaR", url: "https://arxiv.org/abs/2203.14465" },
      { label: "ReST^EM", url: "https://arxiv.org/abs/2312.06585" },
      { label: "SPIN", url: "https://arxiv.org/abs/2401.01335" },
      { label: "Self-Rewarding", url: "https://arxiv.org/abs/2401.10020" },
      { label: "DeepSeek-R1", url: "https://arxiv.org/abs/2501.12948" },
      { label: "Absolute Zero", url: "https://arxiv.org/abs/2505.03335" },
      { label: "SEAL", url: "https://arxiv.org/abs/2506.10943" }
    ],
    open: {
      zh: "向缺乏精确符号执行器的开放任务扩展，并防止自出题与自打分陷入模式单一或奖励漂移。",
      en: "Scaling beyond exact code or math executors while preventing task proposers and self-judges from collapsing."
    }
  },
  {
    id: "dir-harness",
    dot: "violet",
    tag: { zh: "方向 02", en: "Track 02" },
    title: { zh: "自指代码演化与智能体脚手架设计", en: "Self-Referential Code & Agent Harness Evolution" },
    question: {
      zh: "如何让编程智能体安全、稳定地搜索并直接改写自身工具链、工作流与源代码？",
      en: "How can coding agents reliably discover and directly rewrite their own tools, workflows, and source code?"
    },
    works: [
      { label: "Gödel Machine", url: "https://arxiv.org/abs/cs/0309048" },
      { label: "AI-GAs", url: "https://arxiv.org/abs/1905.10985" },
      { label: "Voyager", url: "https://arxiv.org/abs/2305.16291" },
      { label: "ADAS", url: "https://arxiv.org/abs/2408.08435" },
      { label: "Gödel Agent", url: "https://arxiv.org/abs/2410.04444" },
      { label: "AFlow", url: "https://arxiv.org/abs/2410.10762" },
      { label: "SICA", url: "https://arxiv.org/abs/2504.15228" },
      { label: "Darwin Gödel Machine", url: "https://arxiv.org/abs/2505.22954" }
    ],
    open: {
      zh: "降低多分支沙盒评测算力开销，抑制跨代「技能污染」与非单调能力回退。",
      en: "Cutting sandbox evaluation budgets while preventing non-monotonic skill contamination across generations."
    }
  },
  {
    id: "dir-algo",
    dot: "teal",
    tag: { zh: "方向 03", en: "Track 03" },
    title: { zh: "进化程序发现与自动化科研闭环", en: "Evolutionary Program Discovery & Automated Science" },
    question: {
      zh: "能否用 LLM 驱动进化搜索自动发现新数学构造、底层训练算子核与完整科研实验流程？",
      en: "Can LLM-guided search discover novel mathematical algorithms, training kernels, and full research loops?"
    },
    works: [
      { label: "POET", url: "https://arxiv.org/abs/1901.01753" },
      { label: "OPRO", url: "https://arxiv.org/abs/2309.03409" },
      { label: "FunSearch", url: "https://doi.org/10.1038/s41586-023-06924-6" },
      { label: "TextGrad", url: "https://arxiv.org/abs/2406.07496" },
      { label: "The AI Scientist", url: "https://arxiv.org/abs/2408.06292" },
      { label: "AlphaEvolve", url: "https://arxiv.org/abs/2506.13131" }
    ],
    open: {
      zh: "从单函数或单算子优化扩展到跨模块系统级架构与训练配方联合发现。",
      en: "Scaling from isolated functions and kernels to full-stack architecture and training-recipe co-design."
    }
  },
  {
    id: "dir-collapse",
    dot: "crimson",
    tag: { zh: "方向 04", en: "Track 04" },
    title: { zh: "自纠错边界、模型坍塌与防退化理论", en: "Self-Correction Limits & Model Collapse Theory" },
    question: {
      zh: "无外部反馈的自纠错为何失效，多代合成数据训练在何种条件下必然坍塌或得以稳定？",
      en: "Why does ungrounded self-correction fail, and when do multi-generation synthetic loops collapse vs. stabilize?"
    },
    works: [
      { label: "Self-Refine", url: "https://arxiv.org/abs/2303.17651" },
      { label: "Reflexion", url: "https://arxiv.org/abs/2303.11366" },
      { label: "Cannot Self-Correct", url: "https://arxiv.org/abs/2310.01798" },
      { label: "Model Collapse", url: "https://doi.org/10.1038/s41586-024-07566-y" },
      { label: "Accumulating Data", url: "https://arxiv.org/abs/2404.01413" },
      { label: "SCoRe", url: "https://arxiv.org/abs/2409.12917" }
    ],
    open: {
      zh: "在开放非形式领域建立抗操纵的验证信号，并在强化学习自纠错中保住长尾探索熵。",
      en: "Building manipulation-resistant feedback in open domains while preserving long-tail exploration entropy."
    }
  },
  {
    id: "dir-bench",
    dot: "amber",
    tag: { zh: "方向 05", en: "Track 05" },
    title: { zh: "自主 AI 研发评测基准与综述体系", en: "Autonomous AI R&D Benchmarks & Field Surveys" },
    question: {
      zh: "如何客观衡量智能体端到端执行机器学习工程与递归自改进的真实能力，防范基准作弊与安全漂移？",
      en: "How do we faithfully measure end-to-end ML engineering and RSI capabilities while blocking reward hacking?"
    },
    works: [
      { label: "MLE-bench", url: "https://arxiv.org/abs/2410.07095" },
      { label: "MLGym", url: "https://arxiv.org/abs/2502.14499" },
      { label: "Self-Evolving Survey", url: "https://arxiv.org/abs/2507.21046" },
      { label: "RSIBench-Data", url: "https://arxiv.org/abs/2607.25886" },
      { label: "RSI Bench", url: "https://labs.scale.com/leaderboard/rsi-bench" },
      { label: "RSI Survey (2026)", url: "https://arxiv.org/abs/2609.11873" }
    ],
    open: {
      zh: "2026 年评测显示长程科研判断力、防非单调退化与不可篡改安全沙盒仍是主要缺口。",
      en: "2026 benchmarks show long-horizon research judgment, checkpoint preservation, and tamper-proof gating remain open gaps."
    }
  }
];

/*
 * tier:
 *   "milestone" -> ★ Key Milestone / 关键里程碑 (paradigm-defining turning point)
 *   "impact"    -> ◆ High Impact   / 重大影响力 (seminal sub-direction or widely cited breakthrough)
 *   "notable"   -> Representative related work
 */
window.RSITutorial.TIMELINE = [
  {
    year: "1965",
    category: "theory",
    tier: "milestone",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "超智能机与智能爆炸设想", en: "Speculations Concerning the First Ultraintelligent Machine" },
    authors: "I. J. Good",
    desc: {
      zh: "首次提出若一台机器能设计出比自己更聪明的机器，将触发递归能力放大过程，确立了 RSI 的概念起点。",
      en: "First formalized the idea that a machine able to design better machines triggers a recursive intelligence feedback loop, defining the conceptual origin of RSI."
    },
    links: [
      { label: "Advances in Computers (DOI)", url: "https://doi.org/10.1016/S0065-2458(08)60418-0" }
    ]
  },
  {
    year: "2003 / 2006",
    category: "theory",
    tier: "milestone",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "Gödel Machine", en: "Gödel Machines: Self-Referential Universal Problem Solvers" },
    authors: "Jürgen Schmidhuber",
    desc: {
      zh: "给出首个严格形式化的自指通用问题求解器：仅当定理证明器证明某段源码重写提升未来期望效用时才执行原子自改写。",
      en: "Introduced the first mathematically rigorous self-referential solver that rewrites any part of its own code once a theorem prover certifies higher expected future utility."
    },
    links: [
      { label: "arXiv:cs/0309048", url: "https://arxiv.org/abs/cs/0309048" }
    ]
  },
  {
    year: "2017",
    category: "selfplay",
    tier: "milestone",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "AlphaZero", en: "AlphaZero: Mastering Chess and Shogi by Self-Play" },
    authors: "David Silver et al. (DeepMind)",
    desc: {
      zh: "在完全信息封闭规则域中，从零开始通过纯自博弈强化学习与 MCTS 递归超越人类棋类知识，奠定了可验证自博弈的经典范式。",
      en: "Achieved superhuman chess, shogi, and Go purely from zero-data self-play RL and MCTS, establishing the canonical blueprint for rule-grounded self-improvement."
    },
    links: [
      { label: "arXiv:1712.01815", url: "https://arxiv.org/abs/1712.01815" }
    ]
  },
  {
    year: "2019",
    category: "theory",
    tier: "impact",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "POET: 开放式环境与智能体协同进化", en: "POET: Paired Open-Ended Trailblazer" },
    authors: "Rui Wang, Joel Lehman, Jeff Clune, Kenneth O. Stanley",
    desc: {
      zh: "首次系统展示让学习环境难度与求解智能体成对协同进化、并跨环境迁移踩脚石，能够产生单靠固定课程无法习得的复杂策略。",
      en: "Demonstrated co-evolving increasingly complex environments alongside paired RL agents with cross-environment transfer, showing how stepping stones unlock otherwise unlearnable skills."
    },
    links: [
      { label: "arXiv:1901.01753", url: "https://arxiv.org/abs/1901.01753" }
    ]
  },
  {
    year: "2019",
    category: "theory",
    tier: "milestone",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "AI-GAs: 生成 AI 的算法范式", en: "AI-GAs: AI-Generating Algorithms" },
    authors: "Jeff Clune",
    desc: {
      zh: "提出以「元学习架构 + 元学习算法 + 自动生成开放环境」三大支柱取代手工设计 AI，直接孕育了后来的 ADAS 与 Darwin Gödel Machine。",
      en: "Articulated the three-pillar AI-generating algorithm paradigm (meta-learning architectures, learning rules, and open-ended environments), directly inspiring ADAS and DGM."
    },
    links: [
      { label: "arXiv:1905.10985", url: "https://arxiv.org/abs/1905.10985" }
    ]
  },
  {
    year: "2022",
    category: "selfplay",
    tier: "milestone",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "STaR: 思维链推理自举", en: "STaR: Bootstrapping Reasoning With Reasoning" },
    authors: "Eric Zelikman, Yuhuai Wu, Jesse Mu, Noah D. Goodman",
    desc: {
      zh: "开创大语言模型推理自训练闭环：采样思维链，利用外部答案筛选正确轨迹并对错题做答案反推合理化，逐轮微调增强推理能力。",
      en: "Pioneered LLM reasoning bootstrapping by filtering self-generated chain-of-thought traces against ground truth, rationalizing errors, and iteratively fine-tuning weights."
    },
    links: [
      { label: "arXiv:2203.14465", url: "https://arxiv.org/abs/2203.14465" }
    ]
  },
  {
    year: "2022",
    category: "selfplay",
    tier: "impact",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "Large Language Models Can Self-Improve (LMSI)", en: "Large Language Models Can Self-Improve" },
    authors: "Jiaxin Huang et al. (Google)",
    desc: {
      zh: "证明大语言模型在无标注问题集上可借助多数投票自一致性 (Self-Consistency) 生成高置信伪标签思维链并微调自身。",
      en: "Showed LLMs can self-train on unlabeled questions by harvesting high-confidence majority-voted rationales via self-consistency and fine-tuning on their own outputs."
    },
    links: [
      { label: "arXiv:2210.11610", url: "https://arxiv.org/abs/2210.11610" }
    ]
  },
  {
    year: "2023",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Reflexion: 语言反思强化记忆", en: "Reflexion: Language Agents with Verbal Reinforcement Learning" },
    authors: "Noah Shinn et al.",
    desc: {
      zh: "提出不更新模型权重、通过把执行失败反馈压缩为自然语言反思并写入情景记忆库，使智能体在后续试错中持续纠错的范式。",
      en: "Introduced verbal reinforcement learning where agents convert environment feedback into textual reflections stored in episodic memory to improve across trials without weight updates."
    },
    links: [
      { label: "arXiv:2303.11366", url: "https://arxiv.org/abs/2303.11366" }
    ]
  },
  {
    year: "2023",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Self-Refine: 推理期自我反馈迭代", en: "Self-Refine: Iterative Refinement with Self-Feedback" },
    authors: "Aman Madaan et al.",
    desc: {
      zh: "系统化提出「生成、自评、重写」单模型多轮推理改进框架，成为对比推理期局部迭代与持久递归自改进的基准参照。",
      en: "Systematized the generate-critique-refine loop using a single frozen LLM, serving as the canonical baseline contrasting ephemeral inference iteration against persistent RSI."
    },
    links: [
      { label: "arXiv:2303.17651", url: "https://arxiv.org/abs/2303.17651" }
    ]
  },
  {
    year: "2023",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Voyager: 可执行代码技能库持续演化", en: "Voyager: An Open-Ended Embodied Agent with LLMs" },
    authors: "Guanzhi Wang et al. (NVIDIA / Caltech)",
    desc: {
      zh: "在 Minecraft 中构建「自动课程 + 不断生长的可执行代码技能库 + 执行验证回环」，展示了不改权重也能持续积累复用代码能力的路径。",
      en: "Combined an automatic curriculum, execution-verified code synthesis, and an ever-growing executable skill library, showcasing lifelong capability accumulation in code space."
    },
    links: [
      { label: "arXiv:2305.16291", url: "https://arxiv.org/abs/2305.16291" }
    ]
  },
  {
    year: "2023",
    category: "evolution",
    tier: "notable",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "OPRO: 大语言模型作为优化器", en: "OPRO: Large Language Models as Optimizers" },
    authors: "Chengrun Yang et al. (Google DeepMind)",
    desc: {
      zh: "将历史解与评分轨迹作为元提示输入 LLM，让模型在自然语言空间中迭代生成更优提示词与组合优化解。",
      en: "Framed LLMs as gradient-free optimizers that read prior solutions and scalar scores in a meta-prompt to propose progressively better prompts and solutions."
    },
    links: [
      { label: "arXiv:2309.03409", url: "https://arxiv.org/abs/2309.03409" }
    ]
  },
  {
    year: "2023",
    category: "limits",
    tier: "milestone",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "大语言模型尚无法纯靠内在自我纠错", en: "Large Language Models Cannot Self-Correct Reasoning Yet" },
    authors: "Jie Huang et al. (UIUC / Google DeepMind, ICLR 2024)",
    desc: {
      zh: "关键转折性反驳：严格实验证明缺乏外部验证反馈的纯内在自纠错往往会改错原本正确的推理答案，确立了外部验证器在 RSI 中的核心地位。",
      en: "Pivotal critique proving that intrinsic self-correction without external verifiers frequently degrades reasoning accuracy, cementing verifier grounding as central to RSI."
    },
    links: [
      { label: "arXiv:2310.01798", url: "https://arxiv.org/abs/2310.01798" }
    ]
  },
  {
    year: "2023",
    category: "evolution",
    tier: "milestone",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "FunSearch: 大模型进化程序发现 (Nature)", en: "FunSearch: Mathematical Discoveries from Program Search with LLMs" },
    authors: "Bernardino Romera-Paredes et al. (Google DeepMind)",
    desc: {
      zh: "将代码大模型接入岛屿进化搜索与快速精确程序评估器，首次在组合数学与在线装箱问题中自动发现超越人类已知纪录的新算法。",
      en: "Paired a code LLM with island-based evolution and exact programmatic evaluators, achieving the first automated mathematical discoveries surpassing known human constructions."
    },
    links: [
      { label: "Nature (2023)", url: "https://doi.org/10.1038/s41586-023-06924-6" }
    ]
  },
  {
    year: "2023",
    category: "selfplay",
    tier: "impact",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "ReST^EM: 超越人类数据的规模化自训练", en: "Beyond Human Data: Scaling Self-Training (ReST^EM)" },
    authors: "Avi Singh et al. (Google DeepMind)",
    desc: {
      zh: "基于期望最大化框架规模化迭代「采样、验证筛选、微调」循环，证明在数学与代码任务上可验证自训练的扩展效率优于单纯扩充人工标注。",
      en: "Scaled expectation-maximization self-training with verifiable binary feedback, showing iterative self-generated data scales more efficiently than static human annotations on math and coding."
    },
    links: [
      { label: "arXiv:2312.06585", url: "https://arxiv.org/abs/2312.06585" }
    ]
  },
  {
    year: "2024",
    category: "selfplay",
    tier: "impact",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "SPIN: 自博弈微调弱模型变强模型", en: "SPIN: Self-Play Fine-Tuning Converts Weak to Strong LLMs" },
    authors: "Zixiang Chen et al. (UCLA)",
    desc: {
      zh: "构造博弈论自博弈目标：让当前模型不断区分自己上一轮的合成输出与人类示范数据，在无需新增人工偏好标注下逐轮提升分布质量。",
      en: "Introduced a game-theoretic self-play objective where a model iteratively distinguishes prior synthetic outputs from reference demonstrations without extra human preference labels."
    },
    links: [
      { label: "arXiv:2401.01335", url: "https://arxiv.org/abs/2401.01335" }
    ]
  },
  {
    year: "2024",
    category: "selfplay",
    tier: "impact",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "Self-Rewarding Language Models", en: "Self-Rewarding Language Models" },
    authors: "Weizhe Yuan et al. (Meta AI / NYU)",
    desc: {
      zh: "让同一模型同时充当生成策略与奖励裁判，每轮迭代同步优化指令遵循与自我打分能力，直接推动了「评估器共演化」研究热潮。",
      en: "Trained a single model to act as both generator and LLM-as-a-Judge across iterative DPO rounds, pioneering joint policy and reward-model self-improvement."
    },
    links: [
      { label: "arXiv:2401.10020", url: "https://arxiv.org/abs/2401.10020" }
    ]
  },
  {
    year: "2024",
    category: "selfplay",
    tier: "notable",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "Quiet-STaR: 通用文本隐式思考自举", en: "Quiet-STaR: Language Models Teach Themselves to Think" },
    authors: "Eric Zelikman et al. (Stanford)",
    desc: {
      zh: "将 STaR 从特定题库推广至任意无标注文本，让模型在每个词元位置并行生成内部思考并靠预测未来文本的收益自我强化。",
      en: "Generalized STaR beyond curated QA datasets by training models to generate token-level internal thoughts rewarded by improved future-token prediction."
    },
    links: [
      { label: "arXiv:2403.09629", url: "https://arxiv.org/abs/2403.09629" }
    ]
  },
  {
    year: "2024",
    category: "limits",
    tier: "impact",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "模型坍塌是否不可避免？数据累积破局", en: "Is Model Collapse Inevitable? Breaking the Curse by Accumulating Data" },
    authors: "Matthias Gerstgrasser, Rylan Schaeffer et al. (Stanford)",
    desc: {
      zh: "从理论与实验上证明：导致坍塌的关键在于用合成数据「覆盖替换」真实数据，若改为持续「累积保留」真实与合成数据即可避免测试误差发散。",
      en: "Proved theoretically and empirically that accumulating real data alongside synthetic generations rather than replacing it prevents catastrophic test-loss divergence."
    },
    links: [
      { label: "arXiv:2404.01413", url: "https://arxiv.org/abs/2404.01413" }
    ]
  },
  {
    year: "2024",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "TextGrad: 文本空间自动微分优化", en: "TextGrad: Automatic \"Differentiation\" via Text" },
    authors: "Mert Yuksekgonul et al. (Stanford)",
    desc: {
      zh: "类比反向传播，将 LLM 的自然语言批评作为「文本梯度」沿复合 AI 系统计算图回传，统一优化提示词、代码片段与分子结构。",
      en: "Analogized PyTorch backprop by propagating natural-language LLM critiques as textual gradients through compound AI pipelines to optimize prompts, code, and solutions."
    },
    links: [
      { label: "arXiv:2406.07496", url: "https://arxiv.org/abs/2406.07496" }
    ]
  },
  {
    year: "2024",
    category: "limits",
    tier: "milestone",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "Model Collapse: 递归合成训练退化 (Nature)", en: "AI Models Collapse When Trained on Recursively Generated Data" },
    authors: "Ilia Shumailov et al. (Oxford / Cambridge)",
    desc: {
      zh: "在 Nature 严格证明纯合成数据多代自训练会引发统计误差累积、长尾知识灭绝与方差塌缩，确立了递归训练的核心统计边界。",
      en: "Formally established in Nature how multi-generation training on ungrounded synthetic outputs erases minority tails and collapses variance, defining a core statistical boundary of RSI."
    },
    links: [
      { label: "Nature (2024)", url: "https://doi.org/10.1038/s41586-024-07566-y" },
      { label: "arXiv:2305.17493", url: "https://arxiv.org/abs/2305.17493" }
    ]
  },
  {
    year: "2024",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "The AI Scientist: 端到端自动科研闭环", en: "The AI Scientist: Automated Open-Ended Scientific Discovery" },
    authors: "Chris Lu et al. (Sakana AI / Oxford / UBC)",
    desc: {
      zh: "首次打通「提出假设、编写代码跑实验、绘图撰写论文、自动同行评审并迭代新想法」的全流程，开启自动化 AI 科研闭环实证探索。",
      en: "Built the first end-to-end automated research loop covering ideation, experimental coding, paper writing, and automated peer review to feed the next iteration."
    },
    links: [
      { label: "arXiv:2408.06292", url: "https://arxiv.org/abs/2408.06292" }
    ]
  },
  {
    year: "2024",
    category: "evolution",
    tier: "milestone",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "ADAS: 智能体系统自动化设计", en: "ADAS: Automated Design of Agentic Systems" },
    authors: "Shengran Hu, Cong Lu, Jeff Clune (UBC / Vector, ICLR 2025)",
    desc: {
      zh: "提出 Meta Agent Search：利用图灵完备编程语言定义整个智能体空间，由元智能体读取历史档案不断编程发明超越手工设计的新 Agent。",
      en: "Introduced Meta Agent Search in code space, enabling a meta-agent to inspect an archive of past designs and program novel agent architectures beating hand-crafted baselines."
    },
    links: [
      { label: "arXiv:2408.08435", url: "https://arxiv.org/abs/2408.08435" }
    ]
  },
  {
    year: "2024",
    category: "limits",
    tier: "impact",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "SCoRe: 通过在线强化学习训练真正自纠错", en: "SCoRe: Training LLMs to Self-Correct via Reinforcement Learning" },
    authors: "Aviral Kumar et al. (Google DeepMind, ICLR 2025)",
    desc: {
      zh: "回应「LLM 无法内在自纠错」的挑战：证明通过两阶段多轮在线 RL 塑形分布，模型可以在无测试时外部提示下学会真正有效的内在纠错。",
      en: "Answered the self-correction critique by showing two-stage multi-turn online RL teaches models genuine intrinsic self-correction from self-generated rollouts."
    },
    links: [
      { label: "arXiv:2409.12917", url: "https://arxiv.org/abs/2409.12917" }
    ]
  },
  {
    year: "2024",
    category: "evolution",
    tier: "impact",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Gödel Agent: 运行时自指代码智能体", en: "Gödel Agent: Self-Referential Agent for Recursive Self-Improvement" },
    authors: "Xunjian Yin et al. (PKU / UCSB, ACL 2025)",
    desc: {
      zh: "受哥德尔机启发，允许大模型智能体在运行时借助动态代码自省与猴子补丁直接修改自身逻辑与提示策略，突破固定元优化流程。",
      en: "Built a runtime self-referential LLM agent using dynamic code inspection and self-patching to recursively edit its own control logic without fixed meta-optimizers."
    },
    links: [
      { label: "arXiv:2410.04444", url: "https://arxiv.org/abs/2410.04444" }
    ]
  },
  {
    year: "2024",
    category: "limits",
    tier: "impact",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "MLE-bench: 机器学习工程智能体基准", en: "MLE-bench: Evaluating ML Agents on ML Engineering" },
    authors: "Jun Shern Chan et al. (OpenAI, ICLR 2025)",
    desc: {
      zh: "精选 75 项真实 Kaggle 竞赛构建端到端 ML 工程评测基准，成为衡量 AI 智能体是否具备自主训练与调优模型能力的核心标尺。",
      en: "Curated 75 real Kaggle competitions to benchmark autonomous ML engineering, becoming a standard yardstick for agents conducting end-to-end model training and iteration."
    },
    links: [
      { label: "arXiv:2410.07095", url: "https://arxiv.org/abs/2410.07095" }
    ]
  },
  {
    year: "2024",
    category: "evolution",
    tier: "notable",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "AFlow: 基于 MCTS 的工作流代码搜索", en: "AFlow: Automating Agentic Workflow Generation" },
    authors: "Jiayi Zhang et al. (ICLR 2025 Oral)",
    desc: {
      zh: "将智能体工作流表示为可执行代码节点图，结合蒙特卡洛树搜索与执行反馈高效搜索高性价比工作流，显著降低元搜索成本。",
      en: "Modeled agentic workflows as code-represented node graphs and applied MCTS with execution feedback to automate workflow discovery at substantially lower search cost."
    },
    links: [
      { label: "arXiv:2410.10762", url: "https://arxiv.org/abs/2410.10762" }
    ]
  },
  {
    year: "2025",
    category: "selfplay",
    tier: "milestone",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "DeepSeek-R1: 纯可验证强化学习涌现自反思", en: "DeepSeek-R1: Incentivizing Reasoning via Reinforcement Learning" },
    authors: "DeepSeek-AI",
    desc: {
      zh: "DeepSeek-R1-Zero 证明无需任何人工思维链冷启动，仅凭规则可验证奖励的大规模 RL 即可让基座模型自主涌现长程反思、验算与策略自进化。",
      en: "DeepSeek-R1-Zero proved that large-scale RL with verifiable outcome rewards alone induces emergent long-horizon reflection, self-checking, and reasoning evolution from a base model."
    },
    links: [
      { label: "arXiv:2501.12948", url: "https://arxiv.org/abs/2501.12948" }
    ]
  },
  {
    year: "2025",
    category: "limits",
    tier: "notable",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "MLGym: 面向 AI 科研智能体的强化学习环境", en: "MLGym: Framework and Benchmark for AI Research Agents" },
    authors: "Deepak Nathani, Roberta Raileanu et al. (Meta / UCSB)",
    desc: {
      zh: "构建首个标准化 Gym 接口 AI 科研评测与训练环境，覆盖 CV、NLP、RL 与博弈论 13 项开放研发任务，用于训练与评测科研闭环智能体。",
      en: "Released the first Gym-style environment and benchmark across 13 open-ended ML research tasks to evaluate and train autonomous research agents via RL."
    },
    links: [
      { label: "arXiv:2502.14499", url: "https://arxiv.org/abs/2502.14499" }
    ]
  },
  {
    year: "2025",
    category: "evolution",
    tier: "notable",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "SICA: 自我改进编程智能体", en: "SICA: A Self-Improving Coding Agent" },
    authors: "Maxime Robeyns, Martin Szummer, Laurence Aitchison (Bristol)",
    desc: {
      zh: "让标准编程智能体直接读取并编辑自身工具与控制代码库，在不更新底层权重的情况下在 SWE-bench Verified 上实现显著自主提分。",
      en: "Demonstrated an LLM coding agent autonomously editing its own codebase and tools through benchmark feedback, achieving substantial gains on SWE-bench Verified without weight updates."
    },
    links: [
      { label: "arXiv:2504.15228", url: "https://arxiv.org/abs/2504.15228" }
    ]
  },
  {
    year: "2025",
    category: "selfplay",
    tier: "milestone",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "Absolute Zero Reasoner (AZR)", en: "Absolute Zero: Reinforced Self-Play Reasoning with Zero Data" },
    authors: "Andrew Zhao et al. (Tsinghua / BIGAI)",
    desc: {
      zh: "彻底脱离人类预制题库，让单一模型在 Python 执行沙盒中轮流担任提题者与解题者，以学习度奖励驱动零数据代码与数学推理自博弈。",
      en: "Eliminated human datasets entirely by training one model to alternate as task proposer and solver inside a Python sandbox, achieving state-of-the-art reasoning from zero external data."
    },
    links: [
      { label: "arXiv:2505.03335", url: "https://arxiv.org/abs/2505.03335" }
    ]
  },
  {
    year: "2025",
    category: "evolution",
    tier: "milestone",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Darwin Gödel Machine (DGM)", en: "Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents" },
    authors: "Jenny Zhang, Shengran Hu, Cong Lu, Robert Lange, Jeff Clune",
    desc: {
      zh: "将哥德尔机自指源码改写与达尔文开放式进化档案库结合，用实证编程基准替代形式化证明，使自升级后的智能体直接成为更强的下一代代码编辑者。",
      en: "Combined Gödelian self-code-modification with an open-ended Darwinian archive validated on empirical coding benchmarks, allowing upgraded agents to become stronger future self-editors."
    },
    links: [
      { label: "arXiv:2505.22954", url: "https://arxiv.org/abs/2505.22954" }
    ]
  },
  {
    year: "2025",
    category: "selfplay",
    tier: "impact",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "SEAL: 自我生成微调指令的自适应大模型", en: "SEAL: Self-Adapting Language Models" },
    authors: "Adam Zweiger, Jyothish Pari et al. (MIT CSAIL)",
    desc: {
      zh: "让模型在面对新知识或任务时自主生成「自编辑指令」(合成训练数据与超参数) 更新自身权重，并用外层 RL 奖励驱动更优的自修改策略。",
      en: "Trained LLMs via outer-loop RL to generate their own self-edits (synthetic fine-tuning data and update hyperparameters) that persistently adapt their own weights."
    },
    links: [
      { label: "arXiv:2506.10943", url: "https://arxiv.org/abs/2506.10943" }
    ]
  },
  {
    year: "2025",
    category: "evolution",
    tier: "milestone",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "AlphaEvolve: 工业级进化算法与算子发现", en: "AlphaEvolve: A Coding Agent for Scientific and Algorithmic Discovery" },
    authors: "Alexander Novikov et al. (Google DeepMind)",
    desc: {
      zh: "用多模型 LLM 提出整文件代码 Diff 并结合严格程序评估器，刷新了 56 年前的 4×4 复矩阵乘法纪录，并直接优化了 Gemini 底层训练核与数据中心调度。",
      en: "Evolved full codebases with LLM ensembles and exact evaluators, breaking a 56-year matrix-multiplication record and directly speeding up Gemini training kernels and Borg scheduling."
    },
    links: [
      { label: "arXiv:2506.13131", url: "https://arxiv.org/abs/2506.13131" }
    ]
  },
  {
    year: "2025 / 2026",
    category: "survey",
    tier: "impact",
    catLabel: { zh: "领域综述", en: "Survey" },
    title: { zh: "自进化智能体系统全景综述", en: "A Survey of Self-Evolving Agents: What, When, How, and Where to Evolve" },
    authors: "Huan-ang Gao et al. (CMU / SJTU / Princeton)",
    desc: {
      zh: "系统梳理通向持续适应智能体的四维分类体系（演化对象、演化时机、演化机制与应用场景），覆盖模型、记忆、工具与架构演进的全景文献。",
      en: "Comprehensive taxonomy organizing self-evolving agents along what, when, how, and where to evolve across foundation models, memory, tools, and multi-agent architectures."
    },
    links: [
      { label: "arXiv:2507.21046", url: "https://arxiv.org/abs/2507.21046" }
    ]
  },
  {
    year: "2026",
    category: "limits",
    tier: "milestone",
    catLabel: { zh: "边界与评测", en: "Limits & Benchmarks" },
    title: { zh: "RSIBench-Data & RSI Bench", en: "RSIBench-Data & RSI Bench" },
    authors: "AI Research Community & Scale Labs",
    desc: {
      zh: "2026 年专设的端到端递归自改进评测体系，分别评测数据策略自迭代与跨 10 大 AI 研发领域的自主改进闭环，定量揭示长程研究判断与非单调退化瓶颈。",
      en: "Dedicated 2026 benchmarks evaluating autonomous data-strategy iteration and full AI R&D self-improvement loops, quantitatively exposing long-horizon judgment and regression limits."
    },
    links: [
      { label: "RSIBench-Data (arXiv:2607.25886)", url: "https://arxiv.org/abs/2607.25886" },
      { label: "RSI Bench (Scale Labs)", url: "https://labs.scale.com/leaderboard/rsi-bench" },
      { label: "GitHub", url: "https://github.com/scaleapi/rsi-benchmark" }
    ]
  },
  {
    year: "2026",
    category: "survey",
    tier: "impact",
    catLabel: { zh: "领域综述", en: "Survey" },
    title: { zh: "迈向真正的递归自我改进综述 (2026)", en: "The Last AI Built by Humans: Toward Genuine Recursive Self-Improvement" },
    authors: "Duan et al.",
    desc: {
      zh: "2026 年针对真正 RSI 闭环的系统综述，辨析伪递归与真递归的自治度层级，并深入总结奖励黑客、上下文坍塌与安全漂移等开放挑战。",
      en: "2026 survey synthesizing genuine RSI architectures, improvement-execution autonomy taxonomies, and open failure modes including reward hacking, context collapse, and safety drift."
    },
    links: [
      { label: "arXiv:2609.11873", url: "https://arxiv.org/abs/2609.11873" }
    ]
  }
];
