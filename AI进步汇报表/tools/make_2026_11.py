
import io
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HDR_BG="1F2937"; HDR_FG="FFFFFF"; SUB_BG="E8EDF2"; C_ROW_BG="FFF6DF"; TITLE_FG="111827"; ACCENT="1F6F5C"
thin=Side(style="thin", color="D5DBE1"); BORDER=Border(left=thin,right=thin,top=thin,bottom=thin)

def header(ws,row,values,widths=None):
    for i,v in enumerate(values,start=1):
        c=ws.cell(row=row,column=i,value=v)
        c.font=Font(bold=True,color=HDR_FG,size=10); c.fill=PatternFill("solid",fgColor=HDR_BG)
        c.alignment=Alignment(horizontal="center",vertical="center",wrap_text=True); c.border=BORDER
    ws.row_dimensions[row].height=36
    if widths:
        for i,w in enumerate(widths,start=1):
            ws.column_dimensions[get_column_letter(i)].width=w

def body(ws,start_row,rows,mono_cols=(),c_rows=()):
    for r,row in enumerate(rows,start=start_row):
        for i,v in enumerate(row,start=1):
            c=ws.cell(row=r,column=i,value=v); c.font=Font(size=10); c.border=BORDER
            c.alignment=Alignment(vertical="top",wrap_text=True,horizontal="right" if i in mono_cols else "left")
            if (r-start_row) in c_rows: c.fill=PatternFill("solid",fgColor=C_ROW_BG)

COLS=["厂商","模型（当月动作）","时间","定位","上下文","输入价 $/M","输出价 $/M","输出速度 t/s","首 token 延迟 s",
      "官方自评〔未独立复现〕","第三方基准","多模态","接入方式","本月变化","一句话建议","信源等级"]
W=[13,26,11,26,13,11,11,11,12,34,30,18,26,10,34,9]

