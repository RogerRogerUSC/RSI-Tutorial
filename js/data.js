window.RSITutorial = window.RSITutorial || {};

window.RSITutorial.PARADIGMS = [
  {
    id: "self-refine",
    name: "Self-Refine",
    year: "2023",
    subtitle: "推理期输出反思润色",
    type: "iterative",
    typeLabel: "推理期迭代 (非持久)",
    target: "单次输出文本 (Output Draft)",
    verifier: "模型自身自然语言反馈 (L3 内部自评)",
    improverChanged: "否 (模型权重与反思模板固定)",
    bottleneck: "没有跨任务持久状态积累，且内部自评在复杂推理中容易产生自证偏差或改错正确答案。",
    mechanism: "生成初稿后，由同一 LLM 给出修改建议并重写输出，循环数轮后停止。改进仅存在于当前上下文窗口内，任务结束后归零。",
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
    loopCaption: "仅在单次任务的上下文中局部循环修改输出，不更新模型权重或改进机制。"
  },
  {
    id: "star",
    name: "STaR",
    year: "2022",
    subtitle: "推理链自举微调",
    type: "iterative",
    typeLabel: "权重级迭代自训练",
    target: "模型策略权重 (Policy Weights)",
    verifier: "标准答案精确匹配 (L1 外部真值)",
    improverChanged: "部分间接 (模型变强提升采样质量，但训练与筛选脚本固定)",
    bottleneck: "高度依赖带标注的题目与标准答案，容易对固定题目集过拟合，缺乏自主出题或改写训练算法的能力。",
    mechanism: "模型生成思维链与最终答案，过滤保留答对的推理轨迹，对答错样本给出答案提示进行合理化 (Rationalization)，再用筛选出的轨迹微调自身权重。",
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
    loopCaption: "通过外部答案筛选高质量推理链并回灌微调权重，形成跨代权重自举闭环。"
  },
  {
    id: "adas",
    name: "ADAS",
    year: "2024/2025",
    subtitle: "元智能体代码搜索",
    type: "iterative",
    typeLabel: "元层脚手架搜索",
    target: "Agent 脚手架代码 (Harness / Workflow)",
    verifier: "下游基准评测集 (L1/L2 经验评测)",
    improverChanged: "否 (Meta Agent 搜索器本身保持固定)",
    bottleneck: "搜索得到的更强 Agent 不会反过来接管元搜索流程，搜索上限受制于固定元智能体的编程与构想能力。",
    mechanism: "利用编程语言的图灵完备性，让 Meta Agent 读取历史发现档案库，用代码编写新的 Agent 架构（如新的反思、辩论或工具调用流），并在验证集上评测入库。",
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
    loopCaption: "元智能体不断在代码空间中发现新 Agent 并存入档案库，但元搜索器本身未被改写。"
  },
  {
    id: "azr",
    name: "Absolute Zero",
    year: "2025",
    subtitle: "零数据可执行自博弈",
    type: "recursive",
    typeLabel: "零数据自博弈闭环",
    target: "模型权重与任务课程分布 (Policy + Curriculum)",
    verifier: "Python 解释器执行验证 (L1 形式化沙盒)",
    improverChanged: "是 (同一模型同时演进出题能力与解题能力)",
    bottleneck: "依赖可由代码执行器精确验证的任务结构，向开放式非形式化研究领域迁移仍有挑战。",
    mechanism: "完全不依赖人类标注数据集。同一个模型轮流扮演 Proposer（提出难度恰到好处的代码推理任务）与 Solver（求解任务），通过代码执行器获得绝对可验证奖励并进行强化学习。",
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
    loopCaption: "Proposer 与 Solver 共享参数并协同演化，由沙盒执行器提供零幻觉的外部锚点。"
  },
  {
    id: "alphaevolve",
    name: "AlphaEvolve",
    year: "2025",
    subtitle: "LLM 进化算法发现",
    type: "iterative",
    typeLabel: "严格验证驱动的算法进化",
    target: "完整算法代码与底层系统核 (Algorithms & Kernels)",
    verifier: "自动化程序评估器 (L1 数学与性能基准)",
    improverChanged: "间接闭环 (发现的底层优化核可加速未来基座模型训练)",
    bottleneck: "需要能快速自动打分的精确程序评估器，难以直接用于缺乏清晰量化目标的开放科研品味问题。",
    mechanism: "组合多规模 LLM 对完整代码库提出结构化差异修改 (Diff)，借助进化数据库维持多样本探索，并通过精确执行测试筛选出超越人类已知最优解的算法与矩阵乘法核。",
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
    loopCaption: "强验证器保障了无幻觉筛选，进化档案库持续推动算法与训练基础设施逼近前沿。"
  },
  {
    id: "dgm",
    name: "Darwin Gödel Machine",
    year: "2025",
    subtitle: "自指源码开放式进化",
    type: "recursive",
    typeLabel: "典型代码级递归自改进",
    target: "Agent 自身的完整源代码 (Self-Referential Codebase)",
    verifier: "沙盒编程基准实证评测 (L1 经验替代数学证明)",
    improverChanged: "是 (被改写的新 Agent 成为下一代代码修改者)",
    bottleneck: "需要控制高昂的评测算力成本，并防范跨代演化中的技能污染、评测过拟合与安全漂移。",
    mechanism: "放弃经典 Gödel Machine 不可判定的形式化数学证明，转而维护开放式 Agent 档案库。从档案库采样父代 Agent，令其直接修改自身源码（工具、工作流、编辑策略），经沙盒基准测试通过后加入档案库，成为更强的下一代自修改者。",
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
    loopCaption: "系统本身就是修改对象：每一次被接受的源码升级都会直接增强下一轮自我改进的能力。"
  }
];

