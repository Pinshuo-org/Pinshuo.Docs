#!/usr/bin/env python3
"""读 `pinyin_eval fuse` 的输出,算出各子集的指标、成对比较和置信区间,写成 JSON 和 Markdown 表。

指标(每个输入一个值,再按场景和总体聚合):
    top1   首选整句命中:融合结果第 1 项的文字等于标准答案且消耗全部字母
    top5   第 1 页(前 5 项)里有整句答案
    top15  融合结果保留的前 3 页(15 项)里有整句答案
    cer    首选的字错误率,只对"首选覆盖全部字母"的输入计;首选只吃了一部分字母的另计为 partial
    first  首选的第一个字是否等于答案的第一个字("首字")

比较(成对,同一批输入):
    融合 vs 每个单引擎、融合 vs 最强单引擎、融合 vs 单引擎平均;
    差值的 95% 置信区间用成对自助法(10000 次重采样,固定种子);McNemar 精确检验(双侧)给 p 值。
只比较"参与子集的所有后端都有记录"的输入(没跑到的不算失败,从比较里去掉)。

用法:
    python analyze.py --fused fused_core.json --full ALL --out ../results/core
"""
import argparse
import json
import math
from pathlib import Path

import numpy as np

RNG_SEED = 20261213
BOOT = 10000


def mcnemar_p(b: int, c: int) -> float:
    """McNemar 精确检验(二项,双侧)。b = 融合对而对照错,c = 融合错而对照对。"""
    n = b + c
    if n == 0:
        return 1.0
    k = min(b, c)
    # P(X <= k) 其中 X ~ Binomial(n, 0.5),双侧乘 2
    log_half = n * math.log(0.5)
    total = 0.0
    for i in range(k + 1):
        total += math.exp(math.lgamma(n + 1) - math.lgamma(i + 1) - math.lgamma(n - i + 1) + log_half)
    return min(1.0, 2 * total)


def boot_diff(a: np.ndarray, b: np.ndarray, rng) -> tuple[float, float, float]:
    """成对自助:a、b 是同长度的 0/1 向量,返回 (mean(a)-mean(b), 下界, 上界)。

    每个输入的差 d 只取 +1、0、-1,所以"有放回重采样 n 个输入再求均值"等价于:
    从 Multinomial(n, [p(+1), p(0), p(-1)]) 抽一组计数,均值 = (c(+1) - c(-1)) / n。
    这是同一个自助分布的精确抽样,不必为每次重采样展开 n 个下标,快几个数量级
    (全量 35000 条、上千个子集时,逐下标重采样要几个小时)。
    """
    d = a.astype(np.int8) - b.astype(np.int8)
    n = len(d)
    if n == 0:
        return (float("nan"),) * 3
    n_pos = int((d == 1).sum())
    n_neg = int((d == -1).sum())
    probs = np.array([n_pos, n - n_pos - n_neg, n_neg], dtype=np.float64) / n
    counts = rng.multinomial(n, probs, size=BOOT)
    means = (counts[:, 0] - counts[:, 2]) / n
    return float(d.mean()), float(np.percentile(means, 2.5)), float(np.percentile(means, 97.5))


