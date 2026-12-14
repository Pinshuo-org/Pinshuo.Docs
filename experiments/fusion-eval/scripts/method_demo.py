#!/usr/bin/env python3
"""生成报告里"方法演示"(src/components/fusion/MethodLab.astro)用的数据 src/data/fusion-method.json。

演示里的一切都来自真实数据,没有示意或编造:
  * scenes   每个场景语料里最前面的几条(输入、拼音),语料是各场景交错排列的,所以"最前面几条"就是各场景的前 k 条。
  * cases    几条指定的真实输入:10 个引擎各自的候选列表、简单多数投票的结果(expectedFused)、答案在融合里的名次。
             融合用 fuse_vote.py 的同一套规则(身份是(文字,消耗字母数)、每路首选一票、票数相同比 Σ1/名次、再相同按字典序)。
  * diffs    35000 条输入上"融合 − 最强单引擎(万象)"的逐条差值的个数,Top 1 和 Top 3 加权各一份。
             报告里的置信区间就是对这些差值做成对自助法得到的;页面上的演示在浏览器里对它们重采样。

用法(在文档仓库根目录):
    python3 experiments/fusion-eval/scripts/method_demo.py [--out src/data/fusion-method.json]

需要 numpy(因为复用 fuse_vote.py 里的几个函数)。耗时约半分钟。
"""
import argparse
import collections
import json
import lzma
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import fuse_vote as fv  # noqa: E402

EXP = HERE.parent
ENGINES = ["wanxiang", "qqpinyin", "libime", "rime-frost", "sogou", "doubao", "rime-ice", "baidu", "qingjian", "xunfei"]
BEST = "wanxiang"
SCENES = ["chat", "news", "wiki", "poetry", "qa", "word", "name"]
# 演示用的输入。选取只为了把四种情形讲清楚,不代表它们的比例(比例看逐条差值的个数)。
CASE_IDS = [
    ("chat-00008", "consensus"),  # 8 个引擎答对,2 个写错,投票把它们压下去
    ("chat-00025", "rescue"),  # 最强的万象没答对,5 路票数最多
    ("chat-00034", "loss"),  # 多数引擎首选写错("在"),答案只排第 2
    ("poetry-00007", "limit"),  # 只有 1 个引擎答对,投票选不中
]
POINTS = {1: 5, 2: 3, 3: 2}
KEEP = 15
SHOW_FUSED = 5


def candidate_lists(item, raw):
    """各引擎的候选键列表,参与规则与 fuse_vote.py 相同。"""
    total = len(item["letters"])
    out = {}
    for e in ENGINES:
        r = raw[e].get(item["id"])
        if not r or not r.get("ok") or not r.get("texts") or r.get("page_size") != fv.PAGE_SIZE:
            continue
        preedit = r.get("preedit", "")
        if sum(1 for c in preedit if fv.is_letter(c)) != total:
            continue
        plen = len(preedit.encode("utf-8"))
        cons = [fv.letters_before(preedit, c) for c in fv.normalize_consumed(r.get("consumed", []), len(r["texts"]), plen)]
        keys, seen = [], set()
        for t, c in zip(r["texts"], cons):
            if (t, c) not in seen:
                seen.add((t, c))
                keys.append((t, c))
        out[e] = keys
    return out


def fuse(per):
    votes = collections.Counter()
    inverse = collections.defaultdict(float)
    for keys in per.values():
        votes[keys[0]] += 1
        for i, k in enumerate(keys):
            inverse[k] += 1 / (i + 1)
    order = sorted(inverse, key=lambda k: (-votes[k], -inverse[k], k))
    return order, votes, inverse


def rank_of(order, item):
    key = (item["text"], len(item["letters"]))
    if key in order and order.index(key) < KEEP:
        return order.index(key) + 1
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=EXP.parent.parent / "src" / "data" / "fusion-method.json")
    args = ap.parse_args()

    items = [json.loads(line) for line in open(EXP / "corpus" / "corpus.jsonl", encoding="utf-8") if line.strip()]
    by_id = {it["id"]: it for it in items}
    raw = collections.defaultdict(dict)
    with lzma.open(EXP / "data" / "raw_20261213.jsonl.xz", "rt", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r["e"] in ENGINES:
                raw[r["e"]][r["id"]] = r

    # 逐条差值:融合 − 最强单引擎
    d_top1, d_weighted = collections.Counter(), collections.Counter()
    sample = 0
    for it in items:
        per = candidate_lists(it, raw)
        if not per:
            continue
        order, _, _ = fuse(per)
        rf = rank_of(order, it)
        rw = rank_of(per[BEST], it) if BEST in per else 0
        sample += 1
        d_top1[int(rf == 1) - int(rw == 1)] += 1
        d_weighted[POINTS.get(rf, 0) - POINTS.get(rw, 0)] += 1

    cases = []
    for cid, kind in CASE_IDS:
        it = by_id[cid]
        per = candidate_lists(it, raw)
        order, votes, inverse = fuse(per)
        key = (it["text"], len(it["letters"]))
        engines = []
        for e in ENGINES:
            keys = per.get(e)
            if keys is None:
                engines.append({"id": e, "absent": True})
                continue
            # 完整的候选键列表([文字, 消耗的字母数]),页面用它在浏览器里重算投票。
            engines.append({"id": e, "list": [[k[0], k[1]] for k in keys]})
        # expected* 是这里算出的结果,tests/fusion-method.test.ts 用它核对页面里的 TypeScript 版本是否一致。
        fused = [{"text": k[0], "cons": k[1], "votes": votes[k], "inv": round(inverse[k], 4)} for k in order[:SHOW_FUSED]]
        rank = rank_of(order, it)
        cases.append(
            {
                "id": cid,
                "kind": kind,
                "scene": it["scenario"],
                "text": it["text"],
                "letters": it["letters"],
                "engines": engines,
                "expectedFused": fused,
                "expectedRank": rank,
                "bestRank": rank_of(per[BEST], it) if BEST in per else 0,
            }
        )

    scenes = {s: [] for s in SCENES}
    for it in items:
        if len(scenes[it["scenario"]]) < 4:
            scenes[it["scenario"]].append({"id": it["id"], "text": it["text"], "letters": it["letters"]})

    doc = {
        "sample": sample,
        "scenes": scenes,
        "cases": cases,
        "diffs": {
            "top1": sorted([k, v] for k, v in d_top1.items()),
            "weighted": sorted([k, v] for k, v in d_weighted.items()),
        },
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    mean1 = sum(k * v for k, v in d_top1.items()) / sample * 100
    meanw = sum(k * v for k, v in d_weighted.items()) / sample * 20
    print(f"{args.out}: {sample} inputs, Top 1 diff {mean1:+.2f} pp, Top 3 weighted diff {meanw:+.2f} pp")


if __name__ == "__main__":
    main()
