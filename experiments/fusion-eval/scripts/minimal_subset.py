#!/usr/bin/env python3
"""简单多数投票:剔除哪些引擎损失最小,最小的"不劣于全集"的引擎组合是哪几个。

输入 fuse_vote.py 对一层所有子集(2^k − 1 个,通常是 W 层 10 个引擎、1023 个子集)的输出。
不重新采集、不重新融合:全部来自同一份原始回答,比较都是成对的。

要回答的问题:融合比单引擎好,但用户不一定要开全部引擎。**去掉哪些引擎,效果损失最小?
最少开几个、开哪几个,就和全开一样好?**

一、逐个剔除:从全集里各去掉一个引擎,top1、top5 相对全集的差(全部完整样本;95% CI 为成对自助法)。
二、边际贡献:在**所有**不含该引擎的子集上,加入它平均带来多少 top1、top5(它在哪种搭配下都有用,还是只在某些搭配下有用)。
三、反向逐步剔除:从全集出发,每一步去掉"剔除后 top1 最高"的引擎,直到剩 1 个;在一半输入上挑、另一半上评。
四、最小的不劣于全集的组合:对每个路数 k,在一半输入上挑出 top1 最高的子集,在另一半(留出集)上与全集成对比较;
   两个方向各做一次(偶数挑奇数评、奇数挑偶数评)。**不劣于**的判据是:top1 与 top5 相对全集的差的 95% CI 下界都大于 −margin
   (默认 0.5 个百分点;事先定好,不看结果再改)。两个方向都通过的最小 k,就是结论。
   同时给出对容差的敏感性(容差取 0.25、0.5、1、2 个百分点,只看 top1 或 top1+top5 时的最小 k)。
五、按场景:四里得到的组合在七个场景上各自相对全集的 top1 差,看它是不是在某个场景上吃亏。
六、候选池:`--pool` 只在指定的引擎里挑(例如只用不依赖商业输入法的快引擎);参照仍是全集。只做第三到第五节。

为什么要留出:1023 个子集里挑最高的,同一批数据既选又评会偏乐观(赢家诅咒)。

输出 Markdown。用法:
    minimal_subset.py --fused fused_W.json [--margin 0.5] > results/minimal_subset_W.md
    minimal_subset.py --fused fused_W.json --pool doubao,rime-frost,rime-ice,qingjian,libime > results/minimal_subset_W_fastpool.md
"""
import argparse
import json
import math
from collections import defaultdict

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--fused", required=True)
ap.add_argument("--seed", type=int, default=20261213)
ap.add_argument("--boot", type=int, default=10000)
ap.add_argument("--margin", type=float, default=0.5, help="不劣于的容差(百分点),top1 和 top5 都用它")
ap.add_argument("--metric2", choices=["top5", "w532"], default="top5", help="第二个指标:首页命中(top5)或 Top 3 加权(w532);第一个指标始终是 top1")
ap.add_argument("--pool", default="", help="只在这些引擎(逗号分隔)组成的子集里挑,参照仍是全集;留空为全部")
ap.add_argument("--top", type=int, default=5, help="最小 k 上列出留出集表现最好的前几个组合")
a = ap.parse_args()

d = json.load(open(a.fused))
res = {frozenset(r["subset"]): r for r in d["results"]}
full = max(res, key=len)
engines = res[full]["subset"]  # 保持 fuse_vote 里的引擎顺序,只用于显示
n = len(d["ids"])
ok = np.ones(n, dtype=bool)
for e in engines:
    ok &= np.array(d["coverage"][e], dtype=bool)
