#!/usr/bin/env python3
"""简单多数(相对多数)投票融合:读原始回答,枚举子集,输出与 `pinyin_eval fuse` 相同格式的 JSON,
可直接交给 analyze.py。

为什么不用 `pinyin_eval fuse`:那个用的是生产的 `pinyin_merge::merge`(有锚定引擎和优先级,
结果取决于引擎顺序)。这里要问的是"融合本身是否比单个引擎好",所以只用一个与引擎顺序无关、
没有可调参数的最简单规则:

    候选的身份   (文字, 消耗的字母数)。文字相同但消耗字母数不同的算两个候选。
    投票         每个参与的引擎给自己的第 1 个候选投 1 票。
    排序         票数多者在前(相对多数,不要求过半)。
    票数相同     比各引擎名次倒数之和(Σ 1/名次,名次从 1 起,引擎没给这个候选就不加)。
    仍然相同     按 (文字, 消耗字母数) 的字典序,与引擎顺序无关。
    只有 1 个引擎 结果就是这个引擎自己的顺序(票数和名次倒数都与它的顺序一致)。

没有权重、没有优先级、没有锚定引擎:子集里引擎的顺序不影响结果。

参与规则与生产代码和 `pinyin_eval fuse` 相同:这一路必须成功、有候选、页大小为 5、预编辑里的字母数等于输入字母数,
否则这个输入上这个引擎不投票。名次只看融合结果的前 15 项(与 MERGED_PAGES * PAGE_SIZE 相同)。

用法:
    fuse_vote.py --corpus corpus.jsonl --raw raw.jsonl[.xz] --subsets subsets_F.txt --out fused_F.json [--limit N]
"""
import argparse
import json
import lzma
from pathlib import Path

import numpy as np

PAGE_SIZE = 5
KEEP = 15
VOTE_WEIGHT = 100.0  # 名次倒数之和最多等于引擎数(≤ 11),小于这个权重,所以票数永远排在前面


def is_letter(c: str) -> bool:
    return c.isascii() and c.isalpha() or c in "üÜ"


def letters_before(preedit: str, nbytes: int) -> int:
    """preedit 里前 nbytes 个 UTF-8 字节中的拼音字母数(与 pinyin_multi::letters_before 相同)。"""
    n = 0
    at = 0
    for c in preedit:
        if at >= nbytes:
            break
        if is_letter(c):
            n += 1
        at += len(c.encode("utf-8"))
    return n


def normalize_consumed(consumed, ntexts, plen):
    if len(consumed) != ntexts:
        return [plen] * ntexts
    return [plen if (n == 0 or n > plen) else n for n in consumed]


def edit_distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a):
        cur = [i + 1]
        for j, cb in enumerate(b):
            cur.append(min(prev[j] + (ca != cb), prev[j + 1] + 1, cur[j] + 1))
        prev = cur
    return prev[-1]