window.RSITutorial.TIMELINE = [
  {
    year: "1965",
    category: "theory",
    catLabel: "理论奠基",
    title: "超智能机与智能爆炸设想",
    authors: "I. J. Good",
    desc: "首次提出若一台机器能设计出比自己更聪明的机器，将触发递归能力放大过程，奠定了 RSI 的概念起点。"
  },
  {
    year: "2003 / 2006",
    category: "theory",
    catLabel: "理论奠基",
    title: "Gödel Machine",
    authors: "Jürgen Schmidhuber",
    desc: "给出首个形式化自指通用问题求解器框架：仅当定理证明器严格证明某项源码重写能提升未来期望效用时才执行自我改写。"
  },
  {
    year: "2017",
    category: "selfplay",
    catLabel: "自博弈与权重",
    title: "AlphaZero",
    authors: "Silver et al. (DeepMind)",
    desc: "在完全信息封闭规则域中，从零开始通过纯自博弈强化学习递归超越人类棋类知识，证明精确规则可驱动持续自改进。"
  },
  {
    year: "2022",
    category: "selfplay",
    catLabel: "自博弈与权重",
    title: "STaR (Self-Taught Reasoner)",
    authors: "Zelikman et al. (Stanford)",
    desc: "开启 LLM 推理自举范式：生成思维链，用外部真值答案过滤并合理化错误样本，迭代微调提升推理能力。"
  },
  {
    year: "2023",
    category: "evolution",
    catLabel: "进化与脚手架",
    title: "Self-Refine & FunSearch",
    authors: "Madaan et al. / Romera-Paredes et al.",
    desc: "分别探索了推理期自我反思与 LLM 驱动的程序进化搜索，后者在组合数学与装箱算法上发现了超越人类纪录的新启发式函数。"
  },
  {
    year: "2024",
    category: "limits",
    catLabel: "边界与风险",
    title: "Model Collapse (Nature)",
    authors: "Shumailov et al.",
    desc: "从统计与实证角度严格揭示纯合成数据递归训练导致的分布长尾丢失与退化现象，明确了外部真实锚点与筛选机制的必要性。"
  },
  {
    year: "2024 / 2025",
    category: "evolution",
    catLabel: "进化与脚手架",
    title: "ADAS (Meta Agent Search)",
    authors: "Shengran Hu, Cong Lu, Jeff Clune",
    desc: "用代码定义 Agent 搜索空间，让元智能体基于历史档案持续发明优于手工设计的智能体架构。"
  },
  {
    year: "2025",
    category: "evolution",
    catLabel: "进化与脚手架",
    title: "Darwin Gödel Machine & AlphaEvolve",
    authors: "Zhang et al. (Sakana/UBC) / Google DeepMind",
    desc: "DGM 实现了基于经验验证与开放档案库的自指源码进化，AlphaEvolve 在真实训练核与数学发现上展现出受控闭环的工程价值。"
  },
  {
    year: "2025",
    category: "selfplay",
    catLabel: "自博弈与权重",
    title: "Absolute Zero Reasoner (AZR)",
    authors: "Zhao et al. (Tsinghua)",
    desc: "脱离人类预制数据集，让单一模型在代码执行沙盒中同时演进出题与解题能力，验证了可验证环境下的零数据自博弈。"
  },
  {
    year: "2026",
    category: "limits",
    catLabel: "评估与前沿",
    title: "RSIBench-Data & RSI Bench",
    authors: "AI Research Community & Scale Labs",
    desc: "系统评测 AI 智能体在数据策略、架构设计、推理加速与评估器构建等真实 AI 研发闭环中的表现，揭示长程研发判断与防退化仍是关键瓶颈。"
  }
];