idx = np.arange(n)
ALL = ok
EVEN = ok & (idx % 2 == 0)
ODD = ok & (idx % 2 == 1)
scen = np.array(d["scenarios"])
top1 = {k: np.array(r["rank"]) == 1 for k, r in res.items()}
top5 = {k: (np.array(r["rank"]) >= 1) & (np.array(r["rank"]) <= 5) for k, r in res.items()}
if a.metric2 == "w532":  # Top 3 加权:第 1、2、3 名分别 5、3、2 分,再除以 5(与 top3_weighted.py 相同)
    m2 = {k: (5 * (np.array(r["rank"]) == 1) + 3 * (np.array(r["rank"]) == 2) + 2 * (np.array(r["rank"]) == 3)) / 5.0 for k, r in res.items()}
    L2 = "Top 3 加权"
else:
    m2, L2 = top5, "top5"
M = a.margin
pool = frozenset(a.pool.split(",")) if a.pool else full
assert pool <= full, f"--pool 里有不在全集的引擎:{sorted(pool - full)}"
inpool = {k: v for k, v in res.items() if k <= pool}


def name(s):
    return ",".join(e for e in engines if e in s)


def mcnemar_p(b, c):
    m = b + c
    if m == 0:
        return 1.0
    kk = min(b, c)
    lh = m * math.log(0.5)
    t = sum(math.exp(math.lgamma(m + 1) - math.lgamma(i + 1) - math.lgamma(m - i + 1) + lh) for i in range(kk + 1))
    return min(1.0, 2 * t)


def compare(x, y, mask):
    """x 比 y 多对多少个百分点,成对自助 95% CI,McNemar p。"""
    if x.dtype != bool:  # Top 3 加权不是 0/1,用正态近似(n=17500 以上时与自助法一致);p 值不适用,返回 nan
        dv = x[mask] - y[mask]
        m = len(dv)
        se = dv.std(ddof=1) / math.sqrt(m)
        return 100 * dv.mean(), 100 * (dv.mean() - 1.96 * se), 100 * (dv.mean() + 1.96 * se), float("nan")
    dv = x[mask].astype(np.int8) - y[mask].astype(np.int8)
    m = len(dv)
    pos, neg = int((dv == 1).sum()), int((dv == -1).sum())
    probs = np.array([pos, m - pos - neg, neg], dtype=np.float64) / m
    cnt = np.random.default_rng(a.seed).multinomial(m, probs, size=a.boot)
    ds = 100 * (cnt[:, 0] - cnt[:, 2]) / m
    return 100 * dv.mean(), np.percentile(ds, 2.5), np.percentile(ds, 97.5), mcnemar_p(pos, neg)


def noninferior(s, mask):
    """s 在 mask 上 top1、top5 相对全集的 CI 下界是否都大于 −margin。返回 (是否通过, 两项的差与 CI)。"""
    r1 = compare(top1[s], top1[full], mask)
    r5 = compare(m2[s], m2[full], mask)
    return (r1[1] > -M and r5[1] > -M), r1, r5


def pct(v, mask):
    return f"{100 * v[mask].mean():.1f}%"


def ci(r):
    return f"{r[0]:+.1f} [{r[1]:+.1f}, {r[2]:+.1f}]"


print(f"引擎 {len(engines)} 个:`{','.join(engines)}`;完整样本 {int(ALL.sum())} 条"
      f"(偶数序号 {int(EVEN.sum())}、奇数序号 {int(ODD.sum())});子集 {len(res)} 个。\n")
singles = [s for s in res if len(s) == 1]
bs = max(singles, key=lambda s: top1[s][ALL].mean())
print(f"全集({len(engines)} 路)top1 {pct(top1[full], ALL)}、{L2} {pct(m2[full], ALL)};"
      f"最强单引擎 `{name(bs)}` top1 {pct(top1[bs], ALL)}、{L2} {pct(m2[bs], ALL)}。"
      f"「不劣于」的判据:top1 和 {L2} 相对**全集**的差,95% CI 下界都大于 −{M:g} 个百分点。\n")
if pool != full:
    print(f"**候选池限定为 {len(pool)} 个引擎:`{name(pool)}`**(参照仍是全集;只做第三到第五节)。\n")

