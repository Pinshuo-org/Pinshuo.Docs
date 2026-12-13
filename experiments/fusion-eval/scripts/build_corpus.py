#!/usr/bin/env python3
"""构建拼音输入法融合评测的语料。

每个场景固定种子抽 5000 条(`--per-scenario` 可改),写成 JSONL:
    {"id": "chat-00001", "scenario": "chat", "text": "你好吗", "letters": "nihaoma"}

`letters` 是 pypinyin 按词典给出的无声调拼音(ü 写作 v),只含 a 到 z,不含空格和撇号,长度不超过 64
(Gateway 一段最多接受 64 个字母,决策 0021)。`text` 是标准答案,只含简体汉字。

依赖(用 uv 或 pip 装在一个独立虚拟环境里):huggingface_hub pyarrow pypinyin zhconv numpy
用法:
    python build_corpus.py --cache ./dl --out ../corpus/corpus.jsonl

场景与来源(都是公开数据集,许可证见 ../README.md):
    chat    对话     BelleGroup/multiturn_chat_0.8M,只取 Human 的话
    news    新闻     seamew/THUCNewsText(THUCNews 的文本)
    wiki    百科     wikimedia/wikipedia 20231101.zh 第 0 分片,只留简体
    poetry  诗词     chinese-poetry/chinese-poetry 的全唐诗和宋诗,转简体;单句与对句各半
    qa      问答     wangrui6/Zhihu-KOL 第 0 分片,取回答正文
    word    词语     jieba 词典,2 到 4 个字,按词频加权不放回抽样(贴近真实输入的分布)
    name    人名地名 jieba 词典里词性是 nr、ns 的词,2 到 4 个字,均匀抽样
"""
import argparse
import glob
import json
import math
import random
import re
import urllib.request
from pathlib import Path

import numpy as np
from pypinyin import Style, lazy_pinyin
from zhconv import convert

HAN = re.compile(r"[一-鿿]+")
SPLIT = re.compile(r"[，。！？；：、,.!?;:\n\r\t\s“”‘’《》（）()\[\]【】—…·\-—~]+")
MIN_LEN, MAX_LEN = 5, 20          # 句子(分句)的字数范围
MAX_LETTERS = 64


def pinyin_of(text: str) -> str:
    syl = lazy_pinyin(text, style=Style.NORMAL, v_to_u=False, errors="ignore")
    return "".join(syl)


def usable(text: str) -> bool:
    if not HAN.fullmatch(text):
        return False
    letters = pinyin_of(text)
    return letters.isascii() and letters.isalpha() and letters.islower() and len(letters) <= MAX_LETTERS


def simplified(text: str) -> bool:
    return convert(text, "zh-cn") == text


def clauses(text: str, lo=MIN_LEN, hi=MAX_LEN):
    for part in SPLIT.split(text):
        if lo <= len(part) <= hi and HAN.fullmatch(part):
            yield part


def sample_unique(pool, n, rng, key=lambda x: x):
    """从候选里无放回抽 n 条:先去重,再随机打乱,取前 n 条能转出合格拼音的。"""
    seen, out = set(), []
    pool = list(dict.fromkeys(pool))
    rng.shuffle(pool)
    for item in pool:
        text = key(item)
        if text in seen or not usable(text):
            continue
        seen.add(text)
        out.append(text)
        if len(out) == n:
            break
    return out


def load_chat(cache: Path, limit_lines=120000):
    path = cache / "belle" / "multiturn_chat_0.8M.json"
    pool = []
    with open(path, encoding="utf-8") as f:
        for i, line in enumerate(f):
            if i >= limit_lines:
                break
            row = json.loads(line)
            for turn in re.findall(r"Human:(.*?)(?:\nAssistant:|$)", row["instruction"], flags=re.S):
                pool.extend(clauses(turn))
    return pool


def load_news(cache: Path, limit_rows=20000):
    import pyarrow as pa

    path = glob.glob(str(cache / "thuc" / "**" / "*train.arrow"), recursive=True)[0]
    try:
        table = pa.ipc.open_stream(open(path, "rb")).read_all()
    except pa.ArrowInvalid:
        table = pa.ipc.open_file(path).read_all()
    pool = []
    for row in table.slice(0, limit_rows).to_pylist():
        pool.extend(clauses(row["text"]))
    return pool


def load_wiki(cache: Path, limit_rows=60000):
    import pyarrow.parquet as pq

    path = glob.glob(str(cache / "wiki" / "**" / "*.parquet"), recursive=True)[0]
    table = pq.read_table(path, columns=["text"]).slice(0, limit_rows)
    pool = []
    for text in table.column("text").to_pylist():
        pool.extend(c for c in clauses(text) if simplified(c))
    return pool


