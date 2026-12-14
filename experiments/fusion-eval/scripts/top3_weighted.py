#!/usr/bin/env python3
"""前三名加权评分:简单多数投票的融合,是否好于各个单引擎。

融合由 `fuse_vote.py` 做(简单多数投票,没有锚点和引擎优先级,与引擎顺序无关;规则见它的文件头)。
本脚本只读它的输出,把评分从"首选对不对"换成"前三名里有没有、排第几":

    整句答案排第 1 得 5 分、第 2 得 3 分、第 3 得 2 分,其余(第 4 名及以后、没有)0 分。
    每个输入至多得一次分,满分 5 分。"加权得分" = 平均分 ÷ 5,写成百分数:全部排第 1 为 100%,
    与 top1 命中率同一量纲,第 2、3 名各拿 60%、40% 的分。

输入需要包含:10 个单引擎、以及 F、C、W 三层各自的全部引擎的子集(`--emit-subsets` 会打印这 13 行)。

用法:
    python top3_weighted.py --emit-subsets > subsets_top3.txt
    python fuse_vote.py --corpus ../corpus/corpus.jsonl --raw ../data/raw_20261213.jsonl.xz --subsets subsets_top3.txt --out fused_top3.json
    python top3_weighted.py --fused fused_top3.json > ../results/top3_weighted_tables.md
"""
import argparse
import json
import math

import numpy as np

RNG_SEED = 20261213
BOOT = 10000
ENGINES = ["doubao", "wanxiang", "rime-frost", "rime-ice", "qingjian", "libime", "sogou", "xunfei", "qqpinyin", "baidu"]
# 层:参与融合的引擎集合(与 REPORT.md 的分层一致)。投票融合与引擎顺序无关,所以集合内的顺序没有意义。
TIERS = {
    "F": ["doubao", "rime-frost", "rime-ice", "qingjian", "libime"],
    "C": ["doubao", "rime-frost", "rime-ice", "qingjian", "libime", "sogou", "xunfei", "qqpinyin", "baidu"],
    "W": ENGINES,
}
# 主权重:名次 → 分。数组下标是名次(0 表示没有)。
W_MAIN = np.array([0, 5, 3, 2] + [0] * 13, dtype=np.int16)
SCEN_NAME = {"chat": "对话", "news": "新闻", "wiki": "百科", "poetry": "诗词", "qa": "问答", "word": "词语", "name": "人名地名"}
WEIGHT_SETS = [
    ("主方案 5/3/2", (5, 3, 2)),
    ("3/2/1", (3, 2, 1)),
    ("只看第 1 名(top1)", (1, 0, 0)),
    ("前三名等权(前三名命中)", (1, 1, 1)),
]


def key(subset):
    return ",".join(subset)


def score(rank, w=W_MAIN):
    return w[np.clip(rank, 0, 16)]


def wscore(rank, mask, w=W_MAIN):
    return float(score(rank[mask], w).mean() / int(w.max()))


def boot_diff(a, b, rng):
    """成对自助:返回 (均值差, 下界, 上界, 近似 p)。a、b 是整数得分向量。

    每个输入的差只取有限几个整数值,所以"重采样 n 个输入再求均值"等价于从
    Multinomial(n, 各差值的占比) 抽一组计数(与 analyze.py 的 boot_diff 同一个道理,只是差值不止 ±1)。
    p 用正态近似(n 很大):均值差除以标准误。
    """
    d = a.astype(np.int16) - b.astype(np.int16)
    n = len(d)
    vals, cnt = np.unique(d, return_counts=True)
    means = rng.multinomial(n, cnt / n, size=BOOT) @ vals / n
    mean = float(d.mean())
    se = float(d.std(ddof=1) / math.sqrt(n))
    p = 1.0 if se == 0 else math.erfc(abs(mean / se) / math.sqrt(2))
    return mean, float(np.percentile(means, 2.5)), float(np.percentile(means, 97.5)), p