if pool == full:
    # ---- 一、逐个剔除
    print("**一、逐个剔除(从全集各去掉一个引擎;差 = 去掉后 − 全集,百分点,括号为 95% CI)**\n")
    print(f"| 去掉 | 剩下 | top1 | top1 差 [95% CI] | {L2} | {L2} 差 [95% CI] |\n| --- | --- | --- | --- | --- | --- |")
    rows = []
    for e in engines:
        s = full - {e}
        rows.append((compare(top1[s], top1[full], ALL)[0], e, s))
    for _, e, s in sorted(rows, key=lambda t: -t[0]):
        r1, r5 = compare(top1[s], top1[full], ALL), compare(m2[s], m2[full], ALL)
        print(f"| `{e}` | {len(s)} 路 | {pct(top1[s], ALL)} | {ci(r1)} | {pct(m2[s], ALL)} | {ci(r5)} |")
    print("\n差为正表示去掉它反而更好。\n")

    # ---- 二、边际贡献
    print("**二、边际贡献(在所有不含该引擎的非空子集 S 上,加入它,S 的指标变化;全部完整样本)**\n")
    print(f"| 引擎 | 搭配数 | top1 平均 | top1 最小 | top1 最大 | 加入后 top1 变差的搭配 | {L2} 平均 |\n| --- | --- | --- | --- | --- | --- | --- |")
    marg = {}
    for e in engines:
        g1, g5 = [], []
        for s in res:
            if e in s:
                continue
            g1.append(100 * (top1[s | {e}][ALL].mean() - top1[s][ALL].mean()))
            g5.append(100 * (m2[s | {e}][ALL].mean() - m2[s][ALL].mean()))
        marg[e] = (np.mean(g1), np.min(g1), np.max(g1), int((np.array(g1) < 0).sum()), len(g1), np.mean(g5))
    for e, v in sorted(marg.items(), key=lambda t: -t[1][0]):
        print(f"| `{e}` | {v[4]} | {v[0]:+.2f} | {v[1]:+.2f} | {v[2]:+.2f} | {v[3]} ({100 * v[3] / v[4]:.0f}%) | {v[5]:+.2f} |")
    print("\n单位是百分点。每个搭配等权;只看单个引擎在各种搭配下的平均作用,不等于它在最优组合里的作用。\n")


def best_on(mask, size):
    ks = [s for s in inpool if len(s) == size]
    return max(ks, key=lambda s: (top1[s][mask].mean(), m2[s][mask].mean(), name(s)))


def verdict(s, ev):
    if s == full:
        return True, (0, 0, 0, 1), (0, 0, 0, 1)
    return noninferior(s, ev)


# ---- 三、反向逐步剔除
print("**三、反向逐步剔除(每一步去掉让挑选集 top1 最高的那个引擎;偶数挑、奇数评)**\n")
print(f"| 剩 k 路 | 这一步去掉 | 组合 | 留出 top1 | 留出 {L2} | top1 差 [95% CI] | {L2} 差 [95% CI] | 不劣于 |\n| --- | --- | --- | --- | --- | --- | --- | --- |")
cur = pool
okk, r1, r5 = verdict(cur, ODD)
print(f"| {len(cur)} | (起点) | `{name(cur)}` | {pct(top1[cur], ODD)} | {pct(m2[cur], ODD)} | {ci(r1)} | {ci(r5)} | {'是' if okk else '否'} |")
while len(cur) > 1:
    drop = max(cur, key=lambda e: (top1[cur - {e}][EVEN].mean(), m2[cur - {e}][EVEN].mean(), e))
    cur = cur - {drop}
    okk, r1, r5 = noninferior(cur, ODD)
    print(f"| {len(cur)} | `{drop}` | `{name(cur)}` | {pct(top1[cur], ODD)} | {pct(m2[cur], ODD)} | {ci(r1)} | {ci(r5)} | {'是' if okk else '否'} |")
print("\n逐步剔除是贪心,不保证找到每个 k 的最优组合;最优组合见第四节(枚举全部子集)。\n")

