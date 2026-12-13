#!/usr/bin/env python3
"""把 analyze.py 的 JSON 渲染成 Markdown 表(插进 REPORT.md 用)。

用法:python report.py ../results/core.json [--tier 名字] > ../results/core.md
"""
import argparse
import json

SCEN_NAME = {
    "chat": "对话",
    "news": "新闻",
    "wiki": "百科",
    "poetry": "诗词",
    "qa": "问答",
    "word": "词语",
    "name": "人名地名",
}


def pct(x, d=1):
    return "—" if x is None else f"{100 * x:.{d}f}%"


def signed(x, d=1):
    return f"{100 * x:+.{d}f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("analysis")
    ap.add_argument("--tier", default="")
    args = ap.parse_args()
    d = json.load(open(args.analysis))
    full = ",".join(d["full_subset"])
    table = d["table"]
    scen = d["scenarios"]
    singles = [k for k in table if "," not in k]
    singles.sort(key=lambda k: -table[k]["all"]["top1"])

    print(f"### {args.tier}\n" if args.tier else "")
    print(f"全集:`{full}`,完整样本 {d['complete']} 条(每个场景 {d['complete'] // max(1, len(scen))} 条上下)。\n")

    print("**首选整句命中率(top1),按场景**\n")
    head = "| 方案 | 总体 | " + " | ".join(SCEN_NAME.get(s, s) for s in scen) + " |"
    print(head)
    print("|" + " --- |" * (len(scen) + 2))
    for k in singles + [full]:
        label = f"**融合 {len(d['full_subset'])} 路**" if k == full else k
        row = table[k]
        cells = [pct(row["all"]["top1"])] + [pct(row[s]["top1"]) for s in scen]
        print(f"| {label} | " + " | ".join(cells) + " |")
    o = d["oracle_top1"]
    print("| 上限(任一单引擎首选对) | " + " | ".join([pct(o["all"])] + [pct(o[s]) for s in scen]) + " |")
    print()

    print("**其他指标(总体)**\n")
    print("| 方案 | top1 | top5(首页) | top15(三页) | 首选字错误率 | 首字正确 |")
    print("| --- | --- | --- | --- | --- | --- |")
    for k in singles + [full]:
        m = table[k]["all"]
        label = f"**融合 {len(d['full_subset'])} 路**" if k == full else k
        print(f"| {label} | {pct(m['top1'])} | {pct(m['top5'])} | {pct(m['top15'])} | {pct(m['cer'])} | {pct(m['first'])} |")
    print()

    print("**成对比较:融合 − 对照(百分点,95% 置信区间,McNemar p)**\n")
    print("| 对照 | 指标 | 范围 | 融合 | 对照 | 差 | 95% CI | 融合独对 | 对照独对 | p |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for p in d["pairs"]:
        if p["vs"] not in singles or p["scenario"] not in ("all",):
            continue
        print(
            f"| {p['vs']} | {p['metric']} | 总体 | {pct(p['fused'])} | {pct(p['other'])} | {signed(p['diff'])} | "
            f"[{signed(p['lo'])}, {signed(p['hi'])}] | {p['fused_only']} | {p['other_only']} | {p['p']:.2g} |"
        )
    print()
    best = d["best_single"]
    print(f"**融合 vs 最强单引擎 `{best}`,按场景(top1,百分点)**\n")
    print("| 场景 | n | 融合 | 最强单引擎 | 差 | 95% CI | p |")
    print("| --- | --- | --- | --- | --- | --- | --- |")
    for p in d["pairs"]:
        if p["vs"] == best and p["metric"] == "top1":
            name = "总体" if p["scenario"] == "all" else SCEN_NAME.get(p["scenario"], p["scenario"])
            print(
                f"| {name} | {p['n']} | {pct(p['fused'])} | {pct(p['other'])} | {signed(p['diff'])} | "
                f"[{signed(p['lo'])}, {signed(p['hi'])}] | {p['p']:.2g} |"
            )
    print()
    print("**按句长(字数)分档,top1**\n")
    print("| 字数 | n | 融合 | 最强单引擎 | 差 |")
    print("| --- | --- | --- | --- | --- |")
    for b in d["by_length"]:
        print(f"| {b['chars']} | {b['n']} | {pct(b['fused'])} | {pct(b['best_single'])} | {signed(b['fused'] - b['best_single'])} |")
    print()
    print("**一致性:单引擎首选对的个数 → 融合首选命中率**\n")
    print("| 首选对的单引擎数 | 输入数 | 融合首选命中率 |")
    print("| --- | --- | --- |")
    for a in d["agreement"]:
        print(f"| {a['engines_correct']} | {a['n']} | {pct(a['fused_top1'])} |")
    print()
    print("**引擎数曲线(所有 k 路子集的 top1:平均 / 最小 / 最大)**\n")
    print("| 路数 | 子集数 | 平均 | 最小 | 最大 |")
    print("| --- | --- | --- | --- | --- |")
    for c in d["size_curve"]:
        print(f"| {c['k']} | {c['subsets']} | {pct(c['mean'])} | {pct(c['min'])} | {pct(c['max'])} |")


if __name__ == "__main__":
    main()
