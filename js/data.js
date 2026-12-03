window.RSITutorial = window.RSITutorial || {};

window.RSITutorial.PARADIGMS = [
  {
    id: "self-refine",
    name: "Self-Refine",
    year: "2023",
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
    title: { zh: "可验证推理与零数据自博弈", en: "Verifiable Reasoning & Zero-Data Self-Play" },
    question: {
      zh: "当高质量人类标注数据耗尽后，模型如何仅靠环境执行反馈持续生成课程并提升权重？",
      en: "Once curated human datasets saturate, how can models invent their own curricula and upgrade weights via execution feedback?"
    },
    works: "AlphaZero (2017), STaR (2022), RLVR, Absolute Zero Reasoner / AZR (2025)",
    open: {
      zh: "向缺乏精确符号执行器的开放任务扩展，以及防止自出题陷入重复简单模式。",
      en: "Extending beyond code/math executors and preventing task proposers from collapsing into narrow repetitive templates."
    }
  },
  {
    id: "dir-harness",
    dot: "violet",
    tag: { zh: "方向 02", en: "Track 02" },
    title: { zh: "自指代码演化与脚手架工程", en: "Self-Referential Code & Harness Evolution" },
    question: {
      zh: "如何让编程智能体安全、稳定地改写自身工具链、记忆结构与规划代码库？",
      en: "How can coding agents reliably rewrite their own tools, memory ledgers, and planning harnesses?"
    },
    works: "Gödel Machine (2003), ADAS (2024/2025), Darwin Gödel Machine (2025), Self-Improvement Memory / SIM (2026)",
    open: {
      zh: "降低多分支沙盒评测开销，抑制跨代「技能污染」与非单调能力回退。",
      en: "Cutting sandbox evaluation budgets while preventing non-monotonic skill contamination across generations."
    }
  },
  {
    id: "dir-algo",
    dot: "teal",
    tag: { zh: "方向 03", en: "Track 03" },
    title: { zh: "进化算法发现与基础设施反哺", en: "Evolutionary Algorithm & Kernel Discovery" },
    question: {
      zh: "能否用 AI 搜索更优的数学算法、训练算子核与系统调度，反向加速下一代模型研发？",
      en: "Can LLM-guided evolution discover faster training kernels, schedulers, and math algorithms that speed up future AI?"
    },
    works: "FunSearch (2023), AlphaEvolve (2025)",
    open: {
      zh: "从单函数或单算子优化扩展到跨模块系统级架构与训练配方联合搜索。",
      en: "Scaling from isolated functions and kernels to full-stack architecture and training-recipe co-design."
    }
  },
  {
    id: "dir-collapse",
    dot: "crimson",
    tag: { zh: "方向 04", en: "Track 04" },
    title: { zh: "合成数据动力学与防坍塌理论", en: "Synthetic Data Dynamics & Anti-Collapse" },
    question: {
      zh: "多代自生成数据训练在何种比例、筛选精度与温度下会触发分布坍塌或保持增益？",
      en: "Under what data-mixing ratios, verifier precision, and decoding settings do synthetic loops collapse vs. improve?"
    },
    works: "Model Collapse (Shumailov et al., Nature 2024), Accumulating-Data & Verifier-Filtered Bootstrapping",
    open: {
      zh: "建立非形式领域的长尾多样性度量，避免模型在追求基准分时丧失探索熵。",
      en: "Measuring long-tail diversity in open-ended domains so optimization does not erase exploration entropy."
    }
  },
  {
    id: "dir-bench",
    dot: "amber",
    tag: { zh: "方向 05", en: "Track 05" },
    title: { zh: "自主 AI 研发评测与安全门控", en: "Autonomous AI R&D Benchmarks & Safety Gating" },
    question: {
      zh: "如何客观衡量智能体的真实端到端 AI 研发能力，并防止自改写过程中出现代理作弊与对齐漂移？",
      en: "How do we benchmark end-to-end AI R&D faithfully while blocking test gaming and intent drift during self-edits?"
    },
    works: "MLGym (2025), RSIBench-Data (2026), RSI Bench (Scale Labs, 2026), Co-Evolving Proxy Gating",
    open: {
      zh: "2026 年评测显示长程科研判断力、独立假设提出与不可篡改安全沙盒仍是主要缺口。",
      en: "2026 benchmarks show long-horizon research judgment, checkpoint preservation, and tamper-proof gating remain open gaps."
    }
  }
];