# ---- 四、最小的不劣于全集的组合
print(f"**四、每个路数 k 的最优组合(枚举候选池里的全部 {len(inpool)} 个子集;一半挑、另一半评,两个方向各一次)**\n")
print(f"| k | 偶数挑 → 奇数评 | top1 差 [95% CI] | {L2} 差 [95% CI] | 不劣于 | 奇数挑 → 偶数评 | top1 差 [95% CI] | {L2} 差 [95% CI] | 不劣于 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
picks, passed, lows = {}, {}, {}
for k in range(1, len(pool) + 1):
    cells, ps, lo = [], [], []
    picks[k] = []
    for sel, ev in ((EVEN, ODD), (ODD, EVEN)):
        s = best_on(sel, k)
        picks[k].append(s)
        okk, r1, r5 = verdict(s, ev)
        ps.append(okk)
        lo.append((r1[1], r5[1]))
        cells += [f"`{name(s)}`", ci(r1), ci(r5), "是" if okk else "否"]
    passed[k] = all(ps)
    lows[k] = lo
    print(f"| {k} | " + " | ".join(cells) + " |")
kmin = next((k for k in range(1, len(pool) + 1) if passed[k]), None)
print()
print(f"**对容差的敏感性**(两个方向都通过的最小 k;「只看 top1」不要求 {L2})\n")
print(f"| 容差(百分点) | 只看 top1 | top1 和 {L2} 都要 |\n| --- | --- | --- |")
for m in (0.25, 0.5, 1.0, 2.0):
    k1 = next((k for k in lows if all(l[0] > -m for l in lows[k])), None)
    k2 = next((k for k in lows if all(l[0] > -m and l[1] > -m for l in lows[k])), None)
    print(f"| {m:g} | {k1 if k1 else '无'} | {k2 if k2 else '无'} |")
print()
if kmin is None:
    print("没有任何路数的最优组合在两个方向上都通过「不劣于」。\n")
else:
    print(f"两个方向都通过的最小路数(容差 {M:g}):**k = {kmin}**。\n")
    print(f"**k = {kmin} 上的候选组合**(候选池里全部 {sum(1 for s in inpool if len(s) == kmin)} 个 {kmin} 路子集,按全部完整样本的 top1 排序;"
          "这一栏是全样本、没有留出,只用来看有哪几个同样好,不用来选)\n")
    print(f"| 组合 | top1 | {L2} | top1 差 [95% CI](相对全集) | {L2} 差 [95% CI](相对全集) | top1 差(相对最强单引擎 `{name(bs)}`) | {L2} 差(同) |\n| --- | --- | --- | --- | --- | --- | --- |")
    ks = sorted((s for s in inpool if len(s) == kmin), key=lambda s: -top1[s][ALL].mean())[: a.top]
    for s in ks:
        print(f"| `{name(s)}` | {pct(top1[s], ALL)} | {pct(m2[s], ALL)} | {ci(compare(top1[s], top1[full], ALL))} | {ci(compare(m2[s], m2[full], ALL))}"
              f" | {ci(compare(top1[s], top1[bs], ALL))} | {ci(compare(m2[s], m2[bs], ALL))} |")
    print()

    # ---- 五、按场景
    print(f"**五、按场景:k = {kmin} 的挑选结果,相对全集的 top1 差(百分点,全样本,括号为 95% CI)**\n")
    uniq = list(dict.fromkeys(picks[kmin]))
    sc = list(dict.fromkeys(scen[ALL].tolist()))
    print("| 场景 | 全集 top1 | " + " | ".join(f"`{name(s)}`" for s in uniq) + " |\n| --- | --- | " + " | ".join("---" for _ in uniq) + " |")
    for c in sc:
        m = ALL & (scen == c)
        cells = [ci(compare(top1[s], top1[full], m)) for s in uniq]
        print(f"| {c} | {pct(top1[full], m)} | " + " | ".join(cells) + " |")
    print()