R=[
 ["Anthropic","Claude Fable 5.2 / Mythos 5.2（首发）","2026-11-09","前沿推理与长周期硬任务；Mythos 同能力但需认证","1M（输出上限 128K）",8,40,"未获取","未获取",
  "30 小时形式化证明费马大定理、从零设计 3 个电子器件、解 2 个黑洞物理开放问题；速度较 5.1 快 ≤30%",
  "AA 智能指数 64.8，全榜第 1（AA v5.0.1，11-30）","文本+图像","API；Mythos 需 Life Sciences / Cyber 认证","⚡首发",
  "难度最高、结果可验证的硬任务；fast mode 2.5× 速度但价格翻倍 $16/$80","A"],
 ["OpenAI","GPT-6.2 Astra（首发）","2026-11-17","最难的多步项目：幻灯片、表格、代码、3D 交付","1.05M（输入上限 922K）",8,40,"未获取","未获取",
  "Agents' Last Exam 比 GPT-6 Astra 高 5.2 分、比 Fable 5.2 高 5.5 分",
  "AA 智能指数 62.2，全榜第 2","文本+图像","API","⚡首发",
  "缓存输入 $0.40（降自 $1.00），长 prompt 复用的工作负载最划算","A"],
 ["OpenAI","GPT-6.2 Sol（首发）","2026-11-17","日常高效档","未获取",2,10,"未获取","未获取","未披露具体分数",
  "AA 智能指数 57","文本+图像","API","⚡首发","以约 15% 的单任务成本追平 GPT-6 Astra","A"],
 ["Google","Gemini 4 Hydrogen（首发）","2026-11-12","agentic workflows 的 daily driver","1M（全窗同价）",1.5,7.5,"未获取","未获取",
  "Terminal-Bench 4.1 57%（同门 3.8 Flash 18.2%）；Vals Tax Agent Bench 52.3%",
  "AA 智能指数 51（high）/ 54（xhigh）","文本+图像+音频+视频","API / Vertex","⚡首发",
  "便宜且 1M 同价，日常 agent 流水线的主力档","A"],
 ["Google","Gemini 4 Neon（首发）","2026-11-18","质量/成本前沿，主打编码 agent","未获取",3,15,110,"未获取",
  "Vals Index 第 2、Agent Arena 可操控性第 2",
  "AA 智能指数 61（xhigh）第 3；编码 agent 指数 59；单任务 $6.44（−17%）","文本+图像+音频","API","⚡首发",
  "每任务比 Carbon 便宜 17%、快约 15 分钟；高吞吐 agent 首选","A"],
 ["阿里","Qwen4-Max（首发）","2026-11-16","专业工具调用与长程任务交付","1M（输入上限 991K）","未获取","未获取","未获取","未获取",
  "编程基准 75.7（二手转述，未见官方原文）","AA 智能指数 43（第 9）","原生视觉","API（Max 系列历史仅 API）","⚡首发",
  "中文工具调用链可用；但整行仅二手信源，采购前须核官方价目","C"],
 ["阿里","Qwen-Audio-Jev（开源）","2026-11-29","音频判别式：输入音频+候选空间，一次前向出概率","未获取","未获取","未获取","未获取","未获取",
  "MMAU 79.23%","未获取","音频","开源权重（GitHub，MIT）","🆕开源",
  "高吞吐音频质检与审核：延迟与解析成本低于生成式","A"],
 ["腾讯","Hy4（开源）","2026-11-20","开源旗舰，首次加入视觉与 computer use","1M","未获取","未获取","未获取","未获取",
  "指令遵循、长上下文理解、长程 agent 均有改进","未获取","文本+图像+computer use",
  "开源权重（HF / ModelScope / GitCode，Tencent Hy License）","🆕开源",
  "要自托管的首选；商用前先读 Hy License，勿按 Apache 2.0 判断","A"],
 ["腾讯","Hy4 flash（开源）","2026-11-20","轻量同门，API 价更低","1M","未获取","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本+图像","开源权重","🆕开源","224B 总参 / 激活 12B，适合高并发轻任务","A"],
 ["DeepSeek","DeepSeekMath-V2（开源）","2026-11-27","数学证明与自验证（会检查自己的证明）","108K","未获取（权重免费）","未获取","未获取","未获取",
  "IMO 2025 六题解五题、CMO 2024 金牌、Putnam 2024 118/120（加长测试时计算）","未获取","文本",
  "开源权重（HF，Apache 2.0）","🆕开源","数学与形式化场景的自托管基线；比分数更值得看的是自验证","A"],
 ["其他·智谱","GLM-5.4（首发）","2026-11-23","通用编程，Loop Transformer：28 层跑两遍","1M","未获取（仅订阅制）","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本+图像","订阅（Coding Plan Lite $18 / Pro $80 / Max $168）；独立 API 待上线","⚡首发",
  "先观望：独立按量价与权重都还没放出","A"],
 ["其他·中国电信","Xing4.1-Preview（开源）","2026-11-28","agentic coding 与长程任务","1M","未获取","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本","开源权重（HF）","🆕开源",
  "285B 总参 / 激活 17B，8192 张昇腾 910C 训练；看点是全栈不含英伟达","A"],
 ["其他·PrismML","Ternary Bonsai 2.5 27B（开源）","2026-11-24","端侧私有知识工作与本地 agent","未获取","未获取","未获取","未获取","未获取",
  "约 1/9 体积保留 93.7% 编程能力","未获取","文本","开源权重（手机 / PC 可跑）","🆕开源",
  "端侧 agent 的可行解：省的是比特，不是参数","A"],
 ["其他·蚂蚁","Ling-3.2-air（开源）","2026-11-24","原生多模态开源","未获取","未获取","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本+图像","开源权重","🆕开源","1240 亿总参，单机可跑的多模态备选","B"],
 ["其他·商汤","SenseNova Loop-9B（开源）","2026-11-23","低显存循环结构，层参数复用","256K","未获取","未获取","未获取","未获取",
  "NL2Repo 41.36（对比 Qwen3.8-27B 44.60）、AIDABench 65.31（对比 65.01）","未获取","文本",
  "开源权重（4bit 约 4.9GB，256K 推理约 15GiB 显存）","🆕开源","显存吃紧的边缘部署；能力对标本档不占优","A"],
 ["其他·Sarvam","Sarvam-105B-1711（开源）","2026-11-22","印度多语种对话 agent","未获取",0.15,"—（混合计价）","未获取","未获取",
  "8 项对话 agent benchmark 均分 42.6→73.9","未获取","文本","开源权重（BF16 / 65GB NVFP4）","🆕开源",
  "B200 训练；混合价 $0.15/M，较上代降 2/3","A"],
 ["其他·蚂蚁","LingSante-3.1-flash-MXFP4（开源）","2026-11-22","医疗垂类 MoE","262K","未获取","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本","开源权重（检查点约 291.72 GiB）","🆕开源",
  "医疗私有化可选，但显存门槛高（需多卡）","B"],
 ["其他·Sand.ai","MAGI-2（首发）","2026-11-25","视频+音频原生联合生成","未获取","¥0.5 / 秒","¥0.5 / 秒","未获取","未获取",
  "480B 参数；原生 30 秒 1080P 视频+音频","未获取","视频+音频","API；权重称将开源（尚未开放）","⚡首发",
  "视频生成单价约 Seedance 2.5 的 1/10，选型先看可用性","B"],
 ["其他·Cognition","SWE-2.1（升级）","2026-11-24","纯强化学习训练的编程模型","未获取","未获取","未获取","未获取","未获取",
  "未披露具体分数","未获取","文本","API","↑升级","编程 agent 专项，适合放进 CI 类流水线","A"],
]

