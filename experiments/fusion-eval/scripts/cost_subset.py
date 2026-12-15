#!/usr/bin/env python3
"""简单多数投票:把成本算进去,最小的"不劣于全集"的引擎组合是哪几个。

在 minimal_subset.py 的基础上加成本。输入:fuse_vote.py 对 W 层全部 1023 个子集的输出,
以及各引擎的单键耗时(data/engine_cost_*.json,抄自 results/latency.md)。

成本怎么算(线上是并发问各引擎,次要引擎超过 150 毫秒就退出本段组合,见 architecture/multi-engine-pinyin):
    延迟     组合里最慢一路的单键 p99(并发,所以取最大,不是相加)。最慢一路 p99 超过 150 毫秒的组合,
             线上会丢掉那一路的一部分键,这里算的"理想融合"会高估它的效果。
    桥接数   要经外部桥接(Wine、fcitx、Windows 输入法)的引擎个数。本地进程内的引擎不算。
    引擎数   要启动的后端实例数。
没有把三项合成一个数:三项各自代表不同的代价(等待、要装要维护的外部输入法、资源),权重不是数据能定的。

一、成本表。
二、延迟预算分层:按"最慢一路 p99 ≤ 预算"划候选池(预算取自各引擎 p99 的自然断点)。每个池里:
   - 池内留出集上最好的组合(一半挑、另一半评);
   - 最小的"不劣于"组合,分别对 10 路全集、对该池自己的全集(top1 和 top5 的差,95% CI 下界都大于 −margin,两个方向都要通过)。
三、效果—成本曲线:各预算的池里每个路数的最优组合(偶数挑、奇数评),看每多一路、每放宽一档延迟换来多少效果。
四、成本的帕累托前沿:全部子集里,**两半输入各自**都"不劣于参照"(top1 和 top5)的组合;在(引擎数、延迟、桥接数)三项上没有别的组合不更差的,才列出来。
   参照有两个:(甲)10 路全集;(乙)线上不会因延迟被丢的全集(去掉 p99 超限的引擎),候选只取这个池里的子集。
   这一节用正态近似筛选(n=17500 时与自助法一致),列出的组合再用自助法给 CI。筛选条件是"两半都通过",不是"挑最高的",所以没有赢家诅咒。

输出 Markdown。用法:
    cost_subset.py --fused fused_W.json --cost data/engine_cost_20261214.json > results/cost_subset_W.md
"""
import argparse
import json
import math

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--fused", required=True)
ap.add_argument("--cost", required=True)
ap.add_argument("--seed", type=int, default=20261213)
ap.add_argument("--boot", type=int, default=10000)
ap.add_argument("--margin", type=float, default=0.5, help="不劣于的容差(百分点),top1 和 top5 都用它")
ap.add_argument("--budgets", default="12,30,150", help="延迟预算(最慢一路 p99,毫秒),逗号分隔;另外总会有一个不设限的池")
ap.add_argument("--metric2", choices=["top5", "w532"], default="top5", help="第二个判据:首页命中(top5)或 Top 3 加权(w532);第一个判据始终是 top1")
ap.add_argument("--limit-ms", type=float, default=150, help="线上限时(pinyin_lane_wait_ms),最慢一路 p99 超过它会被标出")
a = ap.parse_args()
M = a.margin

d = json.load(open(a.fused))
cost = json.load(open(a.cost))["engines"]
res = {frozenset(r["subset"]): r for r in d["results"]}
full = max(res, key=len)
engines = res[full]["subset"]
assert set(cost) >= set(engines), f"成本文件缺引擎:{sorted(set(engines) - set(cost))}"
n = len(d["ids"])
ok = np.ones(n, dtype=bool)
for e in engines:
    ok &= np.array(d["coverage"][e], dtype=bool)
