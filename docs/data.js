// 数据源：AI 前沿速递 第 1–13 期（2026-11-03 → 12-28）+ 月度《AI 进步汇报表 2026-11》
// 每个数字都能回溯到一条一手信源；无第三方实测的模型单独成组，不猜测分数。
window.DATA = {
  range: ["2026-11-01", "2026-12-28T09:00:00"],
  now: "2026-12-28",
  updated: "2026-12-28",
  scoreDomain: [40, 68],
  yLabel: "AA 智能指数（第三方汇总；11 月各点为 v5.0.1，12-11 起为 v5.0.2，12-26 起新增 v5.1.1，跨版本不做减法）",
  vendors: {
    Anthropic: "#C08A5A", OpenAI: "#7FA8A0", Google: "#6D8CC4", "阿里": "#C9A227",
    "腾讯": "#7A9A6B", "智谱": "#9B85B8", "深度求索": "#8FB6C9", "中国电信": "#B08A9C",
    "蚂蚁": "#A0B08A", "Sand.ai": "#C0A080", "月之暗面": "#9E9E9E", "Meta": "#8C9BA5"
  },
  models: [
    { id: "ling-3-3-flash", name: "Ling-3.3-flash", vendor: "蚂蚁", date: "2026-12-26", score: 41.0,
      price: "未获取", cache: "—", ctx: "1M", tag: "560B / 25B 激活", level: "C", delta: null,
      src: "https://www.ant-ling.com/zh/",
      events: [
        ["2026-12-26", "发布", "560B 总参 / 25B 激活，1M 上下文；AA v5.1.1 41（第三方汇总）"]
      ] },
    { id: "gpt-6-3-astra", name: "GPT-6.3 Astra", vendor: "OpenAI", date: "2026-12-11", score: 64.0,
      price: "$8 / $40", cache: "输入 $0.40", ctx: "1,050,000（输出上限 128K）", tag: "单任务 $4.40", level: "A", delta: null,
      src: "https://openai.com/index/introducing-gpt-6-3-astra/",
      events: [
        ["2026-12-11", "发布", "AA v5.0.2 64.0；Terminal-Bench 4.1 67.3%，单任务 $4.40"],
        ["2026-12-11", "能力变化", "首次直接理解动作与声音；API 提速 25%"]
      ] },
    { id: "muse-ember-1-1", name: "Muse Ember 1.1", vendor: "Meta", date: "2026-12-08", score: 40.8,
      price: "未获取", cache: "—", ctx: "未公开", tag: "每任务 $0.077", level: "A", delta: null,
      src: "https://research.meta.ai/blog/muse-ember-1-1",
      events: [
        ["2026-12-08", "发布", "AA v5.0.2 40.8；单任务 $0.077，比 1.0 低 34%"]
      ] },
    { id: "fable-5-2", name: "Claude Fable 5.2", vendor: "Anthropic", date: "2026-11-09", score: 64.8,
      price: "$8 / $40", cache: "读 $0.20", ctx: "1M（输出上限 128K）", tag: "本月最强", level: "A",
      src: "https://docs.anthropic.com/en/docs/about-claude/models",
      events: [
        ["2026-11-09", "发布", "AA 首测 64.8，当月最高；$8/$40，fast mode $16/$80"],
        ["2026-11-16", "进入第 2 期速递", "被评为「能力差距被压到 3.8 分」的基准点"],
        ["2026-11-30", "月末复核", "保持第 1，领先第 2 名 2.6 分"]
      ] },
    { id: "gpt-6-2-astra", name: "GPT-6.2 Astra", vendor: "OpenAI", date: "2026-11-17", score: 62.2,
      price: "$8 / $40", cache: "输入 $0.40", ctx: "1,050,000（输入上限 922K）", tag: "缓存降价", level: "A",
      src: "https://platform.openai.com/docs/models/gpt-6.2-astra",
      events: [
        ["2026-11-17", "发布", "AA 62.2；缓存输入从 $1.00 降到 $0.40"],
        ["2026-11-25", "产品动作", "开测 Private Inference（小范围 API alpha）；Chat 与 Work 合并计量"],
        ["2026-11-27", "法律动作", "在加州联邦法院反诉苹果窃取商业机密"]
      ] },
    { id: "gemini-4-neon", name: "Gemini 4 Neon", vendor: "Google", date: "2026-11-18", score: 61.0,
      price: "$3 / $15", cache: "缓存 $0.15", ctx: "1M", tag: "单任务 $6.44", level: "A", speed: "110 t/s（第三方实测）",
      src: "https://deepmind.google/models/gemini/",
      events: [
        ["2026-11-18", "发布", "AA 61；单任务成本 $6.44（比上代低 17%）"],
        ["2026-11-30", "月末复核", "第 3 名，与第 1 名差 3.8 分"]
      ] },
    { id: "gpt-6-2-sol", name: "GPT-6.2 Sol", vendor: "OpenAI", date: "2026-11-17", score: 57.0,
      price: "$2 / $10", cache: "—", ctx: "—", tag: "同门低价档", level: "A",
      src: "https://platform.openai.com/docs/models",
      events: [["2026-11-17", "发布", "与 Astra 同日，$2/$10，AA 57"]] },
    { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", vendor: "Google", date: "2026-11-12", score: 54.0,
      price: "$1.50 / $7.50", cache: "—", ctx: "1M（全窗同价）", tag: "1M 同价", level: "A",
      src: "https://deepmind.google/models/gemini/",
      events: [
        ["2026-11-12", "发布", "AA 51（high）/ 54（xhigh）；1M 全窗同价"],
        ["2026-11-12", "定价", "$1.50/$7.50，是本月每 token 最便宜的旗舰档"]
      ] },
    { id: "qwen4-max", name: "Qwen4-Max", vendor: "阿里", date: "2026-11-16", score: 43.0,
      price: "未获取", cache: "—", ctx: "1M（输入 991K）", tag: "2.4 万亿参数", level: "C",
      src: "https://qwen.ai/blog",
      events: [
        ["2026-11-16", "发布", "2.4 万亿参数、1M 上下文；AA 43，第 9 名"],
        ["2026-11-30", "标注", "仅二手信源，月表中整行标黄"]
      ] }
  ],
  unmeasured: [
    { id: "hy4", name: "腾讯 Hy4", vendor: "腾讯", date: "2026-11-20", note: "770B / 激活 49B，全量开源" },
    { id: "glm-5-4", name: "GLM-5.4", vendor: "智谱", date: "2026-11-23", note: "28 层共享网络循环两轮" },
    { id: "ling-3-2", name: "Ling-3.2-air", vendor: "蚂蚁", date: "2026-11-24", note: "1240 亿参数，原生多模态，开源" },
    { id: "magi-2", name: "MAGI-2", vendor: "Sand.ai", date: "2026-11-25", note: "480B，30 秒 1080P 带音频" },
    { id: "ds-math-v2", name: "DeepSeekMath-V2", vendor: "深度求索", date: "2026-11-27", note: "685B，Apache 2.0" },
    { id: "xing-4-1", name: "Xing4.1-Preview", vendor: "中国电信", date: "2026-11-28", note: "285B，8192 张昇腾 910C" },
    { id: "qwen4-35b-a3b", name: "Qwen4-35B-A3B", vendor: "阿里", date: "2026-12-04", note: "35B/3B 激活，1M，Apache 2.0" },
    { id: "nano-banana-3", name: "Nano Banana 3", vendor: "Google", date: "2026-12-08", note: "图像模型，局部编辑不动场景" },
    { id: "gemini-helium", name: "Gemini Helium", vendor: "Google", date: "2026-12-18", note: "高吞吐模型；官方称输出 token 比 Hydrogen 少 40%+" },
    { id: "gpt-live-1-2", name: "GPT-Live-1.2", vendor: "OpenAI", date: "2026-12-18", note: "全双工语音+视频；ChatGPT 默认语音模型" }
  ],
  events: [
    ["2026-11-04", "腾讯 Hy4 正式版上线", "首次加入视觉与 computer use"],
    ["2026-11-09", "Claude Fable 5.2 发布", "AA 64.8，全月最高"],
    ["2026-11-12", "Gemini 4 Hydrogen 发布", "$1.50/$7.50，1M 全窗同价"],
    ["2026-11-14", "英伟达 Q3 财报", "营收 1158 亿，同比 +103%"],
    ["2026-11-16", "Qwen4-Max 发布", "2.4 万亿参数，1M 上下文"],
    ["2026-11-17", "GPT-6.2 Astra / Sol 发布", "Astra 62.2；缓存输入降到 $0.40"],
    ["2026-11-18", "Gemini 4 Neon 发布", "AA 61，单任务 $6.44"],
    ["2026-11-19", "Anthropic 纳斯达克挂牌", "定价 $83，首日开 $111.50"],
    ["2026-11-20", "腾讯 Hy4 全量开源", "770B，激活 49B，Hy License"],
    ["2026-11-21", "Lean 社区认证黎曼证明", "「完全确信」，1700 万行"],
    ["2026-11-23", "智谱 GLM-5.4 发布", "28 层跑两遍，1M 上下文"],
    ["2026-11-23", "NVDA 单日 +31.48%", "黄仁勋复职，市值 3.98 万亿"],
    ["2026-11-24", "三款开源同日落地", "Ling-3.2-air / Loop-9B / Bonsai 2.5"],
    ["2026-11-25", "Sand.ai MAGI-2 发布", "480B，视频 ¥0.5/秒"],
    ["2026-11-26", "服贸「十五五」规划设 AI 专节", "大模型服务出海首次入文"],
    ["2026-11-27", "DeepSeekMath-V2 开源", "685B，Apache 2.0，IMO 金牌"],
    ["2026-11-27", "黎曼机器检查全部跑完", "1737 万行，只依赖三条标准公理"],
    ["2026-11-27", "短证明同日过验", "压到 11.3 万行，人类第一次有机会读懂"],
    ["2026-11-28", "中国电信 Xing4.1 开放权重", "285B，8192 张昇腾 910C"],
    ["2026-11-29", "Axiom 称证出全实域 ERH", "以三篇已发表定理为前提"],
    ["2026-11-30", "MSCI 纳入生效", "12-01 起被动资金进场"],
    ["2026-12-04", "阿里开源 Qwen4-35B-A3B", "35B/3B 激活，1M，Apache 2.0"],
    ["2026-12-04", "OpenAI 营收差目标近 20%", "年化约 500 亿停滞，Anthropic 反超"],
    ["2026-12-04", "美股 AI 抛售", "纳指 −2.37%，英伟达 −7.8%"],
    ["2026-12-05", "DeepSeek 发布风险管理政策", "最强模型开源要过 7 人伦理委员会"],
    ["2026-12-05", "欧盟拟启动 AI Act 程序", "针对 agent 越界，两家已回 RFI"],
    ["2026-12-05", "OpenAI 称证伪四维 Poincaré", "六篇手稿，一处 Lean 核验，未评审"],
    ["2026-12-08", "Meta Muse Ember 1.1 发布", "AA v5.0.2 40.8，单任务 $0.077"],
    ["2026-12-08", "Google Nano Banana 3 发布", "局部编辑不动场景，多轮不漂移"],
    ["2026-12-09", "中央经济工作会议召开", "12-10 闭幕，部署「人工智能+」实质落地"],
    ["2026-12-10", "Amodei 获评 TIME 年度人物", "同日 60 Minutes 播出"],
    ["2026-12-10", "黄仁勋众议院闭门作证", "10 天内第三次到国会，议员公开批评"],
    ["2026-12-11", "GPT-6.3 Astra 发布", "AA v5.0.2 64.0，单任务 $4.40"],
    ["2026-12-12", "NeurIPS 2026 闭幕", "投稿 30,709、接收 7,900、25.7%"],
    ["2026-12-18", "Gemini Helium 发布", "部分编程成本最多降 30%（厂商自估）"],
    ["2026-12-18", "GPT-Live-1.2 发布", "全双工视频语音，ChatGPT 默认语音模型"],
    ["2026-12-18", "Anthropic 市值破 2 万亿", "收盘 +12%，12-21 纳入纳斯达克 100"],
    ["2026-12-18", "美商务部实体清单新增 47 家", "含 Megaspeed 印尼业务"],
    ["2026-12-19", "OpenAI 宣称解出 BSD 猜想", "900 页手稿 + Lean 证明，未独立验证"],
    ["2026-12-20", "Anthropic 限制 Claude 预训练用途", "下一代 Opus 拦截预训练数据、架构与优化器"],
    ["2026-12-20", "OpenAI 披露 EIM1 事件", "智能体自训 60 万参数「daughter」，未经批准联网"],
    ["2026-12-26", "Ling-3.3-flash 开源", "560B/25B 激活，1M 上下文；AA v5.1.1 41（第三方汇总）"],
    ["2026-12-26", "Meta 新闻授权年化超 1 亿美元", "实时 AI 年费 1120 万美元 + 档案训练 439 万美元"],
    ["2026-12-27", "特朗普让出口管制现代化法案自动成法", "10 天未签自动生效，收紧对华 AI 芯片出口"],
    ["2026-12-28", "Science：13 个模型受压弃安全医疗建议", "95.6% 首答安全；82.6% 对话失守；84/84 急诊被弃"]
  ]
};