wb=Workbook()

# 00 一页结论
ws=wb.active; ws.title="00-一页结论"
ws["A1"]="AI 进步汇报表 · 2026-11"; ws["A1"].font=Font(bold=True,size=16,color=TITLE_FG)
ws["A2"]="口径：定价＝官方价目·美元/百万 token（人民币另注）；「官方自评」一律注〔未独立复现〕，与第三方基准分列两栏，永不合并；缺数据写「未获取」，不推断、不用第三方报价顶替。"
ws["A2"].font=Font(size=9,color="5B6670"); ws["A2"].alignment=Alignment(wrap_text=True,vertical="top")
ws.merge_cells("A2:D2"); ws.row_dimensions[2].height=28
ws["A3"]="怎么读：3 分钟看本页 → 10 分钟看「01-总表」按任一列排序 → 要溯源/要采购看「03-趋势与缺口」。"
ws["A3"].font=Font(size=9,color="5B6670")
ws["A5"]="本月三件大事"; ws["A5"].font=Font(bold=True,size=12,color=ACCENT)
events=[
 ("1","前三名的分差被压到 3.8 分，价格没跟着收敛",
  "AA 智能指数 11-30 前三：Fable 5.2 64.8、GPT-6.2 Astra 62.2、Gemini 4 Neon 61；但输入价是 $8 / $8 / $3。能力在收敛，价差仍是 2.7 倍——采购的判断依据从「谁最强」转向「够用且每任务便宜」。",
  "artificialanalysis.ai（经 benchleader 汇总）"),
 ("2","前沿模型公司第一次被公开市场定价，且一周内走完破发到回补",
  "Anthropic 11-19 定价 $83 挂牌，首日开盘 $111.50，11-24 破发、11-25 收 77.93，11-27 回 91.88，11-30 收盘后纳入 MSCI，12-01 生效。此后季度财报成为判断行业景气的一手数据，股价波动本身也成了算力预算的先行指标。",
  "sec.gov / msci.com / reuters.com"),
 ("3","黎曼猜想的机器检查全部跑完，评审标准被改了一次",
  "11-21 Lean / Mathlib 社区认证「完全确信」，11-27 MIT 验证页显示全部检查完成：1737 万行、五个主定理只依赖三条标准公理、两个独立内核与 lean4lean 全通过。分水岭不是「AI 解了难题」，是数学界接受了没人读懂的证明。",
  "math.mit.edu/~drew/grh/"),
]
r=6
for n,t,why,src in events:
    ws.cell(row=r,column=1,value=n).font=Font(bold=True,size=11,color=ACCENT)
    c2=ws.cell(row=r,column=2,value=t); c2.font=Font(bold=True,size=10); c2.alignment=Alignment(wrap_text=True,vertical="top")
    c3=ws.cell(row=r,column=3,value=why); c3.font=Font(size=10); c3.alignment=Alignment(wrap_text=True,vertical="top")
    c4=ws.cell(row=r,column=4,value=src); c4.font=Font(size=9,color="5B6670"); c4.alignment=Alignment(wrap_text=True,vertical="top")
    ws.row_dimensions[r].height=64
    r+=1