idx = np.arange(n)
ALL, EVEN, ODD = ok, ok & (idx % 2 == 0), ok & (idx % 2 == 1)
rank = {k: np.array(r["rank"]) for k, r in res.items()}
top1 = {k: v == 1 for k, v in rank.items()}
top5 = {k: (v >= 1) & (v <= 5) for k, v in rank.items()}
if a.metric2 == "w532":  # Top 3 加权:第 1、2、3 名分别 5、3、2 分,再除以 5(与 top3_weighted.py 相同)
    m2 = {k: (5 * (v == 1) + 3 * (v == 2) + 2 * (v == 3)) / 5.0 for k, v in rank.items()}
    L2 = "Top 3 加权"
else:
    m2, L2 = top5, "top5"


def name(s):
    return ",".join(e for e in engines if e in s)


def lat(s):
    return max(cost[e]["p99"] for e in s)


def nbridge(s):
    return sum(1 for e in s if cost[e]["bridge"])


def mcnemar_p(b, c):
    m = b + c
    if m == 0:
        return 1.0
    kk = min(b, c)
    lh = m * math.log(0.5)
    t = sum(math.exp(math.lgamma(m + 1) - math.lgamma(i + 1) - math.lgamma(m - i + 1) + lh) for i in range(kk + 1))
    return min(1.0, 2 * t)


def compare(x, y, mask):
    """x 比 y 多对多少个百分点,成对自助 95% CI。返回 (差, 下界, 上界)。"""
    if x.dtype != bool:  # Top 3 加权不是 0/1,用正态近似(n=17500 以上时与自助法一致)
        dv = x[mask] - y[mask]
        m = len(dv)
        se = dv.std(ddof=1) / math.sqrt(m)
        return 100 * dv.mean(), 100 * (dv.mean() - 1.96 * se), 100 * (dv.mean() + 1.96 * se)
    dv = x[mask].astype(np.int8) - y[mask].astype(np.int8)
    m = len(dv)
    pos, neg = int((dv == 1).sum()), int((dv == -1).sum())
    probs = np.array([pos, m - pos - neg, neg], dtype=np.float64) / m
    cnt = np.random.default_rng(a.seed).multinomial(m, probs, size=a.boot)
    ds = 100 * (cnt[:, 0] - cnt[:, 2]) / m
    return 100 * dv.mean(), np.percentile(ds, 2.5), np.percentile(ds, 97.5)


def lower(x, y, mask):
    """差的 95% CI 下界的正态近似(只用于筛选)。"""
    if x.dtype != bool:
        dv = x[mask] - y[mask]
        return 100 * (dv.mean() - 1.96 * dv.std(ddof=1) / math.sqrt(len(dv)))
    dv = x[mask].astype(np.int8) - y[mask].astype(np.int8)
    m = len(dv)
    p, q = (dv == 1).mean(), (dv == -1).mean()
    diff = p - q
    return 100 * (diff - 1.96 * math.sqrt(max(p + q - diff * diff, 0) / m))


def noninferior(s, ref, mask):
    r1, r5 = compare(top1[s], top1[ref], mask), compare(m2[s], m2[ref], mask)
    return r1[1] > -M and r5[1] > -M, r1, r5


def pct(v, mask):
    return f"{100 * v[mask].mean():.1f}%"


def ci(r):
    return f"{r[0]:+.1f} [{r[1]:+.1f}, {r[2]:+.1f}]"


def best_on(inp, mask, size):
    ks = [s for s in inp if len(s) == size]
    return max(ks, key=lambda s: (top1[s][mask].mean(), m2[s][mask].mean(), name(s)))


def min_passing(pool, ref):
    """池里每个 k 在一半上挑最高、另一半上评,两个方向都不劣于 ref 的最小 k。返回 (k, 偶数挑的组合, 奇数挑的组合, 偶数挑在奇数上的 (r1, r5))。"""
    inp = [s for s in res if s <= pool]
    for k in range(1, len(pool) + 1):
        res_k = []
        for sel, ev in ((EVEN, ODD), (ODD, EVEN)):
            s = best_on(inp, sel, k)
            if s == ref:
                res_k.append((s, True, (0, 0, 0), (0, 0, 0)))
            else:
                okk, r1, r5 = noninferior(s, ref, ev)
                res_k.append((s, okk, r1, r5))
        if all(r[1] for r in res_k):
            return k, res_k[0][0], res_k[1][0], res_k[0][2], res_k[0][3]
    return None