def open_text(path: Path):
    return lzma.open(path, "rt", encoding="utf-8") if str(path).endswith(".xz") else open(path, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--corpus", type=Path, required=True)
    ap.add_argument("--raw", type=Path, required=True)
    ap.add_argument("--subsets", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--limit", type=int)
    args = ap.parse_args()

    items = [json.loads(l) for l in open(args.corpus, encoding="utf-8") if l.strip()]
    if args.limit:
        items = items[: args.limit]
    subsets = [
        [s.strip() for s in l.split(",")]
        for l in (x.strip() for x in open(args.subsets, encoding="utf-8"))
        if l and not l.startswith("#")
    ]
    engines = sorted({e for s in subsets for e in s})
    eidx = {e: i for i, e in enumerate(engines)}
    E = len(engines)
    wanted_ids = {it["id"] for it in items}

    raw: dict[str, dict[str, dict]] = {e: {} for e in engines}
    seen_engines = set()
    with open_text(args.raw) as f:
        for line in f:
            r = json.loads(line)
            seen_engines.add(r["e"])
            if r["e"] in raw and r["id"] in wanted_ids:
                raw[r["e"]][r["id"]] = r

    # 子集 → 0/1 矩阵 [S, E]
    mask = np.zeros((len(subsets), E), dtype=np.float64)
    for si, s in enumerate(subsets):
        for e in s:
            mask[si, eidx[e]] = 1.0

    S = len(subsets)
    N = len(items)
    rank_out = np.zeros((S, N), dtype=np.int16)
    cer_out = np.full((S, N), -2, dtype=np.int32)
    first_out = np.zeros((S, N), dtype=np.int8)
    lanes_out = np.zeros((S, N), dtype=np.int8)

    for n, item in enumerate(items):
        total = len(item["letters"])
        truth = item["text"]
        # 各引擎的候选列表 → 全局候选编号
        cand_index: dict[tuple, int] = {}
        per_engine = []  # (引擎号, [候选键...])
        for e in engines:
            r = raw[e].get(item["id"])
            if not r or not r.get("ok") or not r.get("texts") or r.get("page_size") != PAGE_SIZE:
                continue
            preedit = r.get("preedit", "")
            letters = sum(1 for c in preedit if is_letter(c))
            if letters != total:
                continue
            plen = len(preedit.encode("utf-8"))
            cons = [letters_before(preedit, c) for c in normalize_consumed(r.get("consumed", []), len(r["texts"]), plen)]
            keys, seen = [], set()
            for t, c in zip(r["texts"], cons):
                k = (t, c)
                if k not in seen:
                    seen.add(k)
                    keys.append(k)
            per_engine.append((eidx[e], keys))
            for k in keys:
                cand_index.setdefault(k, len(cand_index))
        if not per_engine:
            continue  # 所有子集都没有一路参与:rank 0、cer -2、first 0(数组初值)
        ordered = sorted(cand_index)  # 字典序,用来做最后一级平局
        pos = {k: i for i, k in enumerate(ordered)}
        C = len(ordered)
        X = np.zeros((E, C))
        valid = np.zeros(E)
        for ei, keys in per_engine:
            valid[ei] = 1.0
            for rank, k in enumerate(keys):
                X[ei, pos[k]] += (VOTE_WEIGHT if rank == 0 else 0.0) + 1.0 / (rank + 1)
        scores = mask @ X  # [S, C]
        adj = scores - np.arange(C) * 1e-9  # 平局时字典序靠前的优先
        lanes = mask @ valid
        lanes_out[:, n] = lanes
        has = lanes > 0
        top = adj.argmax(axis=1)  # [S]

        # 整句答案的名次
        t = pos.get((truth, total))
        if t is not None:
            st = adj[:, t]
            r = 1 + (adj > st[:, None]).sum(axis=1)
            r = np.where((scores[:, t] > 0) & (r <= KEEP), r, 0)
            rank_out[:, n] = np.where(has, r, 0)

        # 首选的字错误率和首字
        tc = list(truth)
        cache = {}
        for ci in np.unique(top[has]):
            text, cons_n = ordered[ci]
            ch = list(text)
            first = int(bool(ch) and ch[0] == tc[0])
            cer = int(edit_distance(text, truth) / len(tc) * 1000 + 0.5) if cons_n >= total else -1
            cache[ci] = (first, cer)
        for ci, (first, cer) in cache.items():
            sel = has & (top == ci)
            first_out[sel, n] = first
            cer_out[sel, n] = cer

    coverage = {
        e: [int(it["id"] in raw[e]) for it in items] for e in engines
    }
    doc = {
        "ids": [it["id"] for it in items],
        "scenarios": [it["scenario"] for it in items],
        "chars": [len(it["text"]) for it in items],
        "coverage": coverage,
        "results": [
            {
                "subset": subsets[si],
                "rank": rank_out[si].tolist(),
                "cer_milli": cer_out[si].tolist(),
                "first_char_ok": first_out[si].tolist(),
                "lanes": lanes_out[si].tolist(),
            }
            for si in range(S)
        ],
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with open(args.out, "w") as f:
        json.dump(doc, f, separators=(",", ":"))
    print(f"已写 {args.out}:{S} 个子集,{N} 个输入")


if __name__ == "__main__":
    main()