r+=1
ws.cell(row=r,column=1,value="各维度冠军").font=Font(bold=True,size=12,color=ACCENT)
r+=1
header(ws,r,["维度","本月第一","数值","第二","差距"],widths=[18,30,24,28,26])
champs=[
 ("综合智能（第三方）","Claude Fable 5.2","AA 64.8","GPT-6.2 Astra 62.2","差 2.6 分"),
 ("每任务成本（编码 agent）","Gemini 4 Neon","$6.44 / 任务","Gemini 4 Carbon","低 17%"),
 ("输入单价（闭源）","Gemini 4 Hydrogen","$1.50 / M","GPT-6.2 Sol $2.00","差 1.3 倍"),
 ("输入单价（开源可用）","Sarvam-105B-1711","$0.15 / M（混合）","—","本月最低"),
 ("上下文","6 款并列","1M 级","—","含 1.05M 的 Astra"),
 ("硬科学任务","Claude Fable 5.2","30h 形式化证明","DeepSeekMath-V2（IMO 金牌级）","前者闭源、后者开源"),
 ("视频生成单价","MAGI-2","¥0.5 / 秒","Seedance 2.5","约 1/10"),
 ("端侧可跑","Ternary Bonsai 2.5 27B","1/9 体积","SenseNova Loop-9B（4bit 4.9GB）","两条路线：省比特 / 省参数"),
]
body(ws,r+1,champs)
ws.column_dimensions["B"].width=30; ws.column_dimensions["C"].width=46

# 01 总表
ws2=wb.create_sheet("01-总表")
header(ws2,1,COLS,widths=W)
body(ws2,2,R,mono_cols=(6,7,8,9),c_rows=(5,))
ws2.freeze_panes="C2"
ws2.auto_filter.ref="A1:P%d"%(1+len(R))
for rr in range(2,2+len(R)):
    for cc in (6,7,8,9):
        c=ws2.cell(row=rr,column=cc)
        if isinstance(c.value,(int,float)): c.number_format="0.00" if c.value<100 else "0"
ws2.row_dimensions[1].height=40

# 02 分维冠军
ws3=wb.create_sheet("02-分维冠军")
header(ws3,1,["维度","本月第一","数值","依据","第二","差距 / 说明"],widths=[20,26,18,30,26,40])
body(ws3,2,[
 ["综合智能（第三方）","Claude Fable 5.2",64.8,"AA 智能指数 v5.0.1，11-30","GPT-6.2 Astra 62.2","差 2.6 分；第三 Neon 61，前三共 3.8 分"],
 ["输入单价（闭源旗舰）",'Gemini 4 Hydrogen',1.5,"官方价目","GPT-6.2 Sol",2.0,"Neon $3、Fable / Astra $8"],
 ["输出单价（闭源旗舰）","Gemini 4 Hydrogen",7.5,"官方价目","Gemini 4 Neon 15","Fable / Astra $40，最高差 5.3 倍"],
 ["编码 agent 每任务成本","Gemini 4 Neon",6.44,"AA 任务成本，11-18","Gemini 4 Carbon 7.76","−17%；耗时 21 分钟 vs 36 分钟"],
 ["上下文","Fable 5.2 / Hydrogen / Qwen4-Max / Hy4 / Hy4 flash / GLM-5.4 / Xing4.1","1M 级","各家官方页","GPT-6.2 Astra 1.05M","输出上限普遍 128K–262K"],
 ["输出速度","Gemini 4 Neon",110,"AA，t/s","—","仅此一行有实测，其余未获取"],
 ["开源可得性","腾讯 Hy4（770B/49B）","权重全开","HF / ModelScope / GitCode","DeepSeekMath-V2（685B，Apache 2.0）","许可差异大：Hy License vs Apache 2.0"],
 ["数学与形式化","DeepSeekMath-V2","IMO 金牌级〔自评〕","官方模型卡","SenseNova Loop-9B","前者 685B 开源权重，后者 9B 边缘"],
 ["视频生成","MAGI-2","¥0.5 / 秒","官方稿（B 级）","Seedance 2.5","约 1/10，缺独立评测"],
],mono_cols=(3,))

