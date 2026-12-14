#!/usr/bin/env python3
"""锚点(优先级最高的引擎)对融合首选的影响。

输入 `pinyin_eval fuse` 的输出(需包含:每个引擎的单引擎子集、按"降序优先级"的前 k 路、按"生产优先级"的前 k 路)。
"降序优先级"= 在偶数序号输入上按单引擎首选命中率从高到低排序;在奇数序号输入(留出集)上评估,避免用同一批数据选序再打分。
输出 Markdown 表。
"""
import argparse, json, math
from math import comb

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--fused", required=True)
ap.add_argument("--prod", default="doubao,wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,xunfei,qqpinyin,baidu")
ap.add_argument("--order", default="wanxiang,qqpinyin,libime,rime-frost,sogou,rime-ice,doubao,baidu,qingjian,xunfei",
                help="降序优先级(要先用它生成子集再 fuse);脚本会核对它与偶数序号输入上的单引擎排序是否一致")
ap.add_argument("--seed", type=int, default=20261213)
ap.add_argument("--boot", type=int, default=10000)
a = ap.parse_args()
d = json.load(open(a.fused))
res = {",".join(r["subset"]): r for r in d["results"]}
cov, n = d["coverage"], len(d["ids"])
prod = a.prod.split(",")
full = [i for i in range(n) if all(cov[e][i] for e in prod)]
A = [i for i in full if i % 2 == 0]
B = [i for i in full if i % 2 == 1]
hit = lambda s, i: res[s]["rank"][i] == 1
rate = lambda s, idx: 100 * sum(hit(s, i) for i in idx) / len(idx)
order = a.order.split(",")
derived = sorted(prod, key=lambda e: -rate(e, A))

def mcnemar(x, y, idx):
    b = sum(1 for i in idx if hit(x, i) and not hit(y, i))
    c = sum(1 for i in idx if hit(y, i) and not hit(x, i))
    m = b + c
    p = 1.0 if m == 0 else min(1.0, 2 * sum(comb(m, k) for k in range(0, min(b, c) + 1)) / 2 ** m)
    return b, c, p

def boot(x, y, idx):
    """成对自助 95% CI(百分点)。每个输入的差只取 +1、0、-1,用 Multinomial 一次抽出计数,
    与逐下标重采样是同一个自助分布,但快得多(同 analyze.py 的 boot_diff)。"""
    v = np.array([int(hit(x, i)) - int(hit(y, i)) for i in idx], dtype=np.int8)
    m = len(v)
    n_pos, n_neg = int((v == 1).sum()), int((v == -1).sum())
    probs = np.array([n_pos, m - n_pos - n_neg, n_neg], dtype=np.float64) / m
    counts = np.random.default_rng(a.seed).multinomial(m, probs, size=a.boot)
    ds = 100 * (counts[:, 0] - counts[:, 2]) / m
    return float(np.percentile(ds, 2.5)), float(np.percentile(ds, 97.5))

print(f"在留出集(奇数序号输入,{len(B)} 条)上评估。优先级顺序 `{','.join(order)}` 按单引擎首选命中率从高到低排;"
      f"在偶数序号输入({len(A)} 条)上重新排得到 `{','.join(derived)}`,前 4 位{'一致' if derived[:4] == order[:4] else '不一致'}。\n")
print("| 路数 | 降序优先级:前 k 路 | 生产优先级:前 k 路 |\n| --- | --- | --- |")
for k in range(1, len(prod) + 1):
    s1 = ",".join(order[:k]); s2 = ",".join(prod[:k])
    print(f"| {k} | {rate(s1, B):.1f}% | {rate(s2, B):.1f}% |")
best = order[0]
print(f"\n最强单引擎 `{best}`(留出集 {rate(best, B):.1f}%)。融合 − 最强单引擎(留出集 top1,百分点):\n")
print("| 融合 | 融合 | 最强单引擎 | 差 | 95% CI | 融合独对 | 最强独对 | McNemar p |\n| --- | --- | --- | --- | --- | --- | --- | --- |")
for k in range(2, len(prod) + 1):
    s = ",".join(order[:k]); lo, hi = boot(s, best, B); b, c, p = mcnemar(s, best, B)
    print(f"| 降序前 {k} 路 | {rate(s, B):.1f}% | {rate(best, B):.1f}% | {rate(s, B) - rate(best, B):+.1f} | [{lo:+.1f}, {hi:+.1f}] | {b} | {c} | {p:.2g} |")
