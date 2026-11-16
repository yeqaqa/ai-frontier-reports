from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HDR_BG = "1F2937"
HDR_FG = "FFFFFF"
SUB_BG = "E8EDF2"
C_ROW_BG = "FFF6DF"
TITLE_FG = "111827"
ACCENT = "1F6F5C"

thin = Side(style="thin", color="D5DBE1")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)

def header(ws, row, values, widths=None):
    for i, v in enumerate(values, start=1):
        c = ws.cell(row=row, column=i, value=v)
        c.font = Font(bold=True, color=HDR_FG, size=10)
        c.fill = PatternFill("solid", fgColor=HDR_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BORDER
    ws.row_dimensions[row].height = 34
    if widths:
        for i, w in enumerate(widths, start=1):
            ws.column_dimensions[get_column_letter(i)].width = w

def body(ws, start_row, rows, widths=None, mono_cols=(), c_row_indexes=()):
    for r, row in enumerate(rows, start=start_row):
        for i, v in enumerate(row, start=1):
            c = ws.cell(row=r, column=i, value=v)
            c.font = Font(size=10)
            c.border = BORDER
            c.alignment = Alignment(vertical="top", wrap_text=True,
                                    horizontal="right" if i in mono_cols else "left")
            if (r - start_row) in c_row_indexes:
                c.fill = PatternFill("solid", fgColor=C_ROW_BG)

wb = Workbook()

# --- 00 一页结论 ---
ws = wb.active
ws.title = "00-一页结论"
ws["A1"] = "AI 进步汇报表 · 2026-11（样表）"
ws["A1"].font = Font(bold=True, size=16, color=TITLE_FG)
ws["A2"] = "口径：定价=官方价目·美元/百万 token；官方自评一律注〔未独立复现〕；第三方基准取 Artificial Analysis 等独立榜单。"
ws["A2"].font = Font(size=9, color="5B6670")
ws["A3"] = "怎么读：3 分钟看本页 → 10 分钟看「01-总表」按列排序 → 要溯源看「03-趋势与缺口」。"
ws["A3"].font = Font(size=9, color="5B6670")

ws["A5"] = "本月三件大事"
ws["A5"].font = Font(bold=True, size=12, color=ACCENT)
events = [
    ("1", "Anthropic 把可验证的硬任务当卖点", "30 小时形式化证明费马大定理、从零设计三个电子器件；能力叙事从刷榜转向科学产出。", "anthropic.com/news"),
    ("2", "Google 用 $1.50 的模型打平自家 $2 旗舰", "前沿能力价格带整体下移，agent 场景单位成本被重新定价。", "blog.google"),
    ("3", "Anthropic 启动 IPO", "S-1 于 10-26 公开提交、11-02 修订；此后财报成为行业景气度的一手数据。", "sec.gov EDGAR"),
]
r = 6
for n, title, why, src in events:
    ws.cell(row=r, column=1, value=n).font = Font(bold=True, size=11, color=ACCENT)
    ws.cell(row=r, column=2, value=title).font = Font(bold=True, size=10)
    ws.cell(row=r, column=3, value=why).font = Font(size=10)
    ws.cell(row=r, column=3).alignment = Alignment(wrap_text=True, vertical="top")
    ws.cell(row=r, column=4, value=src).font = Font(size=9, color="5B6670")
    r += 1

r += 1
ws.cell(row=r, column=1, value="各维度冠军").font = Font(bold=True, size=12, color=ACCENT)
r += 1
champ_hdr_row = r
header(ws, r, ["维度", "本月第一", "数值", "依据"], widths=[16, 30, 22, 26, 34])
champs = [
    ("综合智能（第三方）", "Gemini 4 Hydrogen", "AA 智能指数 51", "Artificial Analysis"),
    ("输入单价最低", "Gemini 4 Hydrogen", "$1.50/M", "官方价目"),
    ("上下文", "Gemini 4 Hydrogen / Qwen4-Max", "1M", "官方页"),
    ("开源可得性", "腾讯 Hy4", "权重全开", "HuggingFace / ModelScope"),
    ("硬科学任务", "Claude Fable 5.2", "30h 形式化证明", "厂商自评〔未独立复现〕"),
]
body(ws, champ_hdr_row + 1, champs)
ws.column_dimensions["B"].width = 30
ws.column_dimensions["C"].width = 40

# --- 01 总表 ---
ws2 = wb.create_sheet("01-总表")
cols = ["厂商", "模型（当月动作）", "时间", "定位", "上下文", "输入价 $/M", "输出价 $/M",
        "输出速度 t/s", "首 token 延迟 s", "官方自评〔未独立复现〕", "第三方基准", "多模态",
        "接入方式", "本月变化", "一句话建议", "信源"]
widths = [14, 24, 11, 26, 9, 11, 11, 12, 13, 34, 24, 22, 18, 14, 34, 8]
header(ws2, 1, cols, widths=widths)
rows = [
    ["Anthropic", "Claude Fable 5.2", "2026-11-09", "前沿推理与编码，长周期硬任务", "未披露", 8, 40,
     "未获取", "未获取", "速度较 5.1 快 ≤30%；30h 形式化证明费马大定理", "未获取", "文本+图像",
     "API", "⚡首发", "长周期硬任务、形式化验证，贵但敢接", "A"],
    ["Google", "Gemini 4 Hydrogen", "2026-11-12", "agentic workflows 的 daily driver", "1M（全窗同价）", 1.5, 7.5,
     "未获取", "未获取", "Terminal-Bench 4.1 57%；Vals Tax Agent Bench 52.3%",
     "AA 智能指数 51（xhigh 54）", "文本+图像+音频+视频", "API / Vertex", "⚡首发",
     "日常 agent 流水线主力，性价比最高", "A（分数转述 C）"],
    ["腾讯", "Hy4（正式版）", "2026-11-04", "开源旗舰，首次视觉+computer use", "未披露", "未获取", "未获取",
     "未获取", "未获取", "指令遵循、长上下文、长程 agent 改进", "未获取", "视觉+computer use",
     "API / 开源权重", "⚡首发 🆕开源", "要自托管、要 computer use 的首选", "A"],
    ["阿里巴巴", "Qwen4-Max", "2026-11-16", "专业工具调用与长程交付", "1M", "未获取", "未获取",
     "未获取", "未获取", "编程基准 75.7（二手转述）", "AA 智能指数 43（第 9）", "原生视觉",
     "API（Max 系列历史仅 API）", "⚡首发", "中文工具调用链，但整行仅二手信源", "C"],
]
body(ws2, 2, rows, mono_cols=(6, 7, 8, 9), c_row_indexes=(3,))
ws2.freeze_panes = "C2"
ws2.auto_filter.ref = "A1:P5"
for i in (6, 7):
    for rr in range(2, 6):
        c = ws2.cell(row=rr, column=i)
        c.number_format = "0.00" if isinstance(c.value, (int, float)) else "General"

# --- 02 分维冠军 ---
ws3 = wb.create_sheet("02-分维冠军")
header(ws3, 1, ["维度", "本月第一", "数值", "第二", "差距 / 说明"], widths=[18, 30, 22, 30, 40])
body(ws3, 2, [
    ["综合智能（AA）", "Gemini 4 Hydrogen", 51, "Qwen4-Max", "差 8 分；Anthropic、腾讯无第三方数据"],
    ["输入单价", "Gemini 4 Hydrogen", 1.5, "Claude Fable 5.2", "5.3 倍差距（1.5 vs 8.0）"],
    ["输出单价", "Gemini 4 Hydrogen", 7.5, "Claude Fable 5.2", "5.3 倍差距（7.5 vs 40）"],
    ["上下文", "Gemini 4 Hydrogen / Qwen4-Max", "1M", "—", "两家同价同窗；其余未披露"],
    ["开源可得性", "腾讯 Hy4", "权重全开", "—", "本月唯一放权重的旗舰"],
    ["硬科学任务", "Claude Fable 5.2", "30h 证明", "—", "厂商自评，无第三方复现"],
], mono_cols=(3,))

# --- 03 趋势与缺口 ---
ws4 = wb.create_sheet("03-趋势与缺口")
ws4["A1"] = "趋势判读"
ws4["A1"].font = Font(bold=True, size=12, color=ACCENT)
header(ws4, 2, ["#", "趋势", "表内依据"], widths=[6, 52, 56])
body(ws4, 3, [
    ["1", "价格带两周内被四家同时挤压", "输入 $1.50–8，输出 $7.50–40，最高差 5.3 倍"],
    ["2", "1M 上下文成为旗舰标配且全窗同价", "Gemini 4 Hydrogen、Qwen4-Max 均标 1M"],
    ["3", "开源追平闭源的时间差继续缩短", "腾讯 Hy4 转正并放出权重"],
    ["4", "速度与延迟数据普遍不公开，无法横向比较", "四家全部「未获取」，第三方榜单亦缺"],
])
start = 9
ws4.cell(row=start, column=1, value="口径与缺口").font = Font(bold=True, size=12, color=ACCENT)
header(ws4, start + 1, ["项", "说明"], widths=[6, 52, 56])
body(ws4, start + 2, [
    ["1", "参数规模：Anthropic、Google、腾讯均未披露，该列已从总表移除，不制造空列。"],
    ["2", "定价：腾讯 Hy4、阿里 Qwen4-Max 官方价目未获取，仅 OpenRouter 转述，按规范留空。"],
    ["3", "厂商覆盖：本期未检索到 OpenAI / Meta / DeepSeek / 月之暗面 正式发布，不列空行。"],
    ["4", "精度提示：Qwen4-Max 整行来自二手聚合（C 级），已整行标黄。"],
], widths=[6, 52, 56])
for rr in range(start + 2, start + 6):
    ws4.merge_cells(start_row=rr, start_column=2, end_row=rr, end_column=3)

wb.save(r"AI进步汇报表/AI进步汇报表-2026-11-样表.xlsx")
print("saved")