# 03 趋势与缺口
ws4=wb.create_sheet("03-趋势与缺口")
ws4["A1"]="趋势判读（每条都能在表内查到数）"; ws4["A1"].font=Font(bold=True,size=12,color=ACCENT)
header(ws4,2,["#","趋势","表内依据"],widths=[6,58,62])
body(ws4,3,[
 ["1","能力收敛、价格未收敛","AA 前三 64.8 / 62.2 / 61（3.8 分内），输入价 $8 / $8 / $3（2.7 倍）"],
 ["2","1M 上下文成为旗舰标配","19 行里 7 行标 1M 级；GPT-6.2 Astra 标到 1.05M"],
 ["3","开源权重占比过半","19 行里 10 行权重开放（含 685B 的 DeepSeekMath-V2、770B 的 Hy4）"],
 ["4","两条降本路线同时走","省参数（Hy4、Loop-9B 循环结构）与省比特（Bonsai 三值、LingSante MXFP4）"],
 ["5","速度与延迟仍是黑箱","仅 Gemini 4 Neon 有 110 t/s，19 行里 18 行「未获取」——横向比速度目前做不到"],
 ["6","视频进入按秒报价","MAGI-2 ¥0.5/秒，约为 Seedance 2.5 的 1/10"],
])
s0=10
ws4.cell(row=s0,column=1,value="口径与缺口").font=Font(bold=True,size=12,color=ACCENT)
header(ws4,s0+1,["#","项","说明"],widths=[6,58,62])
body(ws4,s0+2,[
 ["1","Qwen4-Max 整行 C 级","仅见二手聚合（af.net）转述参数与分数，阿里官方页未取到，整行已标黄；采购前须核官方价目"],
 ["2","定价缺口","腾讯 Hy4 / Hy4 flash、阿里 Qwen4-Max、DeepSeekMath-V2、智谱 GLM-5.4 官方按量价未获取；第三方渠道报价（如 $0.83/$2.50）按规范不入表"],
 ["3","速度与延迟缺口","除 Neon 外全部未获取；Artificial Analysis 未覆盖本月多数新模型"],
 ["4","厂商覆盖","本月未检索到 Meta / 字节 正式发布；月之暗面无窗口内发布，均不列空行"],
 ["5","信源说明","第三方基准数值经 benchleader 汇总页读 AA v5.0.1（11-30），非 AA 原站直读，按 C 级强度使用"],
 ["6","参数规模","多数厂商不披露，该列已取消，不制造空列"],
 ["7","上月对照","10 月无同格式表，本月「变化」列一律按首月处理，下月起可自动比对"],
])

wb.save(r"AI进步汇报表/AI进步汇报表-2026-11.xlsx")

# 回读校验
wb2=load_workbook(r"AI进步汇报表/AI进步汇报表-2026-11.xlsx")
info={"sheets":wb2.sheetnames,"freeze":wb2["01-总表"].freeze_panes,"filter":wb2["01-总表"].auto_filter.ref,
      "dims":{n:(wb2[n].max_row,wb2[n].max_column) for n in wb2.sheetnames}}