def load_qa(cache: Path, limit_rows=30000):
    import pyarrow.parquet as pq

    path = glob.glob(str(cache / "zhihu" / "**" / "*.parquet"), recursive=True)[0]
    table = pq.read_table(path, columns=["RESPONSE"]).slice(0, limit_rows)
    pool = []
    for text in table.column("RESPONSE").to_pylist():
        pool.extend(c for c in clauses(text) if simplified(c))
    return pool


def load_poetry(cache: Path, rng):
    singles, couplets = [], []
    for path in sorted(glob.glob(str(cache / "poetry" / "poet.*.json"))):
        for poem in json.load(open(path, encoding="utf-8")):
            lines = [convert(p, "zh-cn") for p in poem.get("paragraphs", [])]
            lines = [HAN.sub(lambda m: m.group(0), l) for l in lines]
            parts = []
            for l in lines:
                parts.extend(p for p in SPLIT.split(l) if p)
            for p in parts:
                if 5 <= len(p) <= 7 and HAN.fullmatch(p):
                    singles.append(p)
            for a, b in zip(parts[0::2], parts[1::2]):
                if len(a) == len(b) and 5 <= len(a) <= 7 and HAN.fullmatch(a) and HAN.fullmatch(b):
                    couplets.append(a + b)
    return singles, couplets


def load_words(cache: Path):
    path = cache / "jieba_dict.txt"
    if not path.exists():
        urllib.request.urlretrieve(
            "https://raw.githubusercontent.com/fxsjy/jieba/master/jieba/dict.txt", path
        )
    rows = []
    for line in open(path, encoding="utf-8"):
        parts = line.split()
        if len(parts) >= 2:
            rows.append((parts[0], int(parts[1]), parts[2] if len(parts) > 2 else ""))
    return rows


def weighted_sample(rows, n, rng, np_rng):
    rows = [r for r in rows if 2 <= len(r[0]) <= 4 and HAN.fullmatch(r[0]) and simplified(r[0]) and r[1] >= 20]
    weights = np.array([r[1] for r in rows], dtype=float)
    # 不放回加权抽样(Efraimidis-Spirakis):key = u^(1/w),取最大的 n 个。
    keys = np_rng.random(len(rows)) ** (1.0 / weights)
    order = np.argsort(-keys)
    out = []
    for idx in order:
        text = rows[idx][0]
        if usable(text):
            out.append(text)
            if len(out) == n:
                break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", type=Path, required=True, help="下载好的数据所在目录")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--per-scenario", type=int, default=5000)
    ap.add_argument("--seed", type=int, default=20261213)
    args = ap.parse_args()
    n = args.per_scenario
    rng = random.Random(args.seed)
    np_rng = np.random.default_rng(args.seed)

    scenarios = {}
    scenarios["chat"] = sample_unique(load_chat(args.cache), n, rng)
    scenarios["news"] = sample_unique(load_news(args.cache), n, rng)
    scenarios["wiki"] = sample_unique(load_wiki(args.cache), n, rng)
    singles, couplets = load_poetry(args.cache, rng)
    half = n // 2
    scenarios["poetry"] = sample_unique(singles, half, rng) + sample_unique(couplets, n - half, rng)
    scenarios["qa"] = sample_unique(load_qa(args.cache), n, rng)
    rows = load_words(args.cache)
    scenarios["word"] = weighted_sample(rows, n, rng, np_rng)
    names = [r for r in rows if r[2] in ("nr", "ns") and 2 <= len(r[0]) <= 4 and HAN.fullmatch(r[0]) and simplified(r[0])]
    names = sample_unique([r[0] for r in names], n, rng)
    scenarios["name"] = names

    args.out.parent.mkdir(parents=True, exist_ok=True)
    total = 0
    rows_out = {}
    for scenario, texts in scenarios.items():
        if len(texts) < n:
            print(f"警告:{scenario} 只有 {len(texts)} 条(目标 {n})")
        rows_out[scenario] = [
            {"id": f"{scenario}-{i:05d}", "scenario": scenario, "text": text, "letters": pinyin_of(text)}
            for i, text in enumerate(texts, 1)
        ]
        avg_c = sum(len(t) for t in texts) / max(1, len(texts))
        avg_l = sum(len(pinyin_of(t)) for t in texts) / max(1, len(texts))
        print(f"{scenario:7s} {len(texts):5d} 条,平均 {avg_c:.1f} 字 / {avg_l:.1f} 字母")
    # 交错排列:第 1 条各场景、第 2 条各场景……。慢后端(单实例、每句要几秒)只跑前 k*7 条时,
    # 每个场景恰好是前 k 条,样本仍然均衡;跑得越久覆盖越多,任何时候中断都可以分析。
    with open(args.out, "w", encoding="utf-8") as f:
        for i in range(n):
            for scenario in scenarios:
                if i < len(rows_out[scenario]):
                    f.write(json.dumps(rows_out[scenario][i], ensure_ascii=False) + "\n")
                    total += 1
    print(f"共 {total} 条 -> {args.out}")


if __name__ == "__main__":
    main()