def wilson(k: int, n: int) -> tuple[float, float]:
    if n == 0:
        return (float("nan"), float("nan"))
    z = 1.959964
    p = k / n
    denom = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denom
    return centre - half, centre + half


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fused", type=Path, required=True)
    ap.add_argument("--full", required=True, help="全集子集的名字,例如 ALL;用来决定哪些输入是完整样本")
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args()

    doc = json.load(open(args.fused))
    scen = np.array(doc["scenarios"])
    chars = np.array(doc["chars"])
    coverage = {k: np.array(v, dtype=bool) for k, v in doc["coverage"].items()}
    results = {",".join(r["subset"]): r for r in doc["results"]}
    full_key = max(results, key=lambda k: len(results[k]["subset"]))
    full_engines = results[full_key]["subset"]
    complete = np.ones(len(scen), dtype=bool)
    for e in full_engines:
        complete &= coverage.get(e, np.zeros(len(scen), dtype=bool))
    print(f"全集 {full_engines}:完整样本 {complete.sum()} / {len(scen)}")

    scenarios = list(dict.fromkeys(scen[complete]))

    def metrics(r, mask):
        rank = np.array(r["rank"])[mask]
        cer = np.array(r["cer_milli"])[mask]
        first = np.array(r["first_char_ok"])[mask]
        n = int(mask.sum())
        covered = cer >= 0
        return {
            "n": n,
            "top1": float((rank == 1).mean()) if n else None,
            "top5": float(((rank >= 1) & (rank <= 5)).mean()) if n else None,
            "top15": float((rank >= 1).mean()) if n else None,
            "cer": float(cer[covered].mean() / 1000) if covered.any() else None,
            "partial": float((cer == -1).mean()) if n else None,
            "first": float(first.mean()) if n else None,
        }

    table = {}
    for key, r in results.items():
        table[key] = {"all": metrics(r, complete)}
        for s in scenarios:
            table[key][s] = metrics(r, complete & (scen == s))

    rng = np.random.default_rng(RNG_SEED)
    pairs = []
    fused_rank = np.array(results[full_key]["rank"])
    for key, r in results.items():
        if key == full_key:
            continue
        rank = np.array(r["rank"])
        for name, hit_f, hit_o in (
            ("top1", fused_rank == 1, rank == 1),
            ("top5", (fused_rank >= 1) & (fused_rank <= 5), (rank >= 1) & (rank <= 5)),
        ):
            for s in ["all"] + scenarios:
                mask = complete if s == "all" else complete & (scen == s)
                a, b = hit_f[mask], hit_o[mask]
                diff, lo, hi = boot_diff(a, b, rng)
                pairs.append(
                    {
                        "vs": key,
                        "metric": name,
                        "scenario": s,
                        "n": int(mask.sum()),
                        "fused": float(a.mean()),
                        "other": float(b.mean()),
                        "diff": diff,
                        "lo": lo,
                        "hi": hi,
                        "fused_only": int((a & ~b).sum()),
                        "other_only": int((~a & b).sum()),
                        "p": mcnemar_p(int((a & ~b).sum()), int((~a & b).sum())),
                    }
                )

    # 上限与一致性:全集里各单引擎首选的"并集"(任意一个引擎首选对),以及按"首选对的引擎数"分组的融合命中率。
    singles = {k: np.array(r["rank"]) == 1 for k, r in results.items() if len(r["subset"]) == 1}
    fused_hit = fused_rank == 1
    any_single = np.zeros(len(scen), dtype=bool)
    votes = np.zeros(len(scen), dtype=int)
    for k, hit in singles.items():
        if k in full_engines:
            any_single |= hit
            votes += hit
    agreement = []
    for v in range(len(full_engines) + 1):
        mask = complete & (votes == v)
        agreement.append(
            {
                "engines_correct": v,
                "n": int(mask.sum()),
                "fused_top1": float(fused_hit[mask].mean()) if mask.any() else None,
            }
        )
    oracle = {s: float(any_single[complete & ((scen == s) if s != "all" else True)].mean()) for s in ["all"] + scenarios}

    # 句长分档:融合与最强单引擎的首选命中率。
    buckets = [(1, 3), (4, 6), (7, 10), (11, 15), (16, 99)]
    best_single = max((k for k in singles if k in full_engines), key=lambda k: singles[k][complete].mean())
    by_length = []
    for lo, hi in buckets:
        mask = complete & (chars >= lo) & (chars <= hi)
        if mask.any():
            by_length.append(
                {
                    "chars": f"{lo}-{hi}" if hi < 99 else f"{lo}+",
                    "n": int(mask.sum()),
                    "fused": float(fused_hit[mask].mean()),
                    "best_single": float(singles[best_single][mask].mean()),
                }
            )

    # 引擎数曲线:同样大小的所有子集(按生产优先级顺序)首选命中率的平均、最小、最大。
    sizes = {}
    for key, r in results.items():
        if not set(r["subset"]) <= set(full_engines):
            continue
        sizes.setdefault(len(r["subset"]), []).append(float((np.array(r["rank"])[complete] == 1).mean()))
    size_curve = [
        {"k": k, "subsets": len(v), "mean": float(np.mean(v)), "min": float(np.min(v)), "max": float(np.max(v))}
        for k, v in sorted(sizes.items())
    ]

    out = {
        "agreement": agreement,
        "oracle_top1": oracle,
        "best_single": best_single,
        "by_length": by_length,
        "size_curve": size_curve,
        "full_subset": full_engines,
        "complete": int(complete.sum()),
        "scenarios": scenarios,
        "table": table,
        "pairs": pairs,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    json.dump(out, open(str(args.out) + ".json", "w"), ensure_ascii=False, indent=1)
    print(f"写 {args.out}.json")


if __name__ == "__main__":
    main()