window.RSITutorial.TIMELINE = [
  {
    year: "1965",
    category: "theory",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "超智能机与智能爆炸设想", en: "Speculations on the First Ultraintelligent Machine" },
    authors: "I. J. Good",
    desc: {
      zh: "首次提出若一台机器能设计出比自己更聪明的机器，将触发递归能力放大过程，奠定了 RSI 的概念起点。",
      en: "Proposed that a machine capable of designing even better machines could trigger a recursive capability feedback loop, establishing the conceptual origin of RSI."
    }
  },
  {
    year: "2003 / 2006",
    category: "theory",
    catLabel: { zh: "理论奠基", en: "Foundations" },
    title: { zh: "Gödel Machine", en: "Gödel Machine" },
    authors: "Jürgen Schmidhuber",
    desc: {
      zh: "给出首个形式化自指通用问题求解器框架：仅当定理证明器严格证明某项源码重写能提升未来期望效用时才执行自我改写。",
      en: "Formalized the first self-referential universal problem solver that rewrites any part of its own code once a theorem prover verifies higher expected future utility."
    }
  },
  {
    year: "2017",
    category: "selfplay",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "AlphaZero", en: "AlphaZero" },
    authors: "Silver et al. (DeepMind)",
    desc: {
      zh: "在完全信息封闭规则域中，从零开始通过纯自博弈强化学习递归超越人类棋类知识，证明精确规则可驱动持续自改进。",
      en: "Surpassed human mastery in chess, shogi, and Go purely through zero-data self-play RL, demonstrating how exact rules anchor sustained self-improvement."
    }
  },
  {
    year: "2022",
    category: "selfplay",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "STaR (Self-Taught Reasoner)", en: "STaR (Self-Taught Reasoner)" },
    authors: "Zelikman et al. (Stanford)",
    desc: {
      zh: "开启 LLM 推理自举范式：生成思维链，用外部真值答案过滤并合理化错误样本，迭代微调提升推理能力。",
      en: "Pioneered LLM reasoning bootstrapping by generating chain-of-thought traces, filtering against ground-truth answers, and iteratively fine-tuning on verified solutions."
    }
  },
  {
    year: "2023",
    category: "evolution",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Self-Refine & FunSearch", en: "Self-Refine & FunSearch" },
    authors: "Madaan et al. / Romera-Paredes et al.",
    desc: {
      zh: "分别探索了推理期自我反思与 LLM 驱动的程序进化搜索，后者在组合数学与装箱算法上发现了超越人类纪录的新启发式函数。",
      en: "Explored inference-time self-critique and LLM-driven evolutionary program search, with FunSearch discovering novel mathematical constructions and bin-packing heuristics."
    }
  },
  {
    year: "2024",
    category: "limits",
    catLabel: { zh: "边界与风险", en: "Limits & Risks" },
    title: { zh: "Model Collapse (Nature)", en: "Model Collapse (Nature)" },
    authors: "Shumailov et al.",
    desc: {
      zh: "从统计与实证角度严格揭示纯合成数据递归训练导致的分布长尾丢失与退化现象，明确了外部真实锚点与筛选机制的必要性。",
      en: "Formally and empirically demonstrated how multi-generation training on synthetic outputs erodes distribution tails and collapses variance without grounded anchors."
    }
  },
  {
    year: "2024 / 2025",
    category: "evolution",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "ADAS (Meta Agent Search)", en: "ADAS (Meta Agent Search)" },
    authors: "Shengran Hu, Cong Lu, Jeff Clune",
    desc: {
      zh: "用代码定义 Agent 搜索空间，让元智能体基于历史档案持续发明优于手工设计的智能体架构。",
      en: "Defined agent design directly in code so a meta-agent iteratively invents and archives novel agentic workflows outperforming hand-engineered scaffolds."
    }
  },
  {
    year: "2025",
    category: "evolution",
    catLabel: { zh: "进化与脚手架", en: "Evolution & Harnesses" },
    title: { zh: "Darwin Gödel Machine & AlphaEvolve", en: "Darwin Gödel Machine & AlphaEvolve" },
    authors: "Zhang et al. (Sakana/UBC) / Google DeepMind",
    desc: {
      zh: "DGM 实现了基于经验验证与开放档案库的自指源码进化，AlphaEvolve 在真实训练核与数学发现上展现出受控闭环的工程价值。",
      en: "DGM demonstrated self-modifying coding agents using empirical benchmarks and open-ended archives, while AlphaEvolve optimized production training kernels and algorithms."
    }
  },
  {
    year: "2025",
    category: "selfplay",
    catLabel: { zh: "自博弈与权重", en: "Self-Play & Weights" },
    title: { zh: "Absolute Zero Reasoner (AZR)", en: "Absolute Zero Reasoner (AZR)" },
    authors: "Zhao et al. (Tsinghua)",
    desc: {
      zh: "脱离人类预制数据集，让单一模型在代码执行沙盒中同时演进出题与解题能力，验证了可验证环境下的零数据自博弈。",
      en: "Eliminated curated training datasets by training one model to simultaneously propose and solve executable coding tasks grounded in a Python sandbox."
    }
  },
  {
    year: "2026",
    category: "limits",
    catLabel: { zh: "评估与前沿", en: "Benchmarks & Frontier" },
    title: { zh: "RSIBench-Data & RSI Bench", en: "RSIBench-Data & RSI Bench" },
    authors: "AI Research Community & Scale Labs",
    desc: {
      zh: "系统评测 AI 智能体在数据策略、架构设计、推理加速与评估器构建等真实 AI 研发闭环中的表现，揭示长程研发判断与防退化仍是关键瓶颈。",
      en: "Evaluated agents across realistic AI R&D tasks including data curation, architecture edits, and evaluators, revealing long-horizon judgment and non-regressive progress as key bottlenecks."
    }
  }
];