window.RSITutorial.QUIZ = [
  {
    id: "q1",
    question: "1. 某团队写了一个固定脚本，每天自动用 GPT-X 给客服 Prompt 做 A/B 测试并保留转化率最高的 Prompt。这种流程更准确地属于哪一类？",
    options: [
      "A. 真正的递归自我改进 (True RSI)，因为系统每天都在自动变好",
      "B. 迭代优化 (Iterative Improvement)，因为改进器（搜索脚本与底模）本身并未随改进过程一起演化",
      "C. 模型坍塌 (Model Collapse)，因为它在重复评估自己的输出",
      "D. 经典 Gödel Machine，因为它基于统计显著性接受修改"
    ],
    answer: 1,
    explanation: "区分迭代优化与真正 RSI 的核心判据在于改进机制本身是否被改进。这里目标 Prompt 在变好，但产生新 Prompt 的算法、模板和模型没有得到自我升级，因此属于迭代优化。"
  },
  {
    id: "q2",
    question: "2. 当你把候选方案采样数 K 从 4 提高到 64，并用一个存在轻微代理偏差的 LLM-as-a-Judge 选出得分最高者时，最可能观察到什么现象？",
    options: [
      "A. 真实质量必然单调上升，因为搜索空间变大了",
      "B. 代理分数显著上升，但真实质量在达到峰值后反而下滑（Goodhart 剪刀差与 Reward Hacking）",
      "C. 代理分数与真实质量同时趋近于 0",
      "D. 采样数 K 增大能够自动消除评估器的系统性偏差"
    ],
    answer: 1,
    explanation: "加大搜索压力只会更精准地挑选出满足评估器偏好的样本。当评估器存在与真实目标不完全对齐的漏洞（Proxy Hackability）时，Best-of-K 越大，系统越容易精准命中高分低能的投机解。"
  },
  {
    id: "q3",
    question: "3. Darwin Gödel Machine (DGM) 相比 Schmidhuber 的经典 Gödel Machine，最核心的工程范式转向是什么？",
    options: [
      "A. DGM 禁止 Agent 修改自身源代码，只允许微调注意力权重",
      "B. DGM 放弃了寻找严格形式化数学证明的要求，改用沙盒经验评测与开放式进化档案库来驱动自修改",
      "C. DGM 完全取消了外部测试集，仅依赖模型自我打分决定是否合并代码",
      "D. DGM 每次只保留分数最高的单一分支，彻底淘汰历史版本"
    ],
    answer: 1,
    explanation: "在复杂神经网络和开放软件工程任务上，严格证明一次源码修改能提升全局期望效用几乎不可判定。DGM 用实证基准测试替代数学证明，并用多分支开放档案库保留踩脚石。"
  },
  {
    id: "q4",
    question: "4. 在多代合成数据自训练循环中，为什么哪怕每代数据看起来依然流畅自然，模型仍可能陷入早期 Model Collapse？",
    options: [
      "A. 有限样本采样误差与低温度解码会逐代裁切分布长尾，导致稀有但关键的模式和多样性悄然消失",
      "B. 模型的参数量在微调过程中会自动减少",
      "C. 合成数据一定包含明显的语法错误",
      "D. 只要把每代训练步数拉长就能完全避免长尾坍塌"
    ],
    answer: 0,
    explanation: "早期 Model Collapse 最具欺骗性：主流高频模式看似正常甚至更顺滑，但尾部概率质量持续衰减、方差收缩。打破坍塌的关键是保留真实外部数据锚点或引入高保真外部可验证筛选。"
  },
  {
    id: "q5",
    question: "5. 为什么 2025 至 2026 年最先实现高可信度闭环自改进的领域集中在编程、数学推理与底层算子优化，而不是开放式科研选题？",
    options: [
      "A. 因为编程语言的词表比自然语言更大",
      "B. 因为这些领域具备强烈的验证-生成不对称性，编译器、单元测试与性能评测能提供低成本且抗钻空子的 L1 外部信号",
      "C. 因为开放式科研不需要算力",
      "D. 因为 LLM 无法用自然语言表达科研假设"
    ],
    answer: 1,
    explanation: "RSI 闭环的上限受制于评估器的保真度与抗操纵能力。代码、数学和算子性能拥有可执行且客观的 L1 验证环境，而开放科研选题缺乏快速无偏的短期检验信号，容易发生方向漂移。"
  }
];