print(f"引擎 {len(engines)} 个;完整样本 {int(ALL.sum())} 条(偶数序号 {int(EVEN.sum())}、奇数序号 {int(ODD.sum())});子集 {len(res)} 个。")
print(f"10 路全集 top1 {pct(top1[full], ALL)}、{L2} {pct(m2[full], ALL)}。「不劣于」:top1 和 {L2} 相对 10 路全集的差,95% CI 下界都大于 −{M:g} 个百分点。\n")

# ---- 一、成本表
print("**一、各引擎的单键耗时和类别**(抄自 `results/latency.md`,2026-12-14)\n")
print("| 引擎 | 单键 p50(毫秒) | 单键 p99(毫秒) | 超 100 毫秒占比 | 类别 | 线上限时 150 毫秒 |\n| --- | --- | --- | --- | --- | --- |")
for e in sorted(engines, key=lambda e: cost[e]["p99"]):
    c = cost[e]
    print(f"| `{e}` | {c['p50']:g} | {c['p99']:g} | {c['over100_pct']:g}% | {'外部桥接' if c['bridge'] else '本地进程内'} | "
          f"{'p99 超限,会丢一部分键' if c['p99'] > a.limit_ms else '不会因延迟被丢'} |")
print()

# ---- 二、延迟预算分层
budgets = [float(b) for b in a.budgets.split(",")] + [float("inf")]
print("**二、延迟预算分层**(预算 = 组合里最慢一路的单键 p99;池 = p99 不超过预算的引擎。留出验证:一半挑、另一半评,偶数挑奇数评的结果列在表里,奇数挑偶数评必须也通过才算)\n")
print(f"| 延迟预算 | 池(引擎数) | 池全集相对 10 路全集 top1 / {L2}(全样本) | 池内留出 top1 最高的组合(偶数挑) | 留出 top1 / {L2} 相对 10 路全集 | 最小的不劣于 **10 路全集** 的组合 | 最小的不劣于**池全集**的组合 |")
print("| --- | --- | --- | --- | --- | --- | --- |")
seen = set()
for B in budgets:
    pool = frozenset(e for e in engines if cost[e]["p99"] <= B)
    if not pool or pool in seen:
        continue
    seen.add(pool)
    inp = [s for s in res if s <= pool]
    label = "不设限" if B == float("inf") else f"≤ {B:g} 毫秒"
    pf1, pf5 = compare(top1[pool], top1[full], ALL), compare(m2[pool], m2[full], ALL)
    bestk = max(inp, key=lambda s: (top1[s][EVEN].mean(), m2[s][EVEN].mean(), name(s)))
    b1, b5 = compare(top1[bestk], top1[full], ODD), compare(m2[bestk], m2[full], ODD)
    cells = []
    for ref in (full, pool):
        r = min_passing(pool, ref)
        if r is None:
            cells.append("无")
        else:
            k, s_even, s_odd, r1, r5 = r
            both = f"`{name(s_even)}`" + ("" if s_even == s_odd else f"(奇数挑:`{name(s_odd)}`)")
            cells.append(f"{k} 路:{both}(top1 {ci(r1)}、{L2} {ci(r5)})")
    print(f"| {label} | {len(pool)}:`{name(pool)}` | {pf1[0]:+.1f} / {pf5[0]:+.1f} | `{name(bestk)}`({len(bestk)} 路) | "
          f"{b1[0]:+.1f} / {b5[0]:+.1f} | {cells[0]} | {cells[1]} |")
print("\n单位是百分点。后两列的括号里是偶数挑出的组合在奇数输入上相对参照的差与 95% CI。「无」表示这个池里没有任何路数的最优组合两个方向都通过。\n")

