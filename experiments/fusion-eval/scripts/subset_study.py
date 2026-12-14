#!/usr/bin/env python3
"""简单多数投票:引擎个数和引擎组合对结果的影响(与引擎顺序无关)。

输入 fuse_vote.py 的输出(包含一层里所有引擎的全部子集)。
1. 按路数 k 汇总:该层所有 k 路子集的首选命中率(top1)、首页命中率(top5)的平均、最低、最高。
2. 选组合不能用同一批数据既选又评:在偶数序号输入上挑出"每个 k 里 top1 最高的子集"和"最强单引擎",
   在奇数序号输入(留出集)上比较它们,给出成对差、自助 95% CI(Multinomial,与 analyze.py 相同)和 McNemar 精确检验。
输出 Markdown。
"""
import argparse
import json
import math

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--fused", required=True)
ap.add_argument("--seed", type=int, default=20261213)
ap.add_argument("--boot", type=int, default=10000)
a = ap.parse_args()
d = json.load(open(a.fused))
res = {",".join(r["subset"]): r for r in d["results"]}
full_key = max(res, key=lambda k: len(res[k]["subset"]))
engines = res[full_key]["subset"]
n = len(d["ids"])
cov = d["coverage"]
ok = np.ones(n, dtype=bool)
for e in engines:
    ok &= np.array(cov[e], dtype=bool)
idx = np.arange(n)
A = ok & (idx % 2 == 0)
B = ok & (idx % 2 == 1)
rank = {k: np.array(r["rank"]) for k, r in res.items()}
top1 = {k: v == 1 for k, v in rank.items()}
top5 = {k: (v >= 1) & (v <= 5) for k, v in rank.items()}
size = {k: len(res[k]["subset"]) for k in res}


def mcnemar_p(b, c):
    m = b + c
    if m == 0:
        return 1.0
    kk = min(b, c)
    lh = m * math.log(0.5)
    t = sum(math.exp(math.lgamma(m + 1) - math.lgamma(i + 1) - math.lgamma(m - i + 1) + lh) for i in range(kk + 1))
    return min(1.0, 2 * t)


def compare(x, y, mask):
    dv = x[mask].astype(np.int8) - y[mask].astype(np.int8)
    m = len(dv)
    pos, neg = int((dv == 1).sum()), int((dv == -1).sum())
    probs = np.array([pos, m - pos - neg, neg], dtype=np.float64) / m
    cnt = np.random.default_rng(a.seed).multinomial(m, probs, size=a.boot)
    ds = 100 * (cnt[:, 0] - cnt[:, 2]) / m
    return 100 * dv.mean(), np.percentile(ds, 2.5), np.percentile(ds, 97.5), pos, neg, mcnemar_p(pos, neg)


print(f"引擎 {len(engines)} 个:`{','.join(engines)}`;完整样本 {int(ok.sum())} 条。\n")
print("**一、按路数汇总(全部完整样本;一层里所有 k 路子集)**\n")
print("| 路数 k | 子集数 | top1 平均 | top1 最低 | top1 最高 | top5 平均 |\n| --- | --- | --- | --- | --- | --- |")
for k in range(1, len(engines) + 1):
    ks = [s for s in res if size[s] == k]
    r1 = np.array([100 * top1[s][ok].mean() for s in ks])
    r5 = np.array([100 * top5[s][ok].mean() for s in ks])
    print(f"| {k} | {len(ks)} | {r1.mean():.1f}% | {r1.min():.1f}% | {r1.max():.1f}% | {r5.mean():.1f}% |")

singles = [s for s in res if size[s] == 1]
best_single = max(singles, key=lambda s: top1[s][A].mean())
print(f"\n**二、留出验证**:在偶数序号输入({int(A.sum())} 条)上挑,在奇数序号输入({int(B.sum())} 条)上评。"
      f"最强单引擎(偶数集挑出):`{best_single}`,留出集 top1 {100 * top1[best_single][B].mean():.1f}%、top5 {100 * top5[best_single][B].mean():.1f}%。\n")
print("| k | 偶数集挑出的子集 | 留出 top1 | 留出 top5 | top1 − 最强单引擎(百分点) | 95% CI | p | top5 − 最强单引擎 |")
print("| --- | --- | --- | --- | --- | --- | --- | --- |")
for k in range(2, len(engines) + 1):
    ks = [s for s in res if size[s] == k]
    pick = max(ks, key=lambda s: top1[s][A].mean())
    diff, lo, hi, pos, neg, p = compare(top1[pick], top1[best_single], B)
    d5 = compare(top5[pick], top5[best_single], B)[0]
    print(f"| {k} | `{pick}` | {100 * top1[pick][B].mean():.1f}% | {100 * top5[pick][B].mean():.1f}% | {diff:+.1f} | [{lo:+.1f}, {hi:+.1f}] | {p:.2g} | {d5:+.1f} |")
