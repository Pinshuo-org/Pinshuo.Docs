#!/usr/bin/env python3
"""把 `pinyin_eval latency` 的逐键耗时输出汇成 Markdown 表。用法:latency_report.py latency.jsonl ..."""
import collections, json, sys
import numpy as np

D = collections.defaultdict(list)
for fn in sys.argv[1:]:
    for line in open(fn, encoding="utf-8"):
        r = json.loads(line)
        if r["ok"]:
            D[r["e"]].append((r["pos"], r["len"], r["ms"]))
order = sorted(D, key=lambda e: np.median([x[2] for x in D[e]]))
print("| 引擎 | 键数 | p50 | p90 | p99 | 最大 | 超 100 毫秒占比 | 第 1 键 p50 | 中间键 p50 | 末键 p50 |")
print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
for e in order:
    a = np.array(D[e], float); ms = a[:, 2]
    first = ms[a[:, 0] == 1]; last = ms[a[:, 0] == a[:, 1]]; mid = ms[(a[:, 0] > 1) & (a[:, 0] < a[:, 1])]
    p = np.percentile(ms, [50, 90, 99])
    print(f"| {e} | {len(ms)} | {p[0]:.1f} | {p[1]:.1f} | {p[2]:.1f} | {ms.max():.0f} | {np.mean(ms > 100) * 100:.1f}% | "
          f"{np.median(first):.1f} | {np.median(mid):.1f} | {np.median(last):.1f} |")
