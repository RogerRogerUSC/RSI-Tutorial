window.RSITutorial = window.RSITutorial || {};

(function (ns) {
  "use strict";

  // Verified paper URL registry (all 55+ URLs HTTP-verified against arXiv / Nature / DOI / Scale)
  const P = {
    good1965: { label: "Good (1965)", url: "https://doi.org/10.1016/S0065-2458(08)60418-0" },
    godel: { label: "Gödel Machine", url: "https://arxiv.org/abs/cs/0309048" },
    alphazero: { label: "AlphaZero", url: "https://arxiv.org/abs/1712.01815" },
    poet: { label: "POET", url: "https://arxiv.org/abs/1901.01753" },
    aiga: { label: "AI-GAs", url: "https://arxiv.org/abs/1905.10985" },
    star: { label: "STaR", url: "https://arxiv.org/abs/2203.14465" },
    lmsi: { label: "LMSI", url: "https://arxiv.org/abs/2210.11610" },
    ape: { label: "APE", url: "https://arxiv.org/abs/2211.01910" },
    velo: { label: "VeLO (Learned Optimizers)", url: "https://arxiv.org/abs/2211.09760" },
    selfinstruct: { label: "Self-Instruct", url: "https://arxiv.org/abs/2212.10560" },
    reflexion: { label: "Reflexion", url: "https://arxiv.org/abs/2303.11366" },
    selfrefine: { label: "Self-Refine", url: "https://arxiv.org/abs/2303.17651" },
    creator: { label: "CREATOR", url: "https://arxiv.org/abs/2305.14318" },
    voyager: { label: "Voyager", url: "https://arxiv.org/abs/2305.16291" },
    latm: { label: "LATM", url: "https://arxiv.org/abs/2305.17126" },
    rest: { label: "ReST", url: "https://arxiv.org/abs/2308.08998" },
    expel: { label: "ExpeL", url: "https://arxiv.org/abs/2308.10144" },
    opro: { label: "OPRO", url: "https://arxiv.org/abs/2309.03409" },
    evoprompt: { label: "EvoPrompt", url: "https://arxiv.org/abs/2309.08532" },
    promptbreeder: { label: "Promptbreeder", url: "https://arxiv.org/abs/2309.16797" },
    cannotselfcorrect: { label: "Cannot Self-Correct", url: "https://arxiv.org/abs/2310.01798" },
    stop: { label: "STOP", url: "https://arxiv.org/abs/2310.02304" },
    funsearch: { label: "FunSearch", url: "https://doi.org/10.1038/s41586-023-06924-6" },
    restem: { label: "ReST^EM", url: "https://arxiv.org/abs/2312.06585" },
    spin: { label: "SPIN", url: "https://arxiv.org/abs/2401.01335" },
    selfreward: { label: "Self-Rewarding LLMs", url: "https://arxiv.org/abs/2401.10020" },
    quietstar: { label: "Quiet-STaR", url: "https://arxiv.org/abs/2403.09629" },
    accumdata: { label: "Accumulating Data", url: "https://arxiv.org/abs/2404.01413" },
    textgrad: { label: "TextGrad", url: "https://arxiv.org/abs/2406.07496" },
    modelcollapse: { label: "Model Collapse", url: "https://doi.org/10.1038/s41586-024-07566-y" },
    metareward: { label: "Meta-Rewarding LLMs", url: "https://arxiv.org/abs/2407.19594" },
    selftaughteval: { label: "Self-Taught Evaluators", url: "https://arxiv.org/abs/2408.02666" },
    aiscientist: { label: "The AI Scientist", url: "https://arxiv.org/abs/2408.06292" },
    adas: { label: "ADAS", url: "https://arxiv.org/abs/2408.08435" },
    score: { label: "SCoRe", url: "https://arxiv.org/abs/2409.12917" },
    godelagent: { label: "Gödel Agent", url: "https://arxiv.org/abs/2410.04444" },
    agentsquare: { label: "AgentSquare", url: "https://arxiv.org/abs/2410.06153" },
    mlebench: { label: "MLE-bench", url: "https://arxiv.org/abs/2410.07095" },
    aflow: { label: "AFlow", url: "https://arxiv.org/abs/2410.10762" },
    r1: { label: "DeepSeek-R1", url: "https://arxiv.org/abs/2501.12948" },
    toolmaker: { label: "ToolMaker", url: "https://arxiv.org/abs/2502.11705" },
    amem: { label: "A-MEM", url: "https://arxiv.org/abs/2502.12110" },
    mlgym: { label: "MLGym", url: "https://arxiv.org/abs/2502.14499" },
    sica: { label: "SICA", url: "https://arxiv.org/abs/2504.15228" },
    ttrl: { label: "TTRL", url: "https://arxiv.org/abs/2504.16084" },
    azr: { label: "Absolute Zero", url: "https://arxiv.org/abs/2505.03335" },
    dgm: { label: "Darwin Gödel Machine", url: "https://arxiv.org/abs/2505.22954" },
    seal: { label: "SEAL", url: "https://arxiv.org/abs/2506.10943" },
    alphaevolve: { label: "AlphaEvolve", url: "https://arxiv.org/abs/2506.13131" },
    gepa: { label: "GEPA", url: "https://arxiv.org/abs/2507.19457" },
    survey25: { label: "Self-Evolving Survey", url: "https://arxiv.org/abs/2507.21046" },
    rzero: { label: "R-Zero", url: "https://arxiv.org/abs/2508.05004" },
    shinkaevolve: { label: "ShinkaEvolve", url: "https://arxiv.org/abs/2509.19349" },
    ace: { label: "ACE", url: "https://arxiv.org/abs/2510.04618" },
    hgm: { label: "Huxley-Gödel Machine", url: "https://arxiv.org/abs/2510.21614" },
    liveswe: { label: "Live-SWE-agent", url: "https://arxiv.org/abs/2511.13646" },
    memevolve: { label: "MemEvolve", url: "https://arxiv.org/abs/2512.18746" },
    hyperagents: { label: "Hyperagents", url: "https://arxiv.org/abs/2603.19461" },
    rqgm: { label: "Red Queen Gödel Machine", url: "https://arxiv.org/abs/2606.26294" },
    rsibenchdata: { label: "RSIBench-Data", url: "https://arxiv.org/abs/2607.25886" },
    rsibench: { label: "RSI Bench", url: "https://labs.scale.com/leaderboard/rsi-bench" },
    survey26: { label: "RSI Survey (2026)", url: "https://arxiv.org/abs/2609.11873" }
  };

  /* =========================================================================
   * SECTION 1: Seven Improvement Targets (What to Improve?)
   * ========================================================================= */
  ns.TARGETS = [
    {
      id: "model",
      num: "1.1",
      dot: "primary",
      short: { zh: "Model-level", en: "Model-level" },
      title: { zh: "1.1 Model-level Self-Improvement（模型参数层）", en: "1.1 Model-level Self-Improvement" },
      summary: {
        zh: "直接改进 LLM 的模型参数，使模型能够利用自身生成的数据、推理轨迹和反馈进行持续训练。",
        en: "Directly updates model weights so an LLM learns from self-generated data, reasoning traces, and feedback signals."
      },
      formulaHtml: 'θ<sub>t+1</sub> = <span class="rm">Train</span>(θ<sub>t</sub>, D<sub>t</sub>), &nbsp;&nbsp; D<sub>t</sub> ~ p<sub>θ<sub>t</sub></sub>',
      formulaNote: {
        zh: "训练样本或轨迹分布由当前模型参数自身采样产生",
        en: "Training data or rollouts are sampled from the current policy itself"
      },
      rows: [
        {
          name: { zh: "Self-Training", en: "Self-Training" },
          desc: { zh: "自己生成训练数据并筛选后训练自身", en: "Generate and filter synthetic training examples to fine-tune itself" },
          papers: [P.selfinstruct, P.rest, P.restem, P.lmsi]
        },
        {
          name: { zh: "Reasoning Bootstrapping", en: "Reasoning Bootstrapping" },
          desc: { zh: "采样并筛选正确的思维链推理轨迹进行迭代自举", en: "Sample, filter, and rationalize chain-of-thought traces across rounds" },
          papers: [P.star, P.quietstar, P.r1]
        },
        {
          name: { zh: "Self-Play", en: "Self-Play" },
          desc: { zh: "通过自身对弈或双角色交互持续产生学习信号", en: "Produce training signal via self-play or dual-role interaction" },
          papers: [P.alphazero, P.spin, P.azr]
        },
        {
          name: { zh: "Self-Rewarding", en: "Self-Rewarding" },
          desc: { zh: "让模型自身充当裁判生成奖励信号驱动对齐", en: "Use the model itself as judge to synthesize preference rewards" },
          papers: [P.selfreward]
        },
        {
          name: { zh: "Test-Time Learning", en: "Test-Time Learning" },
          desc: { zh: "利用测试阶段的无标注输入与自编辑指令在线更新参数", en: "Adapt weights at test time via self-consistency RL or self-edits" },
          papers: [P.ttrl, P.seal]
        },
        {
          name: { zh: "Self-Curriculum", en: "Self-Curriculum" },
          desc: { zh: "自主提出难度落在当前能力边界附近的训练任务", en: "Autonomously propose tasks near the solver's capability frontier" },
          papers: [P.rzero, P.azr]
        }
      ],
      challenge: {
        zh: "核心科学问题是：当训练数据和学习信号都来自模型自身时，新能力究竟从哪里产生？主要挑战包括 Model Collapse、错误累积、数据多样性下降、训练稳定性，以及外部可验证信号的必要性。",
        en: "The central scientific question is where genuinely new capability comes from when data and signals are self-generated. Key bottlenecks include model collapse, error compounding, diversity loss, stability, and dependence on external verifiers."
      }
    },
    {
      id: "prompt",
      num: "1.2",
      dot: "teal",
      short: { zh: "Prompt-level", en: "Prompt-level" },
      title: { zh: "1.2 Prompt-level Self-Improvement（提示词层）", en: "1.2 Prompt-level Self-Improvement" },
      summary: {
        zh: "保持模型参数冻结，通过自动搜索、反思或进化优化 Prompt、指令模板与示范样本来提升系统表现。",
        en: "Keeps weights frozen while automatically optimizing prompts, instructions, and demonstrations from task feedback."
      },
      formulaHtml: 'p<sub>t+1</sub> = U(p<sub>t</sub>, F<sub>t</sub>)',
      formulaNote: {
        zh: "Fₜ 表示当前提示词在验证任务上的自然语言或标量反馈",
        en: "Fₜ denotes scalar or natural-language feedback observed under prompt pₜ"
      },
      rows: [
        {
          name: { zh: "OPRO", en: "OPRO" },
          desc: { zh: "将历史解与评分写入元提示，把 LLM 本身作为黑盒优化器", en: "Feeds scored prompt history into a meta-prompt using the LLM as optimizer" },
          papers: [P.opro]
        },
        {
          name: { zh: "APE", en: "APE" },
          desc: { zh: "把指令生成建模为程序合成问题，自动生成并筛选人类级提示词", en: "Frames instruction generation as synthesis and scoring over candidate prompts" },
          papers: [P.ape]
        },
        {
          name: { zh: "EvoPrompt", en: "EvoPrompt" },
          desc: { zh: "结合遗传算法与差分进化，让 LLM 充当语义变异与交叉算子", en: "Pairs evolutionary algorithms with LLM semantic mutation and crossover" },
          papers: [P.evoprompt]
        },
        {
          name: { zh: "Promptbreeder", en: "Promptbreeder" },
          desc: { zh: "同时进化任务 Prompt 与负责改写的 Mutation Prompt，已触及元层自改进", en: "Jointly evolves task prompts and mutation prompts in a self-referential loop" },
          papers: [P.promptbreeder]
        },
        {
          name: { zh: "TextGrad", en: "TextGrad" },
          desc: { zh: "类比反向传播，将自然语言批评作为文本梯度回传优化复合系统", en: "Backpropagates natural-language critiques as textual gradients through compound pipelines" },
          papers: [P.textgrad]
        },
        {
          name: { zh: "GEPA", en: "GEPA" },
          desc: { zh: "融合轨迹反思与多目标 Pareto 前沿选择，样本效率大幅超越传统 RL", en: "Combines trajectory reflection with Pareto-frontier evolutionary selection" },
          papers: [P.gepa]
        }
      ],
      challenge: {
        zh: "Promptbreeder 已经触及 meta-level improvement。整体而言提示词优化路线较为成熟，但仅在固定结构里优化文本通常不足以构成完整的 RSI。",
        en: "Promptbreeder already touches meta-level evolution. Overall, prompt optimization is mature, yet optimizing text inside a fixed workflow rarely suffices for full RSI."
      }
    },
    {
      id: "memory",
      num: "1.3",
      dot: "amber",
      short: { zh: "Memory & Skill", en: "Memory & Skill" },
      title: { zh: "1.3 Memory & Skill Self-Improvement（记忆与技能层）", en: "1.3 Memory & Skill Self-Improvement" },
      summary: {
        zh: "研究智能体如何将历史交互经验转化为可持久化、可迁移、可复用的知识记忆与可执行技能，与持续学习和非参数学习密切相关。",
        en: "Studies how agents convert past trajectories into persistent, transferable memory structures and reusable executable skills."
      },
      formulaHtml: 'K<sub>t+1</sub> = <span class="rm">Consolidate</span>(K<sub>t</sub>, τ<sub>t</sub>) &nbsp;&nbsp;|&nbsp;&nbsp; <span class="rm">MemArch</span><sub>t+1</sub> = <span class="rm">Evolve</span>(<span class="rm">MemArch</span><sub>t</sub>)',
      formulaNote: {
        zh: "包含三个递进层次：经验积累、经验抽象、记忆机制自身演化",
        en: "Spans three tiers: experience accumulation, abstraction into skills, and memory-architecture evolution"
      },
      rows: [
        {
          name: { zh: "Reflexion", en: "Reflexion" },
          desc: { zh: "将失败反馈转化为自然语言反思写入情景记忆，指导后续试错", en: "Converts task failures into verbal reflections stored in episodic memory" },
          papers: [P.reflexion]
        },
        {
          name: { zh: "Voyager", en: "Voyager" },
          desc: { zh: "通过自动课程与执行验证，持续构建可复用的可执行代码技能库", en: "Builds an ever-growing library of verified executable code skills" },
          papers: [P.voyager]
        },
        {
          name: { zh: "ExpeL", en: "ExpeL" },
          desc: { zh: "从历史成功与失败轨迹中自动提炼跨任务通用的自然语言洞察", en: "Distills general natural-language insights from past trial trajectories" },
          papers: [P.expel]
        },
        {
          name: { zh: "A-MEM", en: "A-MEM" },
          desc: { zh: "借鉴卡片盒笔记法动态建立记忆关联，新记忆触发旧记忆属性演化", en: "Dynamically links and updates structured memory notes inspired by Zettelkasten" },
          papers: [P.amem]
        },
        {
          name: { zh: "ACE", en: "ACE" },
          desc: { zh: "把上下文当作不断演化的策略手册，通过增量更新避免上下文坍塌", en: "Treats contexts as evolving playbooks via incremental delta updates" },
          papers: [P.ace]
        },
        {
          name: { zh: "MemEvolve", en: "MemEvolve" },
          desc: { zh: "不只积累记忆内容，外层循环直接进化编码、检索与管理的记忆架构本身", en: "Meta-evolves the underlying memory encode, retrieve, and manage architecture itself" },
          papers: [P.memevolve]
        }
      ],
      challenge: {
        zh: "核心难点在于区分三个层次：如何积累经验（Experience Accumulation）、如何抽象成跨任务技能（Experience Abstraction），以及如何演进记忆检索与管理机制本身（Memory Evolution）而不引入噪声污染。",
        en: "Key challenges span accumulation without noise bloat, abstracting trajectories into transferable skills, and evolving the memory architecture itself without contaminating future retrieval."
      }
    },
    {
      id: "tool",
      num: "1.4",
      dot: "teal",
      short: { zh: "Tool-level", en: "Tool-level" },
      title: { zh: "1.4 Tool-level Self-Improvement（工具空间层）", en: "1.4 Tool-level Self-Improvement" },
      summary: {
        zh: "研究智能体如何自主扩展与打磨自身的动作空间 (Action Space)，而不再永远受限于人类预先编写的工具集合。",
        en: "Studies how agents autonomously expand and refine their own action space instead of staying bounded by human-supplied tools."
      },
      formulaHtml: 'T<sub>t+1</sub> = T<sub>t</sub> ∪ <span class="rm">Synthesize</span>(τ<sub>t</sub>) &nbsp;→&nbsp; <span class="rm">Verify</span> &amp; <span class="rm">Refine</span>',
      formulaNote: {
        zh: "Memory 改变智能体「知道什么」，Tool Evolution 改变智能体「能执行什么」",
        en: "Memory changes what an agent knows, while tool evolution changes what an agent can execute"
      },
      rows: [
        {
          name: { zh: "Tool Creation (工具创建)", en: "Tool Creation" },
          desc: { zh: "自主编写新函数或把公开代码仓库封装为可调用工具", en: "Autonomously write utility functions or wrap real code repositories into tools" },
          papers: [P.latm, P.creator, P.toolmaker]
        },
        {
          name: { zh: "Tool Refinement (工具打磨)", en: "Tool Refinement" },
          desc: { zh: "依据执行报错闭环诊断并迭代修复工具代码与边界条件", en: "Iteratively debug and patch tool implementations from execution errors" },
          papers: [P.toolmaker, P.creator]
        },
        {
          name: { zh: "Tool Composition (工具组合)", en: "Tool Composition" },
          desc: { zh: "把基础原子工具组合成高阶复合可执行技能", en: "Compose primitive tools into higher-order reusable executable skills" },
          papers: [P.voyager]
        },
        {
          name: { zh: "Tool Selection & Discovery", en: "Tool Selection & Discovery" },
          desc: { zh: "学习在恰当时机路由工具，并自主发现外部可用能力", en: "Learn when to invoke tools and autonomously discover external capabilities" },
          papers: [P.latm, P.toolmaker]
        }
      ],
      challenge: {
        zh: "工具层自改进需要严格的执行沙盒、依赖环境管理与单元测试回归校验，防止生成的低质量或脆弱工具拖累后续任务。",
        en: "Requires reliable execution sandboxes, dependency isolation, and unit-test gating so brittle auto-generated tools do not break downstream tasks."
      }
    },
    {
      id: "architecture",
      num: "1.5",
      dot: "violet",
      short: { zh: "Architecture", en: "Architecture" },
      title: { zh: "1.5 Architecture-level Self-Improvement（架构与脚手架层）", en: "1.5 Architecture-level Self-Improvement" },
      summary: {
        zh: "又称 Harness-level、Scaffold-level 或 Agent-level Evolution。这是当前 RSI 最核心的战场之一：在冻结基座模型的前提下，直接联合优化智能体的整体运行代码与工作流。",
        en: "Also known as Harness-level or Agent-level Evolution. Keeps the base model frozen while jointly evolving the full agent codebase, control flow, and scaffold."
      },
      formulaHtml: 'A<sub>t</sub> = (M, P<sub>t</sub>, K<sub>t</sub>, T<sub>t</sub>, W<sub>t</sub>, C<sub>t</sub>)',
      formulaNote: {
        zh: "M 基座模型，P 提示词，K 记忆，T 工具，W 工作流，C 脚手架源码",
        en: "M foundation model, P prompts, K memory, T tools, W workflow, C scaffolding code"
      },
      rows: [
        {
          name: { zh: "ADAS", en: "ADAS" },
          desc: { zh: "元智能体在图灵完备的代码空间中读取历史档案，自动编写全新 Agent 架构", en: "A meta-agent programs novel agent architectures in code space from an archive" },
          papers: [P.adas]
        },
        {
          name: { zh: "AFlow", en: "AFlow" },
          desc: { zh: "将智能体工作流表示为代码节点图，用 MCTS 结合执行反馈高效搜索", en: "Uses MCTS and execution feedback to search code-represented workflows" },
          papers: [P.aflow]
        },
        {
          name: { zh: "AgentSquare", en: "AgentSquare" },
          desc: { zh: "把 Agent 抽象为规划、推理、工具、记忆四大标准模块进行组合进化", en: "Searches and recombines standardized Planning, Reasoning, Tool, and Memory modules" },
          papers: [P.agentsquare]
        },
        {
          name: { zh: "Gödel Agent", en: "Gödel Agent" },
          desc: { zh: "允许智能体在运行时通过动态代码自省直接修改自身逻辑与控制流", en: "Enables runtime self-referential code inspection and self-patching" },
          papers: [P.godelagent]
        },
        {
          name: { zh: "Darwin Gödel Machine", en: "Darwin Gödel Machine" },
          desc: { zh: "以实证编程基准和开放式多分支进化档案驱动 Agent 源码递归自改写", en: "Drives open-ended code self-rewriting via empirical benchmarks and a branching archive" },
          papers: [P.dgm]
        },
        {
          name: { zh: "SICA", en: "SICA" },
          desc: { zh: "编程智能体直接编辑自身代码库与工具集，在软件工程基准上自主提分", en: "Coding agent edits its own source codebase and tools from benchmark feedback" },
          papers: [P.sica]
        },
        {
          name: { zh: "Huxley-Gödel Machine", en: "Huxley-Gödel Machine" },
          desc: { zh: "提出支系元生产力指标 (CMP)，按后代整体表现引导树搜索提升自改进效率", en: "Introduces Clade-Metaproductivity (CMP) to evaluate an agent by its descendants' gains" },
          papers: [P.hgm]
        },
        {
          name: { zh: "Live-SWE-agent", en: "Live-SWE-agent" },
          desc: { zh: "在真实软件任务执行过程中即时动态演进自身脚手架与专用工具", en: "Dynamically evolves its own scaffold and custom tools on the fly during task execution" },
          papers: [P.liveswe]
        }
      ],
      challenge: {
        zh: "本质上是由 LLM 驱动的、在离散程序空间中的系统优化。核心瓶颈在于高昂的沙盒评测开销、基准过拟合以及非单调的「技能污染」。",
        en: "Fundamentally LLM-driven system optimization in discrete program space. Main bottlenecks include high sandbox evaluation cost, benchmark overfitting, and non-monotonic regressions."
      }
    },
    {
      id: "evaluator",
      num: "1.6",
      dot: "crimson",
      short: { zh: "Evaluator-level", en: "Evaluator-level" },
      title: { zh: "1.6 Evaluator-level Self-Improvement（评估器层）", en: "1.6 Evaluator-level Self-Improvement" },
      summary: {
        zh: "容易被忽略却决定整个 RSI 上限的关键方向。大多数系统假设存在固定评估器 E，但若评估器本身有偏差，持续优化只会加速跑向错误目标。",
        en: "An often overlooked yet decisive direction. If the evaluator E is flawed or static, persistent self-improvement simply accelerates optimization toward the wrong proxy."
      },
      formulaHtml: 'A<sub>t+1</sub> = U(A<sub>t</sub>, E<sub>t</sub>), &nbsp;&nbsp; E<sub>t+1</sub> = V(E<sub>t</sub>, A<sub>t</sub>, F<sub>t</sub>)',
      formulaNote: {
        zh: "让评估器、批评者与评分标准随主系统同步校准与演化",
        en: "Calibrates and co-evolves evaluators, critics, and rubrics alongside the main agent"
      },
      rows: [
        {
          name: { zh: "Self-Rewarding & Meta-Rewarding", en: "Self-Rewarding & Meta-Rewarding" },
          desc: { zh: "自主生成奖励信号，并引入 Meta-Judge 评价自身的评判质量", en: "Generates own preference rewards and introduces a meta-judge to improve judging skill" },
          papers: [P.selfreward, P.metareward]
        },
        {
          name: { zh: "Verifier & Critic Learning", en: "Verifier & Critic Learning" },
          desc: { zh: "无人工标注合成数据迭代自举更强评判器，提升错误诊断与验证精度", en: "Bootstraps stronger synthetic-data judges and error-diagnosis critics" },
          papers: [P.selftaughteval, P.score]
        },
        {
          name: { zh: "Rubric & Evaluator Co-Evolution", en: "Rubric & Evaluator Co-Evolution" },
          desc: { zh: "在固定锚点约束下让智能体与评估器分阶段共演化，突破静态评测天花板", en: "Co-evolves agents and judges across epochs anchored by ground-truth checkpoints" },
          papers: [P.rqgm]
        }
      ],
      challenge: {
        zh: "核心科学问题是如何在评估器持续演化的同时避免 Reward Hacking、评测过拟合和自我确认循环（Self-Confirming Feedback Loops）。2026 年综述已将其列为独立关键方向。",
        en: "The core challenge is preventing reward hacking, evaluation overfitting, and self-confirming feedback loops when the evaluator itself changes over time."
      }
    },
    {
      id: "meta",
      num: "1.7",
      dot: "amber",
      short: { zh: "Meta-level", en: "Meta-level" },
      title: { zh: "1.7 Meta-level Recursive Self-Improvement（元算子层）", en: "1.7 Meta-level Recursive Self-Improvement" },
      summary: {
        zh: "最接近严格定义 RSI 的方向。与 1.1 至 1.6 修改具体组件不同，这里的改进目标直接包含「改进算子 U 本身」，与递归维度中的 L3 直接呼应。",
        en: "Closest to strict RSI. Rather than only updating system components (1.1–1.6), the modification target includes the improvement operator U itself, directly corresponding to L3."
      },
      formulaHtml: 'A<sub>t+1</sub> = U<sub>t</sub>(A<sub>t</sub>), &nbsp;&nbsp; U<sub>t+1</sub> = V<sub>t</sub>(U<sub>t</sub>)',
      formulaNote: {
        zh: "关键判据：改进机制本身发生持久性升级，而非重复调用固定优化器",
        en: "Defining test: the update operator itself undergoes persistent upgrades across cycles"
      },
      rows: [
        {
          name: { zh: "Gödel Machine", en: "Gödel Machine" },
          desc: { zh: "理论原型：通过形式化效用证明实现全局最优的自指代码重写", en: "Theoretical blueprint for provably optimal self-referential code rewriting" },
          papers: [P.godel]
        },
        {
          name: { zh: "STOP (Self-Taught Optimizer)", en: "STOP (Self-Taught Optimizer)" },
          desc: { zh: "用 LLM 驱动的种子优化器递归运行在自身代码上，自主发明更强的搜索策略", en: "Runs an LM-powered seed improver on itself to invent stronger search heuristics" },
          papers: [P.stop]
        },
        {
          name: { zh: "Promptbreeder", en: "Promptbreeder" },
          desc: { zh: "同步进化任务 Prompt 与负责产生变异的 Mutation Prompt", en: "Jointly evolves both task prompts and the mutation prompts generating new candidates" },
          papers: [P.promptbreeder]
        },
        {
          name: { zh: "Hyperagents", en: "Hyperagents" },
          desc: { zh: "将任务 Agent 与 Meta-Agent 合并为单一可编辑程序，直接改写元改进逻辑本身", en: "Unifies task agent and meta-agent into one self-editable program for metacognitive self-modification" },
          papers: [P.hyperagents]
        },
        {
          name: { zh: "Learned Optimizers", en: "Learned Optimizers" },
          desc: { zh: "用神经网络直接学习参数更新规则本身，取代手工设计的梯度优化器", en: "Replaces hand-designed update rules with neural optimizers learned across tasks" },
          papers: [P.velo]
        }
      ],
      challenge: {
        zh: "必须保持清醒：架构上「允许改进器修改自身」并不等于已经实证证明「改进能力随代数持续增强」。后者仍需严格的跨代控制实验验证。",
        en: "Allowing an improver to edit its own code does not automatically prove its improvement capability keeps accelerating. Independent empirical proof remains required."
      }
    }
  ];

  /* =========================================================================
   * SECTION 2: Seven Solution Mechanisms & Combinatorial Recipes
   * ========================================================================= */
  ns.MECHANISMS = [
    {
      id: "reflection",
      num: "01",
      title: { zh: "Reflection-based Optimization（反思驱动优化）", en: "Reflection-based Optimization" },
      desc: {
        zh: "根据失败轨迹生成结构化自然语言批评与归因，再依据反馈定向改写提示词或代码。",
        en: "Generates natural-language critiques from failed trajectories and applies directed edits."
      },
      optView: { zh: "利用结构化语言反馈构造离散更新方向", en: "Constructs semantic update directions from structured feedback" },
      papers: [P.selfrefine, P.reflexion, P.textgrad, P.gepa]
    },
    {
      id: "evolution",
      num: "02",
      title: { zh: "Evolutionary Optimization（进化档案优化）", en: "Evolutionary Optimization" },
      desc: {
        zh: "维护多样化候选种群或开放式档案库，通过变异、选择与新颖度探索跨越局部最优。",
        en: "Maintains diverse candidate populations or archives via mutation, selection, and stepping stones."
      },
      optView: { zh: "基于种群的黑盒优化 (Population-based BBO)", en: "Population-based black-box optimization" },
      papers: [P.promptbreeder, P.funsearch, P.dgm, P.alphaevolve, P.shinkaevolve]
    },
    {
      id: "search",
      num: "03",
      title: { zh: "Search-based Optimization（结构化树搜索）", en: "Search-based Optimization" },
      desc: {
        zh: "将智能体架构或工作流形式化为组合搜索空间，利用 MCTS、束搜索或代理预测器寻优。",
        en: "Formulates agent design as a combinatorial space explored via MCTS, beam search, or surrogates."
      },
      optView: { zh: "序列化组合搜索 (Sequential Combinatorial Search)", en: "Sequential combinatorial search" },
      papers: [P.aflow, P.agentsquare, P.hgm]
    },
    {
      id: "learning",
      num: "04",
      title: { zh: "Learning-based Optimization（参数与策略学习）", en: "Learning-based Optimization" },
      desc: {
        zh: "利用 SFT、强化学习、偏好优化或学习型优化器直接更新模型权重或元改进策略。",
        en: "Updates weights or improvement policies via SFT, RL, preference optimization, or learned optimizers."
      },
      optView: { zh: "学习改进策略或优化器本身 (Meta / Policy Learning)", en: "Learning an improvement policy or optimizer directly" },
      papers: [P.star, P.rest, P.selfreward, P.azr, P.seal, P.velo]
    },
    {
      id: "experience",
      num: "05",
      title: { zh: "Experience-based Optimization（经验沉淀与复用）", en: "Experience-based Optimization" },
      desc: {
        zh: "不改权重，将试错轨迹抽象为持久化记忆网络、规则手册或可调用代码技能库。",
        en: "Distills trajectories into persistent memory graphs, evolving playbooks, or executable skill libraries."
      },
      optView: { zh: "历史依赖型非参数适应 (History-Dependent Adaptation)", en: "History-dependent non-parametric adaptation" },
      papers: [P.voyager, P.expel, P.amem, P.ace, P.memevolve]
    },
    {
      id: "program",
      num: "06",
      title: { zh: "Program Synthesis & Self-Rewriting（程序合成与自改写）", en: "Program Synthesis & Self-Rewriting" },
      desc: {
        zh: "利用编程语言的图灵完备性，让 LLM 直接生成、补丁修复或动态改写自身可执行源码。",
        en: "Leverages Turing-complete code space so LLMs synthesize or directly patch executable agent source code."
      },
      optView: { zh: "离散程序空间优化 (Discrete Program-Space Optimization)", en: "Discrete program-space optimization" },
      papers: [P.stop, P.adas, P.godelagent, P.sica, P.liveswe]
    },
    {
      id: "coevolution",
      num: "07",
      title: { zh: "Multi-Agent Co-Evolution（多角色协同演化）", en: "Multi-Agent Co-Evolution" },
      desc: {
        zh: "让解题者、出题者、评估裁判与元改进器构成多角色动态博弈，协同抬升能力边界。",
        en: "Couples solvers, challengers, evaluators, and meta-agents so co-evolving roles push frontiers upward."
      },
      optView: { zh: "非平稳多主体博弈与元优化 (Co-Evolutionary / Meta-Opt)", en: "Non-stationary multi-agent game & meta-optimization" },
      papers: [P.poet, P.rzero, P.azr, P.hyperagents, P.rqgm]
    }
  ];

  // Clickable recipes proving the 7 mechanisms compose cleanly & mapping onto the optimization loop
  ns.SYSTEM_RECIPES = [
    {
      id: "dgm",
      name: "Darwin Gödel Machine",
      mechanisms: ["evolution", "program"],
      loopNodes: ["candidate", "evaluator", "updater"],
      loopArcs: [],
      note: {
        zh: "组合「进化档案优化 + 程序自改写」：基于编程基准评估结果，在开放式多分支代码档案中迭代改写 Agent 源码。",
        en: "Combines Evolutionary Optimization + Program Self-Rewriting over an open-ended archive of coding agents."
      }
    },
    {
      id: "promptbreeder",
      name: "Promptbreeder",
      mechanisms: ["evolution", "reflection"],
      loopNodes: ["candidate", "updater"],
      loopArcs: ["meta"],
      note: {
        zh: "组合「进化优化 + 元层提示变异」：同时进化任务提示词 aₜ 与负责变异的算子提示词 Uₜ 本身。",
        en: "Combines Evolutionary Optimization with reflective meta-mutation of both task prompt aₜ and mutation operator Uₜ."
      }
    },
    {
      id: "hyperagents",
      name: "Hyperagents",
      mechanisms: ["evolution", "program", "coevolution"],
      loopNodes: ["candidate", "updater"],
      loopArcs: ["meta"],
      note: {
        zh: "组合「进化档案 + 程序自改写 + 角色共演化」：将任务 Agent 与元改进逻辑 Uₜ 统一为同一可自编辑程序。",
        en: "Combines Evolutionary Archive + Self-Rewriting + Co-Evolution by merging task and meta agents into one editable program."
      }
    },
    {
      id: "azr",
      name: "Absolute Zero",
      mechanisms: ["learning", "coevolution"],
      loopNodes: ["candidate", "rollout", "updater"],
      loopArcs: ["curriculum"],
      note: {
        zh: "组合「强化学习 + 自博弈课程」：单模型同时充当出题者（演化任务分布 Dₜ）与解题者，零外部数据训练。",
        en: "Combines RL + Self-Play Curriculum between shared Proposer (evolving tasks Dₜ) and Solver roles with zero external data."
      }
    },
    {
      id: "rqgm",
      name: "Red Queen Gödel Machine",
      mechanisms: ["evolution", "program", "coevolution"],
      loopNodes: ["candidate", "evaluator", "updater"],
      loopArcs: ["eval"],
      note: {
        zh: "组合「进化搜索 + 程序改写 + 评估器共演化」：在锚点约束下让代码智能体 aₜ 与评估器 Eₜ 分阶段协同演化。",
        en: "Combines Evolution + Program Rewriting + Evaluator Co-Evolution across anchored epochs updating both aₜ and Eₜ."
      }
    },
    {
      id: "gepa",
      name: "GEPA",
      mechanisms: ["reflection", "evolution"],
      loopNodes: ["candidate", "rollout", "evaluator", "updater"],
      loopArcs: [],
      note: {
        zh: "组合「轨迹自然语言反思 + Pareto 进化选择」：从执行轨迹与反馈中提炼改进方向，高效搜索复合系统提示词。",
        en: "Combines Reflection-based critique on execution rollouts + Pareto-frontier Evolutionary selection."
      }
    }
  ];

  /* =========================================================================
   * SECTION 3: Five Recursiveness Levels (L0 - L4)
   * ========================================================================= */
  ns.LEVELS = [
    {
      id: "L0",
      code: "L0",
      label: { zh: "输出修正", en: "Self-Refinement" },
      name: { zh: "Self-Refinement（输出修正）", en: "Self-Refinement" },
      short: { zh: "改进当前任务输出", en: "Improves current task output" },
      changes: {
        zh: "仅修改当前上下文中的草稿文本或单次推理路径，任务结束即归零，无跨任务持久状态。",
        en: "Modifies only the current in-context draft or rollout; resets completely once the task finishes."
      },
      agentAnchors: [P.selfrefine],
      modelAnchors: [P.cannotselfcorrect],
      status: {
        zh: "高度成熟。研究表明缺乏外部验证反馈的纯内在修正很容易在复杂推理上失效。",
        en: "Well-understood. Intrinsic refinement without external verifiers frequently degrades complex reasoning."
      }
    },
    {
      id: "L1",
      code: "L1",
      label: { zh: "持久自改进", en: "Persistent SI" },
      name: { zh: "Persistent Self-Improvement（持久自改进）", en: "Persistent Self-Improvement" },
      short: { zh: "跨任务积累经验、权重或技能", en: "Accumulates persistent capability across tasks" },
      changes: {
        zh: "通过记忆库、技能库或迭代自训练持续提升未来任务表现，但改进脚本、提示或架构本身固定。",
        en: "Builds persistent memory, skills, or fine-tuned weights across tasks while the improvement pipeline stays fixed."
      },
      agentAnchors: [P.reflexion, P.voyager, P.expel, P.ace],
      modelAnchors: [P.star, P.rest, P.restem, P.spin, P.ttrl],
      status: {
        zh: "当前工业界与学术界成果最丰富的区间，在代码、数学与可验证任务中已有稳定收益。",
        en: "Most mature active regime today with consistent empirical gains in math, coding, and verifiable domains."
      }
    },
    {
      id: "L2",
      code: "L2",
      label: { zh: "结构自改写", en: "Structural SI" },
      name: { zh: "Structural Self-Improvement（结构自改写）", en: "Structural Self-Improvement" },
      short: { zh: "修改自身源码、工作流或双角色课程", en: "Rewrites own code, scaffold, or dual-role curriculum" },
      changes: {
        zh: "直接改写系统代码结构、工具链、控制流或同步演进自出题与自解题能力，突破固定脚手架限制。",
        en: "Directly alters agent source code, workflows, tools, or co-evolves task curricula alongside the solver."
      },
      agentAnchors: [P.adas, P.godelagent, P.dgm, P.sica, P.hgm, P.liveswe],
      modelAnchors: [P.azr, P.rzero, P.selfreward],
      status: {
        zh: "2025 至 2026 年最活跃的突破前沿，已在软件工程与算法发现基准上验证了受控闭环。",
        en: "Hottest frontier of 2025–2026 with verified bounded loops across software engineering and algorithm discovery."
      }
    },
    {
      id: "L3",
      code: "L3",
      label: { zh: "元改进演化", en: "Meta SI" },
      name: { zh: "Meta Self-Improvement（元改进能力演化）", en: "Meta Self-Improvement" },
      short: { zh: "改进负责自我改进的机制本身", en: "Improves the self-improvement operator itself" },
      changes: {
        zh: "不仅修改执行任务的系统，还把变异策略、记忆架构、评估裁判或元搜索逻辑纳入可改写范围。",
        en: "Brings mutation operators, memory architectures, judges, or meta-agent search logic inside the editable boundary."
      },
      agentAnchors: [P.stop, P.promptbreeder, P.memevolve, P.hyperagents, P.rqgm],
      modelAnchors: [P.seal, P.metareward, P.velo],
      status: {
        zh: "已在受限沙盒环境中展示出可行机制，但尚缺乏跨多代持续加速的强实证。",
        en: "Demonstrated in constrained sandboxes, yet sustained multi-generation acceleration remains under investigation."
      }
    },
    {
      id: "L4",
      code: "L4",
      label: { zh: "通用持续 RSI", en: "General RSI" },
      name: { zh: "General RSI（通用持续递归自改进）", en: "General RSI" },
      short: { zh: "跨组件、跨任务的开放式持续递归改进", en: "Open-ended cross-component recursive self-improvement" },
      changes: {
        zh: "在开放现实环境中跨权重、脚手架、数据、评估器与训练流程持续联合自我升级，且泛化能力持续外推。",
        en: "Sustained joint self-improvement across weights, harnesses, data, evaluators, and trainers in open-ended settings."
      },
      agentAnchors: [P.godel, P.aiga],
      modelAnchors: [P.rsibench, P.rsibenchdata],
      status: {
        zh: "尚未得到充分验证。2026 年的 RSI Bench 等评测显示前沿智能体在长程科研判断与防退化上仍有显著缺口。",
        en: "Not yet substantiated. 2026 benchmarks like RSI Bench show wide gaps in long-horizon judgment and non-regressive progress."
      }
    }
  ];

  /* =========================================================================
   * SECTION 3B: Interactive 2D Quadrant Map (Autonomy x Recursiveness)
   * x: operational autonomy (0-100), y: recursion level (0-4)
   * ========================================================================= */
  ns.QUADRANT_POINTS = [
    {
      id: "selfrefine",
      x: 20,
      y: 0.15,
      anchor: "end-right",
      tone: "muted",
      label: { zh: "Self-Refine", en: "Self-Refine" },
      zone: { zh: "交互式单次修正 (L0)", en: "Interactive Output Refinement (L0)" },
      desc: {
        zh: "由用户逐次触发的上下文自检，仅改写当前输出文本，任务结束后不保留持久改进。",
        en: "User-prompted in-context critique that edits one response and resets once the task ends."
      },
      papers: [P.selfrefine]
    },
    {
      id: "autoscript",
      x: 86,
      y: 1.0,
      anchor: "left",
      tone: "muted",
      label: { zh: "7×24 自动调优脚本", en: "24/7 Auto-Tuning Script" },
      zone: { zh: "高自治、低递归 (L1)", en: "High Autonomy, Low Recursion (L1)" },
      desc: {
        zh: "全自动无人值守运行，运行自治度极高，但由于更新规则与算法完全写死，依然停留在迭代式 Self-Improvement。",
        en: "Runs unattended around the clock with high operational autonomy, yet its fixed optimization script keeps it at iterative Self-Improvement (L1)."
      },
      papers: []
    },
    {
      id: "voyager",
      x: 52,
      y: 1.25,
      anchor: "right",
      tone: "primary",
      label: { zh: "STaR / Voyager", en: "STaR / Voyager" },
      zone: { zh: "持久技能与权重积累 (L1)", en: "Persistent Skill & Weight Gains (L1)" },
      desc: {
        zh: "跨任务持续沉淀可执行技能库或微调模型权重，能力稳定累积，但生成改进的流程保持固定。",
        en: "Accumulates reusable skills or fine-tuned weights across tasks while keeping the improvement pipeline static."
      },
      papers: [P.star, P.voyager, P.reflexion]
    },
    {
      id: "dgm",
      x: 33,
      y: 2.35,
      anchor: "left",
      tone: "primary",
      label: { zh: "Darwin Gödel Machine", en: "Darwin Gödel Machine" },
      zone: { zh: "受控自治、结构自改写 (L2)", en: "Gated Autonomy, Structural Rewrite (L2)" },
      desc: {
        zh: "每次源码修改都受沙盒与编程基准门控，自治边界严格受限，但系统已能开放式改写自身代码结构。",
        en: "Strictly sandboxed and benchmark-gated, yet capable of open-ended rewriting of its own agent source code."
      },
      papers: [P.dgm, P.sica]
    },
    {
      id: "azr",
      x: 72,
      y: 2.15,
      anchor: "right",
      tone: "primary",
      label: { zh: "Absolute Zero", en: "Absolute Zero" },
      zone: { zh: "自主自博弈课程演化 (L2)", en: "Autonomous Self-Play Curriculum (L2)" },
      desc: {
        zh: "无需人类数据，单模型自主出题并利用代码执行器闭环验证解题，实现了高自治下的课程与能力协同演进。",
        en: "Proposes and solves verified coding tasks with zero external data, co-evolving its curriculum autonomously."
      },
      papers: [P.azr, P.rzero]
    },
    {
      id: "stop",
      x: 27,
      y: 3.05,
      anchor: "right",
      tone: "amber",
      label: { zh: "STOP / Promptbreeder", en: "STOP / Promptbreeder" },
      zone: { zh: "受控自治、元算子改写 (L3)", en: "Gated Autonomy, Meta-Recursion (L3)" },
      desc: {
        zh: "运行在人类设定的实验沙盒内（中低自治），却直接把优化程序或变异策略纳入可改写边界，属于典型的高递归机制。",
        en: "Operates inside human-bounded sandboxes while directly rewriting its own optimizer or mutation prompt (L3)."
      },
      papers: [P.stop, P.promptbreeder]
    },
    {
      id: "hyperagents",
      x: 66,
      y: 3.25,
      anchor: "right",
      tone: "amber",
      label: { zh: "Hyperagents / RQGM", en: "Hyperagents / RQGM" },
      zone: { zh: "前沿元改进共演化 (L3)", en: "Frontier Meta Co-Evolution (L3)" },
      desc: {
        zh: "将任务主体与元改进器或评估裁判纳入联合演化档案，向更高自治与元级递归的交汇区推进。",
        en: "Co-evolves task agents alongside meta-improvers or evaluators inside open-ended archives."
      },
      papers: [P.hyperagents, P.rqgm]
    },
    {
      id: "godel",
      x: 91,
      y: 3.92,
      anchor: "left",
      tone: "target",
      label: { zh: "General RSI (理论目标)", en: "General RSI (Target)" },
      zone: { zh: "开放式通用递归自改进 (L4)", en: "Open-Ended General RSI (L4)" },
      desc: {
        zh: "跨权重、脚手架、数据与评估器持续联合升级的理论终极目标，目前在长程科研判断与防退化上尚未实现。",
        en: "Theoretical north star combining open-ended autonomy with verified cross-component recursive upgrading, which remains unattained."
      },
      papers: [P.godel, P.rsibench]
    }
  ];

  /* =========================================================================
   * SECTION 4A: Ten Core Open Scientific Problems (Grouped into 3 Pillars)
   * ========================================================================= */
  ns.PROBLEM_GROUPS = [
    {
      id: "opt",
      dot: "primary",
      title: { zh: "优化动力学与信用分配", en: "Optimization Dynamics & Credit Assignment" }
    },
    {
      id: "evo",
      dot: "teal",
      title: { zh: "泛化能力与跨组件共演化", en: "Generalization & Cross-Component Evolution" }
    },
    {
      id: "safe",
      dot: "amber",
      title: { zh: "评估可靠性、持续记忆与安全边界", en: "Evaluator Grounding, Continuity & Safety" }
    }
  ];

  ns.PROBLEMS = [
    {
      num: "01",
      group: "opt",
      dir: "Improvement Dynamics",
      q: { zh: "自我改进过程的性能如何随迭代演化，何时饱和、振荡或发散？", en: "How does capability evolve across iterations, and when does it saturate, oscillate, or diverge?" },
      rel: "Optimization, Learning Dynamics"
    },
    {
      num: "02",
      group: "opt",
      dir: "Improvement Efficiency",
      q: { zh: "如何以更少的沙盒评估次数与 Token 开销换取更大的有效提升？", en: "How can systems extract larger capability gains per evaluation call and token budget?" },
      rel: "Zeroth-Order & Black-Box Optimization"
    },
    {
      num: "03",
      group: "opt",
      dir: "Credit Assignment",
      q: { zh: "在包含模型、提示、记忆、工具与工作流的多组件系统中，究竟应该修改哪个组件？", en: "Across model, prompts, memory, tools, and workflows, which component actually caused success or failure?" },
      rel: "RL, Causal Inference"
    },
    {
      num: "04",
      group: "opt",
      dir: "Meta-Optimization",
      q: { zh: "如何学习或演化出真正更好的自我改进策略，而非偶然过拟合？", en: "How do we learn genuinely superior self-improvement operators rather than overfitting one task suite?" },
      rel: "Meta-Learning"
    },
    {
      num: "05",
      group: "evo",
      dir: "Generalization",
      q: { zh: "在一组基准或沙盒任务上获得的自改进，能否可靠迁移到未见过的新任务与新领域？", en: "Do self-modifications validated on one benchmark transfer reliably to unseen tasks and domains?" },
      rel: "Transfer Learning"
    },
    {
      num: "06",
      group: "evo",
      dir: "Open-Ended Evolution",
      q: { zh: "如何避免搜索停滞、陷入局部最优以及多样性坍塌？", en: "How do we avoid search stagnation, local traps, and behavioral diversity collapse?" },
      rel: "Evolutionary Computation, Quality-Diversity"
    },
    {
      num: "07",
      group: "evo",
      dir: "Co-Optimization",
      q: { zh: "如何打通模型权重、脚手架代码、训练数据与训练算法的跨组件联合优化？", en: "How can weights, agent harnesses, training data, and trainers be jointly co-optimized?" },
      rel: "Joint Optimization, Systems ML"
    },
    {
      num: "08",
      group: "safe",
      dir: "Evaluator Co-Evolution",
      q: { zh: "当评估器随系统一起演化时，如何保证评判信号依然可靠、不漂移？", en: "How do we keep co-evolving evaluators grounded and immune to self-confirming drift?" },
      rel: "Alignment, Reward Learning"
    },
    {
      num: "09",
      group: "safe",
      dir: "Continual Improvement",
      q: { zh: "如何在长期持续自修改中避免遗忘已有技能或引入非单调退化（Skill Contamination）？", en: "How do we prevent catastrophic forgetting and non-monotonic skill contamination over long horizons?" },
      rel: "Continual Learning"
    },
    {
      num: "10",
      group: "safe",
      dir: "RSI Safety",
      q: { zh: "如何对系统的自我修改进行形式验证、权限隔离、行为约束与安全回滚？", en: "How do we verify, sandbox, constrain, and safely roll back autonomous self-modifications?" },
      rel: "AI Safety, Formal Verification"
    }
  ];

  /* =========================================================================
   * SECTION 4B: Complete Verified RSI Literature Index (55 Works, 1965-2026)
   * target: model | prompt | memory | tool | architecture | evaluator | meta | survey
   * tier:   milestone (★) | impact (◆) | notable
   * level:  L0 | L1 | L2 | L3 | L4
   * ========================================================================= */
  ns.PAPERS = [
    {
      year: "1965", target: "meta", tier: "milestone", level: "L4",
      title: { zh: "超智能机与智能爆炸设想", en: "Speculations Concerning the First Ultraintelligent Machine" },
      authors: "I. J. Good",
      desc: { zh: "首次提出机器设计更聪明机器触发递归能力放大的思想实验，奠定 RSI 概念起点。", en: "Conceptual origin of RSI framing a machine that designs even smarter machines." },
      links: [{ label: "DOI", url: P.good1965.url }]
    },
    {
      year: "2003/06", target: "meta", tier: "milestone", level: "L3",
      title: { zh: "Gödel Machine", en: "Gödel Machines: Self-Referential Universal Problem Solvers" },
      authors: "Jürgen Schmidhuber",
      desc: { zh: "给出首个形式化自指求解器框架：定理证明器严格证明期望效用递增后才执行自改写。", en: "First formal self-referential solver rewriting any code once higher expected utility is proved." },
      links: [{ label: "arXiv:cs/0309048", url: P.godel.url }]
    },
    {
      year: "2017", target: "model", tier: "milestone", level: "L1",
      title: { zh: "AlphaZero", en: "AlphaZero: Mastering Chess and Shogi by Self-Play" },
      authors: "David Silver et al. (DeepMind)",
      desc: { zh: "在完全信息封闭规则下从零纯自博弈超越人类，奠定可验证规则驱动自改进的典范。", en: "Zero-data self-play RL surpassing human play under exact rules." },
      links: [{ label: "arXiv:1712.01815", url: P.alphazero.url }]
    },
    {
      year: "2019", target: "meta", tier: "impact", level: "L2",
      title: { zh: "POET: 环境与智能体开放式协同进化", en: "POET: Paired Open-Ended Trailblazer" },
      authors: "Rui Wang, Joel Lehman, Jeff Clune, Kenneth O. Stanley",
      desc: { zh: "让环境难度与求解策略成对协同进化并跨任务迁移踩脚石，启发开放式课程演进。", en: "Co-evolves environments and paired agents with cross-environment stepping-stone transfer." },
      links: [{ label: "arXiv:1901.01753", url: P.poet.url }]
    },
    {
      year: "2019", target: "meta", tier: "milestone", level: "L3",
      title: { zh: "AI-GAs: 生成 AI 的算法范式", en: "AI-GAs: AI-Generating Algorithms" },
      authors: "Jeff Clune",
      desc: { zh: "提出元学习架构、元学习算法与自动生成环境三大支柱，直接孕育 ADAS 与 DGM。", en: "Articulated the three-pillar AI-generating algorithm vision inspiring ADAS and DGM." },
      links: [{ label: "arXiv:1905.10985", url: P.aiga.url }]
    },
    {
      year: "2022", target: "model", tier: "milestone", level: "L1",
      title: { zh: "STaR: 思维链推理自举", en: "STaR: Bootstrapping Reasoning With Reasoning" },
      authors: "Eric Zelikman et al. (Stanford)",
      desc: { zh: "开启 LLM 推理自举范式：采样思维链、答案筛选、错题反推合理化并逐轮微调。", en: "Bootstraps LLM reasoning by filtering and rationalizing self-generated chain-of-thought traces." },
      links: [{ label: "arXiv:2203.14465", url: P.star.url }]
    },
    {
      year: "2022", target: "model", tier: "impact", level: "L1",
      title: { zh: "Large Language Models Can Self-Improve (LMSI)", en: "Large Language Models Can Self-Improve" },
      authors: "Jiaxin Huang et al. (Google)",
      desc: { zh: "利用多数投票自一致性在无标注问题集上筛选高置信思维链微调自身。", en: "Self-trains on unlabeled prompts using high-confidence self-consistency rationales." },
      links: [{ label: "arXiv:2210.11610", url: P.lmsi.url }]
    },
    {
      year: "2022", target: "prompt", tier: "impact", level: "L1",
      title: { zh: "APE: 自动指令工程师", en: "APE: Large Language Models Are Human-Level Prompt Engineers" },
      authors: "Yongchao Zhou et al.",
      desc: { zh: "将指令生成视为程序合成与打分筛选问题，自动生成达到人类专家水准的 Prompt。", en: "Frames automatic prompt generation as candidate synthesis and score-based selection." },
      links: [{ label: "arXiv:2211.01910", url: P.ape.url }]
    },
    {
      year: "2022", target: "meta", tier: "impact", level: "L3",
      title: { zh: "VeLO: 规模化学习型优化器", en: "VeLO: Training Versatile Learned Optimizers by Scaling Up" },
      authors: "Luke Metz et al. (Google Research)",
      desc: { zh: "直接用元学习训练神经网络作为参数更新规则本身，零超参泛化到未见过的模型架构。", en: "Meta-learns neural parameter update rules that generalize to unseen architectures without tuning." },
      links: [{ label: "arXiv:2211.09760", url: P.velo.url }]
    },
    {
      year: "2022", target: "model", tier: "impact", level: "L1",
      title: { zh: "Self-Instruct: 自生成指令对齐", en: "Self-Instruct: Aligning LMs with Self-Generated Instructions" },
      authors: "Yizhong Wang et al. (UW / AI2)",
      desc: { zh: "从少量种子任务出发，由 LLM 自主生成、过滤指令微调数据并训练自身。", en: "Bootstraps instruction-following models from self-generated and filtered synthetic task data." },
      links: [{ label: "arXiv:2212.10560", url: P.selfinstruct.url }]
    },
    {
      year: "2023", target: "memory", tier: "impact", level: "L1",
      title: { zh: "Reflexion: 语言反思情景记忆", en: "Reflexion: Language Agents with Verbal RL" },
      authors: "Noah Shinn et al.",
      desc: { zh: "把任务失败信号压缩为语言反思存入情景记忆，无需更新权重即可跨轮次纠错。", en: "Converts environment failures into verbal reflections stored in episodic memory across trials." },
      links: [{ label: "arXiv:2303.11366", url: P.reflexion.url }]
    },
    {
      year: "2023", target: "prompt", tier: "impact", level: "L0",
      title: { zh: "Self-Refine: 推理期自我反馈迭代", en: "Self-Refine: Iterative Refinement with Self-Feedback" },
      authors: "Aman Madaan et al.",
      desc: { zh: "提出单模型「生成、批评、重写」推理期循环，成为区分 L0 修正与持久自改进的参照。", en: "Canonical L0 inference-time generate-critique-refine loop with no persistent state update." },
      links: [{ label: "arXiv:2303.17651", url: P.selfrefine.url }]
    },
    {
      year: "2023", target: "tool", tier: "notable", level: "L1",
      title: { zh: "CREATOR: 解耦抽象造工具与具体执行", en: "CREATOR: Tool Creation for Disentangling Reasoning" },
      authors: "Cheng Qian et al.",
      desc: { zh: "让大模型先为特定问题域编写专用代码工具并验证，再调用工具完成精确推理。", en: "Disentangles abstract code-tool synthesis from concrete execution on math and tabular tasks." },
      links: [{ label: "arXiv:2305.14318", url: P.creator.url }]
    },
    {
      year: "2023", target: "memory", tier: "impact", level: "L1",
      title: { zh: "Voyager: 可执行代码技能库持续演化", en: "Voyager: An Open-Ended Embodied Agent with LLMs" },
      authors: "Guanzhi Wang et al. (NVIDIA / Caltech)",
      desc: { zh: "融合自动课程、执行验证与不断生长的代码技能库，实现非参数终身技能积累。", en: "Combines an automatic curriculum with an ever-growing library of execution-verified code skills." },
      links: [{ label: "arXiv:2305.16291", url: P.voyager.url }]
    },
    {
      year: "2023", target: "tool", tier: "impact", level: "L1",
      title: { zh: "LATM: 大语言模型作为工具制造者", en: "LATM: Large Language Models as Tool Makers" },
      authors: "Tianle Cai et al. (Princeton / Google)",
      desc: { zh: "提出「强模型造工具、轻量模型用工具」闭环，把可复用 Python 工具缓存沉淀为新能力。", en: "Splits tool-making and tool-using so verified generated Python tools permanently expand action space." },
      links: [{ label: "arXiv:2305.17126", url: P.latm.url }]
    },
    {
      year: "2023", target: "model", tier: "impact", level: "L1",
      title: { zh: "ReST: 强化自训练框架", en: "Reinforced Self-Training (ReST) for Language Modeling" },
      authors: "Caglar Gulcehre et al. (Google DeepMind)",
      desc: { zh: "构建外层数据采样增长 (Grow) 与内层离线强化学习 (Improve) 的交替自训练范式。", en: "Alternates offline rollout generation (Grow) and filtered RL policy updates (Improve)." },
      links: [{ label: "arXiv:2308.08998", url: P.rest.url }]
    },
    {
      year: "2023", target: "memory", tier: "notable", level: "L1",
      title: { zh: "ExpeL: 从历史轨迹提取通用经验", en: "ExpeL: LLM Agents Are Experiential Learners" },
      authors: "Andrew Zhao et al. (Tsinghua)",
      desc: { zh: "从试错轨迹池中自动归纳自然语言规则洞察，在推理期与检索示范协同增强决策。", en: "Extracts general natural-language insights from trial pools for non-parametric experiential learning." },
      links: [{ label: "arXiv:2308.10144", url: P.expel.url }]
    },
    {
      year: "2023", target: "prompt", tier: "notable", level: "L1",
      title: { zh: "OPRO: 大语言模型作为优化器", en: "OPRO: Large Language Models as Optimizers" },
      authors: "Chengrun Yang et al. (Google DeepMind)",
      desc: { zh: "把历史候选与目标得分轨迹放入元提示，让 LLM 直接在自然语言空间提出更优解。", en: "Uses LLMs as gradient-free optimizers guided by scored solution trajectories in a meta-prompt." },
      links: [{ label: "arXiv:2309.03409", url: P.opro.url }]
    },
    {
      year: "2023", target: "prompt", tier: "notable", level: "L1",
      title: { zh: "EvoPrompt: 进化算法与 LLM 提示优化", en: "EvoPrompt: Connecting LLMs with Evolutionary Algorithms" },
      authors: "Qingyan Guo et al. (Tsinghua / MSRA)",
      desc: { zh: "将离散提示优化与遗传/差分进化结合，用 LLM 充当语义连贯的变异与交叉算子。", en: "Uses LLMs as semantic mutation and crossover operators inside classical evolutionary search." },
      links: [{ label: "arXiv:2309.08532", url: P.evoprompt.url }]
    },
    {
      year: "2023", target: "meta", tier: "milestone", level: "L3",
      title: { zh: "Promptbreeder: 自指提示进化", en: "Promptbreeder: Self-Referential Self-Improvement Via Prompt Evolution" },
      authors: "Chrisantha Fernando et al. (Google DeepMind)",
      desc: { zh: "同时进化任务 Prompt 与负责产生变异的 Mutation Prompt，开启大模型元层自指进化先河。", en: "Simultaneously evolves task prompts and mutation prompts, pioneering LLM self-referential evolution." },
      links: [{ label: "arXiv:2309.16797", url: P.promptbreeder.url }]
    },
    {
      year: "2023", target: "survey", tier: "milestone", level: "L0",
      title: { zh: "大语言模型尚无法纯靠内在自我纠错", en: "Large Language Models Cannot Self-Correct Reasoning Yet" },
      authors: "Jie Huang et al. (UIUC / Google DeepMind, ICLR 2024)",
      desc: { zh: "严格实验揭示无外部反馈的纯内在自纠错往往会改错正确推理，奠定外部验证锚点的核心地位。", en: "Pivotal critique proving ungrounded intrinsic self-correction degrades reasoning accuracy." },
      links: [{ label: "arXiv:2310.01798", url: P.cannotselfcorrect.url }]
    },
    {
      year: "2023", target: "meta", tier: "milestone", level: "L3",
      title: { zh: "STOP: 自举代码优化器", en: "STOP: Self-Taught Optimizer for Recursively Self-Improving Code" },
      authors: "Eric Zelikman et al. (Stanford / Microsoft, COLM 2024)",
      desc: { zh: "让种子优化程序递归作用于自身源码，在冻结模型权重下自主发明更强的代码搜索策略。", en: "Applies a seed LM-infused optimizer recursively to its own code to invent better optimization strategies." },
      links: [{ label: "arXiv:2310.02304", url: P.stop.url }]
    },
    {
      year: "2023", target: "architecture", tier: "milestone", level: "L1",
      title: { zh: "FunSearch: 大模型进化程序发现 (Nature)", en: "FunSearch: Mathematical Discoveries from Program Search" },
      authors: "Bernardino Romera-Paredes et al. (Google DeepMind)",
      desc: { zh: "结合代码 LLM、岛屿进化数据库与精确程序评估器，在组合数学中发现超越人类纪录的新构造。", en: "Paired LLM program mutation with exact evaluators to achieve novel mathematical discoveries." },
      links: [{ label: "Nature (2023)", url: P.funsearch.url }]
    },
    {
      year: "2023", target: "model", tier: "impact", level: "L1",
      title: { zh: "ReST^EM: 超越人类数据的规模化自训练", en: "Beyond Human Data: Scaling Self-Training (ReST^EM)" },
      authors: "Avi Singh et al. (Google DeepMind)",
      desc: { zh: "在可验证数学与代码任务上验证了 EM 式迭代自训练比单纯扩充人工标注更具扩展性。", en: "Showed verifiable EM self-training scales more efficiently than human-annotated data on math and code." },
      links: [{ label: "arXiv:2312.06585", url: P.restem.url }]
    },
    {
      year: "2024", target: "model", tier: "impact", level: "L1",
      title: { zh: "SPIN: 自博弈微调弱模型变强模型", en: "SPIN: Self-Play Fine-Tuning Converts Weak to Strong LLMs" },
      authors: "Zixiang Chen et al. (UCLA)",
      desc: { zh: "通过让当前模型不断区分自身历史生成与示范数据实现博弈自提升，无需新增人工偏好标注。", en: "Uses game-theoretic self-play distinguishing past synthetic outputs from demonstrations." },
      links: [{ label: "arXiv:2401.01335", url: P.spin.url }]
    },
    {
      year: "2024", target: "evaluator", tier: "milestone", level: "L2",
      title: { zh: "Self-Rewarding Language Models", en: "Self-Rewarding Language Models" },
      authors: "Weizhe Yuan et al. (Meta AI / NYU)",
      desc: { zh: "让同一模型同时作为策略生成器与奖励裁判迭代 DPO，开启策略与评估器同步演化路线。", en: "Trains one model to act as both generator and judge across iterative DPO rounds." },
      links: [{ label: "arXiv:2401.10020", url: P.selfreward.url }]
    },
    {
      year: "2024", target: "model", tier: "notable", level: "L1",
      title: { zh: "Quiet-STaR: 通用文本隐式思考自举", en: "Quiet-STaR: LMs Teach Themselves to Think Before Speaking" },
      authors: "Eric Zelikman et al. (Stanford)",
      desc: { zh: "将 STaR 扩展到任意无标注文本，按预测未来词元收益强化词元级内部思考。", en: "Generalizes STaR to arbitrary text by reinforcing token-level internal rationales." },
      links: [{ label: "arXiv:2403.09629", url: P.quietstar.url }]
    },
    {
      year: "2024", target: "survey", tier: "impact", level: "L1",
      title: { zh: "模型坍塌是否不可避免？数据累积破局", en: "Is Model Collapse Inevitable? Accumulating Real & Synthetic Data" },
      authors: "Matthias Gerstgrasser, Rylan Schaeffer et al. (Stanford)",
      desc: { zh: "证明持续累积保留真实数据而非覆盖替换，即可在理论与实验上避免递归训练测试误差发散。", en: "Proved accumulating real data alongside synthetic generations prevents test-loss collapse." },
      links: [{ label: "arXiv:2404.01413", url: P.accumdata.url }]
    },
    {
      year: "2024", target: "prompt", tier: "impact", level: "L1",
      title: { zh: "TextGrad: 文本空间自动微分优化", en: "TextGrad: Automatic \"Differentiation\" via Text" },
      authors: "Mert Yuksekgonul et al. (Stanford)",
      desc: { zh: "将自然语言反馈作为文本梯度沿复合 AI 系统计算图回传，统一优化提示、代码与解。", en: "Propagates natural-language critiques as textual gradients across compound AI systems." },
      links: [{ label: "arXiv:2406.07496", url: P.textgrad.url }]
    },
    {
      year: "2024", target: "survey", tier: "milestone", level: "L1",
      title: { zh: "Model Collapse: 递归合成训练退化 (Nature)", en: "AI Models Collapse When Trained on Recursively Generated Data" },
      authors: "Ilia Shumailov et al. (Oxford / Cambridge)",
      desc: { zh: "在 Nature 严格证明纯合成数据多代循环训练导致长尾消失与方差塌缩，明确递归训练统计边界。", en: "Formally proved in Nature how ungrounded multi-generation synthetic training erodes tails and collapses variance." },
      links: [
        { label: "Nature (2024)", url: P.modelcollapse.url },
        { label: "arXiv:2305.17493", url: "https://arxiv.org/abs/2305.17493" }
      ]
    },
    {
      year: "2024", target: "evaluator", tier: "impact", level: "L3",
      title: { zh: "Meta-Rewarding Language Models", en: "Meta-Rewarding LMs: Self-Improving Alignment with Meta-Judge" },
      authors: "Tianhao Wu et al. (Meta AI)",
      desc: { zh: "在 Self-Rewarding 基础上引入 Meta-Judge 评价模型自身的打分质量，解决裁判能力停滞。", en: "Adds a meta-judge evaluating the model's own judgments to keep judge quality improving." },
      links: [{ label: "arXiv:2407.19594", url: P.metareward.url }]
    },
    {
      year: "2024", target: "evaluator", tier: "impact", level: "L1",
      title: { zh: "Self-Taught Evaluators", en: "Self-Taught Evaluators" },
      authors: "Tianlu Wang et al. (Meta FAIR)",
      desc: { zh: "无需人工偏好标注，通过迭代合成对比样本与推理链自举出超越 GPT-4 的评判模型。", en: "Iteratively bootstraps high-accuracy LLM judges purely from synthetic contrast pairs." },
      links: [{ label: "arXiv:2408.02666", url: P.selftaughteval.url }]
    },
    {
      year: "2024", target: "architecture", tier: "impact", level: "L1",
      title: { zh: "The AI Scientist: 端到端自动科研闭环", en: "The AI Scientist: Automated Open-Ended Scientific Discovery" },
      authors: "Chris Lu et al. (Sakana AI / Oxford / UBC)",
      desc: { zh: "打通想法提出、实验编程、论文写作与自动审稿反馈的完整科研自动化循环。", en: "End-to-end automated research loop spanning ideation, coding, writing, and automated peer review." },
      links: [{ label: "arXiv:2408.06292", url: P.aiscientist.url }]
    },
    {
      year: "2024", target: "architecture", tier: "milestone", level: "L2",
      title: { zh: "ADAS: 智能体系统自动化设计", en: "ADAS: Automated Design of Agentic Systems" },
      authors: "Shengran Hu, Cong Lu, Jeff Clune (UBC / Vector, ICLR 2025)",
      desc: { zh: "提出 Meta Agent Search：由元智能体在代码空间读取历史档案，持续编程发明更强 Agent 架构。", en: "Uses a meta-agent in code space to discover and archive novel agent architectures." },
      links: [{ label: "arXiv:2408.08435", url: P.adas.url }]
    },
    {
      year: "2024", target: "evaluator", tier: "impact", level: "L1",
      title: { zh: "SCoRe: 在线强化学习训练真正自纠错", en: "SCoRe: Training LLMs to Self-Correct via RL" },
      authors: "Aviral Kumar et al. (Google DeepMind, ICLR 2025)",
      desc: { zh: "证明通过两阶段多轮在线 RL 塑形分布，模型无需测试时外部提示也能学会有效自纠错。", en: "Two-stage multi-turn online RL teaches models genuine intrinsic self-correction from own rollouts." },
      links: [{ label: "arXiv:2409.12917", url: P.score.url }]
    },
    {
      year: "2024", target: "architecture", tier: "impact", level: "L2",
      title: { zh: "Gödel Agent: 运行时自指代码智能体", en: "Gödel Agent: Self-Referential Agent for RSI" },
      authors: "Xunjian Yin et al. (PKU / UCSB, ACL 2025)",
      desc: { zh: "支持大模型智能体在运行时动态自省并直接修改自身执行代码，突破静态元优化流程。", en: "Runtime self-referential agent dynamically inspecting and patching its own control code." },
      links: [{ label: "arXiv:2410.04444", url: P.godelagent.url }]
    },
    {
      year: "2024", target: "architecture", tier: "notable", level: "L1",
      title: { zh: "AgentSquare: 模块化智能体架构搜索", en: "AgentSquare: Automatic LLM Agent Search in Modular Design Space" },
      authors: "Yu Shang et al. (Tsinghua)",
      desc: { zh: "将智能体拆解为规划、推理、工具与记忆四大标准模块，结合代理模型做模块重组进化。", en: "Abstracts agents into four uniform modules and optimizes them via modular evolution and recombination." },
      links: [{ label: "arXiv:2410.06153", url: P.agentsquare.url }]
    },
    {
      year: "2024", target: "survey", tier: "impact", level: "L1",
      title: { zh: "MLE-bench: 机器学习工程智能体基准", en: "MLE-bench: Evaluating ML Agents on ML Engineering" },
      authors: "Jun Shern Chan et al. (OpenAI, ICLR 2025)",
      desc: { zh: "精选 75 项 Kaggle 竞赛构建端到端 ML 工程评测标尺，衡量智能体自主研发模型的能力。", en: "75 real Kaggle competitions evaluating autonomous ML engineering and model iteration." },
      links: [{ label: "arXiv:2410.07095", url: P.mlebench.url }]
    },
    {
      year: "2024", target: "architecture", tier: "notable", level: "L1",
      title: { zh: "AFlow: 基于 MCTS 的工作流代码搜索", en: "AFlow: Automating Agentic Workflow Generation" },
      authors: "Jiayi Zhang et al. (ICLR 2025 Oral)",
      desc: { zh: "用代码节点图表示工作流并结合 MCTS 与执行反馈自动搜寻高性价比智能体结构。", en: "Applies MCTS over code-represented agent workflows guided by execution feedback." },
      links: [{ label: "arXiv:2410.10762", url: P.aflow.url }]
    },
    {
      year: "2025", target: "model", tier: "milestone", level: "L1",
      title: { zh: "DeepSeek-R1: 可验证 RL 涌现自反思", en: "DeepSeek-R1: Incentivizing Reasoning via RL" },
      authors: "DeepSeek-AI",
      desc: { zh: "R1-Zero 证明无需人工思维链冷启动，仅凭规则可验证奖励的大规模 RL 即可涌现自验算与策略演进。", en: "R1-Zero proved pure verifiable RL from a base model induces emergent self-verification and reasoning evolution." },
      links: [{ label: "arXiv:2501.12948", url: P.r1.url }]
    },
    {
      year: "2025", target: "tool", tier: "notable", level: "L1",
      title: { zh: "ToolMaker: 将论文与仓库自动转化为工具", en: "ToolMaker: LLM Agents Making Agent Tools" },
      authors: "Georg Wölflein et al.",
      desc: { zh: "自主配置依赖环境、将真实开源代码库封装为兼容工具并通过闭环报错自修复保证可用性。", en: "Autonomously converts public code repositories into verified agent tools via closed-loop debugging." },
      links: [{ label: "arXiv:2502.11705", url: P.toolmaker.url }]
    },
    {
      year: "2025", target: "memory", tier: "notable", level: "L1",
      title: { zh: "A-MEM: 卡片盒式自组织智能体记忆", en: "A-MEM: Agentic Memory for LLM Agents" },
      authors: "Wujiang Xu et al.",
      desc: { zh: "借鉴 Zettelkasten 建立动态互联记忆网络，写入新记忆时自动触发历史记忆属性演化。", en: "Zettelkasten-inspired dynamic memory network where new memories actively refine historical entries." },
      links: [{ label: "arXiv:2502.12110", url: P.amem.url }]
    },
    {
      year: "2025", target: "survey", tier: "notable", level: "L1",
      title: { zh: "MLGym: AI 科研智能体强化学习环境", en: "MLGym: Framework and Benchmark for AI Research Agents" },
      authors: "Deepak Nathani, Roberta Raileanu et al. (Meta / UCSB)",
      desc: { zh: "提供覆盖 13 项开放 ML 研发任务的 Gym 交互环境，用于训练与评测自主科研智能体。", en: "Gym-style environment across 13 open-ended ML research tasks for training and evaluating research agents." },
      links: [{ label: "arXiv:2502.14499", url: P.mlgym.url }]
    },
    {
      year: "2025", target: "architecture", tier: "notable", level: "L2",
      title: { zh: "SICA: 自我改进编程智能体", en: "SICA: A Self-Improving Coding Agent" },
      authors: "Maxime Robeyns, Martin Szummer, Laurence Aitchison",
      desc: { zh: "编程智能体直接反思并编辑自身源代码与工具集，不改权重在 SWE-bench Verified 自主提分。", en: "Coding agent edits its own source code via reflection to improve on SWE-bench Verified without weight updates." },
      links: [{ label: "arXiv:2504.15228", url: P.sica.url }]
    },
    {
      year: "2025", target: "model", tier: "impact", level: "L1",
      title: { zh: "TTRL: 测试时强化学习", en: "TTRL: Test-Time Reinforcement Learning" },
      authors: "Yuxin Zuo et al. (Tsinghua / Shanghai AI Lab)",
      desc: { zh: "在无标签测试数据上用多数投票共识构造伪奖励实时执行 RL 参数更新，突破静态投票上限。", en: "Runs RL directly on unlabeled test inputs using self-consistency consensus pseudo-rewards." },
      links: [{ label: "arXiv:2504.16084", url: P.ttrl.url }]
    },
    {
      year: "2025", target: "model", tier: "milestone", level: "L2",
      title: { zh: "Absolute Zero Reasoner (AZR)", en: "Absolute Zero: Reinforced Self-Play Reasoning with Zero Data" },
      authors: "Andrew Zhao et al. (Tsinghua / BIGAI)",
      desc: { zh: "零人类数据，单模型在 Python 执行沙盒中同时演进提题与解题能力，验证可验证自博弈闭环。", en: "Zero-data RLVR where one model co-evolves task proposing and solving inside a Python sandbox." },
      links: [{ label: "arXiv:2505.03335", url: P.azr.url }]
    },
    {
      year: "2025", target: "architecture", tier: "milestone", level: "L2",
      title: { zh: "Darwin Gödel Machine (DGM)", en: "Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents" },
      authors: "Jenny Zhang, Shengran Hu, Cong Lu, Robert Lange, Jeff Clune",
      desc: { zh: "以实证基准与开放式达尔文档案替代不可判定的数学证明，让升级后的代码智能体成为下一代自编辑者。", en: "Combines self-code-rewriting with an open-ended Darwinian archive validated on empirical coding benchmarks." },
      links: [{ label: "arXiv:2505.22954", url: P.dgm.url }]
    },
    {
      year: "2025", target: "model", tier: "impact", level: "L3",
      title: { zh: "SEAL: 自我生成微调指令的自适应大模型", en: "SEAL: Self-Adapting Language Models" },
      authors: "Adam Zweiger, Jyothish Pari et al. (MIT CSAIL)",
      desc: { zh: "模型自主生成包含合成数据与优化超参的「自编辑指令」更新权重，外层 RL 优化自编辑策略本身。", en: "Outer-loop RL trains LLMs to generate persistent weight-updating self-edits for new knowledge and tasks." },
      links: [{ label: "arXiv:2506.10943", url: P.seal.url }]
    },
    {
      year: "2025", target: "architecture", tier: "milestone", level: "L2",
      title: { zh: "AlphaEvolve: 工业级进化算法与算子发现", en: "AlphaEvolve: A Coding Agent for Scientific & Algorithmic Discovery" },
      authors: "Alexander Novikov et al. (Google DeepMind)",
      desc: { zh: "整文件代码进化刷新矩阵乘法纪录，并直接优化 Gemini 底层训练核与数据中心调度。", en: "Evolved full codebases with exact evaluators, breaking matrix records and speeding up Gemini kernels." },
      links: [{ label: "arXiv:2506.13131", url: P.alphaevolve.url }]
    },
    {
      year: "2025", target: "prompt", tier: "impact", level: "L1",
      title: { zh: "GEPA: 反思与 Pareto 前沿提示进化", en: "GEPA: Reflective Prompt Evolution Can Outperform RL" },
      authors: "Lakshya A. Agrawal, Omar Khattab, Matei Zaharia et al.",
      desc: { zh: "结合执行轨迹文本反思与 Pareto 前沿进化，在极少采样次数下超越传统强化学习微调。", en: "Couples textual trajectory reflection with Pareto-frontier selection, outperforming RL with far fewer rollouts." },
      links: [{ label: "arXiv:2507.19457", url: P.gepa.url }]
    },
    {
      year: "2025/26", target: "survey", tier: "impact", level: "L2",
      title: { zh: "自进化智能体系统全景综述", en: "A Survey of Self-Evolving Agents: What, When, How, and Where" },
      authors: "Huan-ang Gao et al. (CMU / SJTU / Princeton)",
      desc: { zh: "从演化对象、时机、机制与场景四个维度系统梳理模型、记忆、工具与架构演进文献。", en: "Comprehensive four-axis survey organizing self-evolving agents across models, memory, tools, and architectures." },
      links: [{ label: "arXiv:2507.21046", url: P.survey25.url }]
    },
    {
      year: "2025", target: "model", tier: "impact", level: "L2",
      title: { zh: "R-Zero: 零数据挑战者-解题者自演化", en: "R-Zero: Self-Evolving Reasoning LLM from Zero Data" },
      authors: "Chengsong Huang et al. (Tencent AI Lab / WashU)",
      desc: { zh: "单基座初始化独立的 Challenger 与 Solver 协同演进，以内部一致性伪标签驱动零数据课程学习。", en: "Co-evolves Challenger and Solver roles from scratch using frontier curriculum rewards and consistency labels." },
      links: [{ label: "arXiv:2508.05004", url: P.rzero.url }]
    },
    {
      year: "2025", target: "architecture", tier: "impact", level: "L2",
      title: { zh: "ShinkaEvolve: 高样本效率开放程序进化", en: "ShinkaEvolve: Open-Ended & Sample-Efficient Program Evolution" },
      authors: "Robert Tjarko Lange, Yuki Imajuku, Edoardo Cetin (Sakana AI)",
      desc: { zh: "引入新颖度拒绝采样与多臂老虎机 LLM 集成调度，以极低采样预算发现新算法与 MoE 损失函数。", en: "Improves sample efficiency of evolutionary code search via novelty rejection sampling and bandit LLM ensembles." },
      links: [{ label: "arXiv:2509.19349", url: P.shinkaevolve.url }]
    },
    {
      year: "2025", target: "memory", tier: "notable", level: "L1",
      title: { zh: "ACE: 演化式智能体上下文工程", en: "ACE: Agentic Context Engineering for Self-Improving LMs" },
      authors: "Stanford / SambaNova",
      desc: { zh: "以 Generator-Reflector-Curator 增量补丁演化策略手册，克服反复重写导致的上下文坍塌。", en: "Evolves structured context playbooks via incremental delta curation to avoid brevity bias and context collapse." },
      links: [{ label: "arXiv:2510.04618", url: P.ace.url }]
    },
    {
      year: "2025", target: "architecture", tier: "impact", level: "L2",
      title: { zh: "Huxley-Gödel Machine: 支系元生产力树搜索", en: "Huxley-Gödel Machine: Optimal Self-Improving Approximation" },
      authors: "Wenyi Wang et al. (KAUST)",
      desc: { zh: "指出单节点高分不等于高自改进潜力，提出按后代支系整体表现评估的 CMP 指标显著提升搜索效率。", en: "Resolves metaproductivity-performance mismatch using Clade-Metaproductivity (CMP) to guide code tree search." },
      links: [{ label: "arXiv:2510.21614", url: P.hgm.url }]
    },
    {
      year: "2025", target: "architecture", tier: "notable", level: "L2",
      title: { zh: "Live-SWE-agent: 任务期即时自演化脚手架", en: "Live-SWE-agent: Can Software Engineering Agents Self-Evolve on the Fly?" },
      authors: "Chunqiu Steven Xia et al. (UIUC)",
      desc: { zh: "无需离线进化阶段，让软件工程智能体在解题运行时即时修改自身脚手架并构建专用工具。", en: "Evolves its own scaffold and custom tools dynamically at runtime while resolving real coding issues." },
      links: [{ label: "arXiv:2511.13646", url: P.liveswe.url }]
    },
    {
      year: "2025", target: "memory", tier: "impact", level: "L3",
      title: { zh: "MemEvolve: 智能体记忆架构元进化", en: "MemEvolve: Meta-Evolution of Agent Memory Systems" },
      authors: "OPPO AI Agent Team & LV-NUS Lab",
      desc: { zh: "双环设计同时演进经验知识与记忆编码/检索/管理架构代码，把记忆优化推进到元层。", en: "Dual-loop framework jointly evolving experiential knowledge and the modular memory architecture code itself." },
      links: [{ label: "arXiv:2512.18746", url: P.memevolve.url }]
    },
    {
      year: "2026", target: "meta", tier: "milestone", level: "L3",
      title: { zh: "Hyperagents: 可自改写元改进逻辑的超智能体", en: "Hyperagents: Metacognitive Self-Modifying Agents" },
      authors: "Jenny Zhang, Minqi Jiang, Jakob Foerster et al. (Meta FAIR / UBC)",
      desc: { zh: "将任务智能体与元改进器合二为一为单一可编辑程序，实现跨领域元认知自修改，是 L3 标杆工作。", en: "Merges task agent and meta-agent into one editable program so the improvement procedure itself evolves across domains." },
      links: [{ label: "arXiv:2603.19461", url: P.hyperagents.url }]
    },
    {
      year: "2026", target: "evaluator", tier: "milestone", level: "L3",
      title: { zh: "Red Queen Gödel Machine: 智能体与评估器共演化", en: "The Red Queen Gödel Machine: Co-Evolving Agents and Evaluators" },
      authors: "Alex Iacob et al. (Cambridge CaMLSys)",
      desc: { zh: "引入红皇后动态机制，在锚点检验约束下让代码智能体与评估器分阶段协同进化，突破静态评测上限。", en: "Co-evolves coding agents and judges across anchor-verified epochs to break static evaluation ceilings." },
      links: [{ label: "arXiv:2606.26294", url: P.rqgm.url }]
    },
    {
      year: "2026", target: "survey", tier: "milestone", level: "L4",
      title: { zh: "RSIBench-Data & RSI Bench", en: "RSIBench-Data & RSI Bench" },
      authors: "AI Research Community & Scale Labs",
      desc: { zh: "2026 年专设的端到端递归自改进评测基准，定量揭示当前前沿智能体在长程科研判断与防退化上的边界。", en: "Dedicated 2026 benchmarks evaluating data-centric iteration and full AI R&D self-improvement loops." },
      links: [
        { label: "RSIBench-Data (arXiv:2607.25886)", url: P.rsibenchdata.url },
        { label: "RSI Bench (Scale Labs)", url: P.rsibench.url },
        { label: "GitHub", url: "https://github.com/scaleapi/rsi-benchmark" }
      ]
    },
    {
      year: "2026", target: "survey", tier: "impact", level: "L3",
      title: { zh: "迈向真正的递归自我改进综述 (2026)", en: "The Last AI Built by Humans: Toward Genuine RSI" },
      authors: "Duan et al.",
      desc: { zh: "2026 年系统综述，辨析伪递归与真递归自治层级，把评估器演进与跨组件协同确立为独立方向。", en: "2026 survey structuring genuine RSI taxonomies, evaluator evolution, and failure modes." },
      links: [{ label: "arXiv:2609.11873", url: P.survey26.url }]
    }
  ];
})(window.RSITutorial);