def fmt_p(p):
    return "<1e-300" if p < 1e-300 else (f"{p:.1e}" if p < 0.001 else f"{p:.3f}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fused", help="fuse_vote.py 的输出")
    ap.add_argument("--emit-subsets", action="store_true", help="打印需要融合的 13 个子集")
    a = ap.parse_args()
    if a.emit_subsets:
        for e in ENGINES:
            print(e)
        for eng in TIERS.values():
            if len(eng) > 1:
                print(key(eng))
        return

    doc = json.load(open(a.fused))
    res = {key(r["subset"]): np.array(r["rank"], dtype=np.int16) for r in doc["results"]}
    scen = np.array(doc["scenarios"])
    n = len(scen)
    cov = {k: np.array(v, dtype=bool) for k, v in doc["coverage"].items()}
    complete = np.ones(n, dtype=bool)
    for e in ENGINES:
        complete &= cov[e]
    nc = int(complete.sum())
    top = int(W_MAIN.max())
    pp = lambda x: 100 * x / top
    scenarios = [s for s in SCEN_NAME if s in set(scen[complete])]
    rng = np.random.default_rng(RNG_SEED)
    single = {e: res[e] for e in ENGINES}
    fused = {t: res[key(eng)] for t, eng in TIERS.items()}
    out = []
    P = out.append

    # ---- 1. 单引擎
    P(f"## 1. 单引擎(不融合),全量 {nc} 条\n")
    P("| 引擎 | 第 1 名 | 第 2 名 | 第 3 名 | 前三名命中 | 加权得分 | 按加权得分的名次 | 按 top1 的名次 |")
    P("| --- | --- | --- | --- | --- | --- | --- | --- |")
    ws = {e: wscore(single[e], complete) for e in ENGINES}
    t1 = {e: float((single[e][complete] == 1).mean()) for e in ENGINES}
    rk_w = {e: i + 1 for i, e in enumerate(sorted(ENGINES, key=lambda e: -ws[e]))}
    rk_1 = {e: i + 1 for i, e in enumerate(sorted(ENGINES, key=lambda e: -t1[e]))}
    for e in sorted(ENGINES, key=lambda e: -ws[e]):
        r = single[e][complete]
        P(f"| `{e}` | {100 * (r == 1).mean():.1f}% | {100 * (r == 2).mean():.1f}% | {100 * (r == 3).mean():.1f}% | "
          f"{100 * ((r >= 1) & (r <= 3)).mean():.1f}% | **{100 * ws[e]:.1f}%** | {rk_w[e]} | {rk_1[e]} |")
    best = max(ENGINES, key=lambda e: ws[e])
    P(f"\n10 个单引擎的平均加权得分 {100 * np.mean(list(ws.values())):.1f}%;最强 `{best}`({100 * ws[best]:.1f}%)。")
    P("QQ 拼音、搜狗、讯飞的桥接只给首页 5 个候选,百度 9 个;前三名都在首页内,深度不影响这里的比较。\n")

    # ---- 2. 投票融合 vs 单引擎
    P("## 2. 简单多数投票的融合对单引擎\n")
    P("每个引擎给自己的第 1 项投 1 票,按票数排;同票按各引擎名次倒数之和排。没有锚点,没有优先级,所有引擎地位相同。\n")
    P("| 层 | 路数 | 融合 top1 | 融合前三名命中 | 融合加权得分 | 最强单引擎(加权) | 融合 − 最强 | 95% CI | p | 融合 − 单引擎平均 |")
    P("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for t, eng in TIERS.items():
        fr = fused[t]
        b = max(eng, key=lambda e: ws[e])
        m, lo, hi, p = boot_diff(score(fr[complete]), score(single[b][complete]), rng)
        fw = wscore(fr, complete)
        avg = float(np.mean([ws[e] for e in eng]))
        P(f"| {t} | {len(eng)} 路 | {100 * (fr[complete] == 1).mean():.1f}% | {100 * ((fr[complete] >= 1) & (fr[complete] <= 3)).mean():.1f}% | "
          f"**{100 * fw:.1f}%** | `{b}` {100 * ws[b]:.1f}% | **{pp(m):+.1f}** | [{pp(lo):+.1f}, {pp(hi):+.1f}] | {fmt_p(p)} | {100 * (fw - avg):+.1f} |")
    P("\n层 W(10 路)的融合对每一个单引擎,加权得分差(百分点):\n")
    P("| 对照单引擎 | 单引擎加权得分 | 融合 − 单引擎 | 95% CI | p | 同一对比下 top1 的差(参考) |")
    P("| --- | --- | --- | --- | --- | --- |")
    fw10 = fused["W"]
    wins = 0
    for e in sorted(ENGINES, key=lambda e: -ws[e]):
        m, lo, hi, p = boot_diff(score(fw10[complete]), score(single[e][complete]), rng)
        d1 = 100 * ((fw10[complete] == 1).mean() - (single[e][complete] == 1).mean())
        wins += m > 0
        P(f"| `{e}` | {100 * ws[e]:.1f}% | {pp(m):+.1f} | [{pp(lo):+.1f}, {pp(hi):+.1f}] | {fmt_p(p)} | {d1:+.1f} |")
    P(f"\n融合高于 10 个单引擎里的 {wins} 个(点估计);各行 p 没有做多重比较校正。\n")

    # ---- 3. 名次分布
    P("## 3. 答案的名次分布(层 W,10 路)\n")
    P("占全部输入的比例:\n")
    P("| | 第 1 名 | 第 2 名 | 第 3 名 | 第 4 到 15 名 | 没有 |")
    P("| --- | --- | --- | --- | --- | --- |")
    for label, r in (("投票融合(10 路)", fw10[complete]), (f"最强单引擎 `{best}`", single[best][complete]), ("`doubao`", single["doubao"][complete])):
        P(f"| {label} | {100 * (r == 1).mean():.1f}% | {100 * (r == 2).mean():.1f}% | {100 * (r == 3).mean():.1f}% | "
          f"{100 * (r >= 4).mean():.1f}% | {100 * (r == 0).mean():.1f}% |")

    # ---- 4. 敏感性
    P("\n## 4. 换打分方式,结论变吗(层 W,10 路)\n")
    P("融合 − 最强单引擎的差(百分点;每种打分方式各自选出最强的单引擎):\n")
    P("| 打分方式 | 融合 | 最强单引擎 | 差 | 95% CI |")
    P("| --- | --- | --- | --- | --- |")
    for label, (w1, w2, w3) in WEIGHT_SETS:
        w = np.zeros(17, dtype=np.int16)
        w[1], w[2], w[3] = w1, w2, w3
        tw = int(w.max())
        fsc = score(fw10[complete], w)
        bb = max(ENGINES, key=lambda e: score(single[e][complete], w).mean())
        bsc = score(single[bb][complete], w)
        m, lo, hi, _ = boot_diff(fsc, bsc, rng)
        P(f"| {label} | {100 * fsc.mean() / tw:.1f}% | `{bb}` {100 * bsc.mean() / tw:.1f}% | {100 * m / tw:+.1f} | [{100 * lo / tw:+.1f}, {100 * hi / tw:+.1f}] |")

    # ---- 5. 各场景
    P(f"\n## 5. 各场景(层 W,10 路,每场景 {nc // len(scenarios)} 条)\n")
    P("| 场景 | 融合 | 各单引擎平均 | 融合 − 平均 | 最强单引擎(加权) | 融合 − 最强 | 95% CI |")
    P("| --- | --- | --- | --- | --- | --- | --- |")
    for s in scenarios:
        mk = complete & (scen == s)
        fw = wscore(fw10, mk)
        sw = {e: wscore(single[e], mk) for e in ENGINES}
        bs = max(ENGINES, key=lambda e: sw[e])
        m, lo, hi, _ = boot_diff(score(fw10[mk]), score(single[bs][mk]), rng)
        av = float(np.mean(list(sw.values())))
        P(f"| {SCEN_NAME[s]} | {100 * fw:.1f}% | {100 * av:.1f}% | {100 * (fw - av):+.1f} | `{bs}` {100 * sw[bs]:.1f}% | {pp(m):+.1f} | [{pp(lo):+.1f}, {pp(hi):+.1f}] |")

    print("\n".join(out))


if __name__ == "__main__":
    main()