# ---- 三、效果—成本曲线
print("**三、效果—成本曲线**(每个延迟预算的池里,每个路数 k 在偶数输入上挑 top1 最高的组合,在奇数输入上评;相同组合只列一次,「最低预算」是它第一次出现的预算)\n")
print(f"| 最低预算 | k | 最慢一路 p99(毫秒) | 桥接数 | 组合(偶数挑) | 留出 top1 | 留出 {L2} | top1 差(相对 10 路全集)[95% CI] | {L2} 差 [95% CI] |")
print("| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
shown = set()
for B in budgets:
    pool = frozenset(e for e in engines if cost[e]["p99"] <= B)
    inp = [s for s in res if s <= pool]
    label = "不设限" if B == float("inf") else f"≤ {B:g}"
    for k in range(1, min(len(pool), 6) + 1):
        s = best_on(inp, EVEN, k)
        if s in shown:
            continue
        shown.add(s)
        print(f"| {label} | {k} | {lat(s):g} | {nbridge(s)} | `{name(s)}` | {pct(top1[s], ODD)} | {pct(m2[s], ODD)} | "
              f"{ci(compare(top1[s], top1[full], ODD))} | {ci(compare(m2[s], m2[full], ODD))} |")
print(f"\n只列到 6 路。留出 top1 / {L2} 是奇数输入上的值。\n")


# ---- 四、成本的帕累托前沿
def frontier(ref, cand, title):
    print(f"**{title}**\n")
    passing = [s for s in cand if s == ref or all(lower(top1[s], top1[ref], m) > -M and lower(m2[s], m2[ref], m) > -M for m in (EVEN, ODD))]
    print(f"参照 `{name(ref)}`({len(ref)} 路,top1 {pct(top1[ref], ALL)}、{L2} {pct(m2[ref], ALL)});候选 {len(cand)} 个子集,通过 {len(passing)} 个。\n")
    by_cost = {}
    for s in passing:
        key = (len(s), lat(s), nbridge(s))
        if key not in by_cost or top1[s][ALL].mean() > top1[by_cost[key]][ALL].mean():
            by_cost[key] = s
    front = [s for key, s in by_cost.items() if not any(o != key and all(o[i] <= key[i] for i in range(3)) for o in by_cost)]
    front.sort(key=lambda s: (len(s), lat(s), nbridge(s), -top1[s][ALL].mean()))
    print(f"| 引擎数 | 最慢一路 p99(毫秒) | 桥接数 | 组合 | top1 | {L2} | top1 差(相对参照)[95% CI] | {L2} 差 [95% CI] |\n| --- | --- | --- | --- | --- | --- | --- | --- |")
    for s in front:
        print(f"| {len(s)} | {lat(s):g} | {nbridge(s)} | `{name(s)}` | {pct(top1[s], ALL)} | {pct(m2[s], ALL)} | "
              f"{ci(compare(top1[s], top1[ref], ALL))} | {ci(compare(m2[s], m2[ref], ALL))} |")
    print()
    print("| 成本项 | 不劣于参照的最小值 | 达到最小值的组合(top1 最高的一个) |\n| --- | --- | --- |")
    for label, f in (("引擎数", len), ("延迟(最慢一路 p99,毫秒)", lat), ("桥接数", nbridge)):
        mv = min(f(s) for s in passing)
        s = max((s for s in passing if f(s) == mv), key=lambda s: top1[s][ALL].mean())
        print(f"| {label} | {mv:g} | `{name(s)}`(top1 {pct(top1[s], ALL)}、{L2} {pct(m2[s], ALL)}) |")
    print()


live = frozenset(e for e in engines if cost[e]["p99"] <= a.limit_ms)
frontier(full, list(res), f"四(甲)、成本的帕累托前沿:参照是 {len(full)} 路全集(含超限的引擎)")
frontier(live, [s for s in res if s <= live], f"四(乙)、成本的帕累托前沿:参照是线上不会因延迟被丢的 {len(live)} 路全集,候选只取这个池里的子集")
print(f"筛选条件是「两半输入各自都不劣于参照」(top1 和 {L2},95% CI 下界大于 −margin,正态近似),不是「挑最高的」,所以没有赢家诅咒,但仍是同一批数据上的筛选,不是对新数据的预测。"
      f"引擎数、延迟、桥接数三项各自代表不同的代价,没有合成一个数;同一组成本的多个组合只列 top1 最高的一个;前沿上的组合彼此不能比较好坏。\n")