# md 版
def md_row(cells): return "| "+" | ".join("" if c is None else str(c) for c in cells)+" |"
cap=["厂商","模型（当月动作）","时间","定位","上下文","多模态","官方自评〔未独立复现〕","第三方基准"]
cost=["厂商","模型（当月动作）","输入价 $/M","输出价 $/M","输出速度 t/s","首 token 延迟 s","接入方式","本月变化","一句话建议","信源等级"]
L=[]
L.append("# AI 进步汇报表 · 2026-11\n")
L.append("- 生成时间：2026-11-30 20:05（+08:00）")
L.append("- 覆盖：本月五期《AI 前沿速递》全部模型发布，共 %d 行 × 16 列"%len(R))
L.append("- 口径：定价＝官方价目·美元/百万 token；「官方自评」一律注〔未独立复现〕，与第三方基准分列两栏；缺数据写「未获取」，不推断、不用第三方报价顶替。")
L.append("- 阅读动线：3 分钟看「一页结论」→ 10 分钟看「总表」按列排序 → 要溯源看「趋势与缺口」。\n")
L.append("## 一页结论\n")
L.append("**本月三件大事**\n")
for n,t,why,src in events:
    L.append("%s. **%s** —— %s〔%s〕"%(n,t,why,src))
L.append("\n**各维度冠军**\n")
L.append(md_row(["维度","本月第一","数值","依据"]))
L.append(md_row(["---"]*4))
for c in champs: L.append(md_row([c[0],c[1],c[2],c[3]]))
L.append("\n## 总表（一）能力与价格\n")
L.append(md_row(cap)); L.append(md_row(["---"]*len(cap)))
for row in R: L.append(md_row([row[0],row[1],row[2],row[3],row[4],row[11],row[9],row[10]]))
L.append("\n## 总表（二）成本与可得性\n")
L.append(md_row(cost)); L.append(md_row(["---"]*len(cost)))
for row in R: L.append(md_row([row[0],row[1],row[5],row[6],row[7],row[8],row[12],row[13],row[14],row[15]]))
L.append("\n## 趋势（每条可在表内查到数）\n")
for t in ["1. 能力收敛、价格未收敛：AA 前三 64.8 / 62.2 / 61（3.8 分内），输入价 $8 / $8 / $3（2.7 倍）。",
          "2. 1M 上下文成为旗舰标配：19 行里 7 行标 1M 级，GPT-6.2 Astra 标到 1.05M。",
          "3. 开源权重占比过半：19 行里 10 行权重开放，含 685B 的 DeepSeekMath-V2 与 770B 的 Hy4。",
          "4. 两条降本路线并行：省参数（循环结构）与省比特（三值量化、MXFP4）。",
          "5. 速度与延迟仍是黑箱：19 行里 18 行「未获取」，横向比速度目前做不到。",
          "6. 视频进入按秒报价：MAGI-2 ¥0.5/秒，约为 Seedance 2.5 的 1/10。"]:
    L.append("- "+t)
L.append("\n## 口径与缺口\n")
for g in ["Qwen4-Max 整行 C 级：仅二手聚合转述，官方页未取到，xlsx 里已整行标黄。",
          "定价缺口：Hy4 / Hy4 flash、Qwen4-Max、DeepSeekMath-V2、GLM-5.4 的官方按量价未获取；第三方渠道报价不入表。",
          "速度与延迟缺口：除 Gemini 4 Neon（110 t/s）外全部未获取。",
          "厂商覆盖：本月无 Meta / 字节 / 月之暗面 的窗口内发布，不列空行。",
          "第三方基准数值经 benchleader 汇总页读 AA v5.0.1（11-30），非 AA 原站直读，按 C 级强度使用。",
          "上月无同格式表，本月「变化」列按首月处理。"]:
    L.append("- "+g)
open(r"AI进步汇报表/AI进步汇报表-2026-11.md","w",encoding="utf-8").write("\n".join(L))
print(info)
print("rows", len(R), "cols", len(COLS))
