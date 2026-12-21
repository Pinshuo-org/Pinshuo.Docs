# 内置融合策略的离线评分

日期:2026-12-21。性质:测量记录,不是决定。对应产品仓库决策 0072 的第 4 步。
数字是 `gateway/src/frontend/pinyin_merge.rs` 里四个内置策略在**公开文本、离线、没有上下文**下的结果,不是线上数据。
英文原稿在产品仓库 `docs/research/fusion-strategies.md`,两边数字相同;重跑后先改产品仓库,再同步这里。

和本目录其他结果的区别:`top3_weighted.md` 等用的是 `scripts/fuse_vote.py` 的简单多数投票,不看引擎顺序;
本文量的是**生产代码里的四个策略**(`pinyin_eval fuse --strategy <id>`),引擎顺序按生产的引擎档位(决策 0039)排,所以引擎顺序会影响 `anchor`。

## 设置

| 项 | 值 |
| --- | --- |
| 语料 | `corpus/corpus.jsonl`:35000 条,七个场景各 5000(chat、news、wiki、poetry、qa、word、name),公开数据集,种子 `20261213` |
| 回答 | 2026-12-13 采集的 11 个后端原始回答(`data/raw_20261213.jsonl.xz`),四个策略用同一份,所以比较是成对的(同一输入、同一批回答) |
| 代码 | 生产源码 `pinyin_merge.rs`,经 `#[path]` 并入 `gateway/examples/pinyin_eval.rs`;`fuse --strategy <id>` 选策略 |
| 评分 | 整句标准答案在融合列表里的名次:top 1 是第 1 名,top 5 是首页,top 15 是三页。差值是成对的,正态近似 95% 区间 |
| 引擎集合 | 决策 0039 的四个档位(`balanced`、`quality`、`page`、`fast`),按档位列出的顺序;另加本目录 README 的 10 个引擎。`single` 不测:只有一路时所有策略都给出该引擎自己的顺序 |

四个策略:

| 策略 | 做法 |
| --- | --- |
| `coverage-majority`(默认) | 覆盖度优先,同层内按多数和名次(决策 0018 的原规则,未改) |
| `rrf` | 倒数名次融合(决策 0009) |
| `anchor` | 以第一路的顺序为准,其他路只补充 |
| `majority` | 按给出该候选的引擎数排序 |

复现(在产品仓库 `repos/pinshuo` 里;`strategy_scores.py` 在产品仓库的 `tools/pinyin-eval/`):

```bash
xz -dc <fusion-eval>/data/raw_20261213.jsonl.xz > raw.jsonl
for s in coverage-majority rrf anchor majority; do
  cargo run --release -p pinshuo-gateway --example pinyin_eval -- fuse \
    --corpus <fusion-eval>/corpus/corpus.jsonl --raw raw.jsonl --subsets subsets.txt --out fused-$s.json --strategy $s
done
python3 -I tools/pinyin-eval/strategy_scores.py coverage-majority=fused-coverage-majority.json rrf=fused-rrf.json anchor=fused-anchor.json majority=fused-majority.json
```

## 结果

每张表的"− 参照"是该策略减去 `coverage-majority` 的百分点差,后面是 95% 区间半宽。

#### rime-frost、libime、qqpinyin(`balanced`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 54.2% | — | 57.4% | — | 58.7% |
| `rrf` | 54.2% | +0.00 ± 0.00 | 57.4% | +0.00 ± 0.00 | 58.7% |
| `anchor` | 50.7% | -3.48 ± 0.25 | 54.2% | -3.23 ± 0.25 | 54.7% |
| `majority` | 40.9% | -13.24 ± 0.36 | 51.5% | -5.96 ± 0.25 | 52.6% |

#### wanxiang、rime-frost、libime、qqpinyin(`quality`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 55.6% | — | 59.1% | — | 59.9% |
| `rrf` | 55.6% | +0.00 ± 0.00 | 59.1% | +0.00 ± 0.00 | 59.9% |
| `anchor` | 54.1% | -1.51 ± 0.20 | 58.1% | -1.02 ± 0.19 | 58.5% |
| `majority` | 38.6% | -17.02 ± 0.40 | 50.5% | -8.55 ± 0.29 | 51.9% |

#### rime-frost、rime-ice、qingjian、libime、qqpinyin(`page`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 52.2% | — | 55.1% | — | 56.2% |
| `rrf` | 52.2% | +0.00 ± 0.00 | 55.1% | +0.00 ± 0.00 | 56.2% |
| `anchor` | 50.7% | -1.53 ± 0.20 | 54.2% | -0.90 ± 0.20 | 54.7% |
| `majority` | 29.5% | -22.71 ± 0.45 | 44.1% | -10.93 ± 0.33 | 49.1% |

#### doubao、rime-frost、rime-ice、libime(`fast`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 48.6% | — | 53.3% | — | 54.8% |
| `rrf` | 48.6% | +0.00 ± 0.01 | 53.3% | +0.00 ± 0.01 | 54.8% |
| `anchor` | 43.8% | -4.86 ± 0.25 | 53.2% | -0.11 ± 0.25 | 53.8% |
| `majority` | 45.6% | -3.05 ± 0.26 | 49.6% | -3.67 ± 0.20 | 51.8% |

#### 10 个引擎:doubao、wanxiang、rime-frost、rime-ice、qingjian、libime、sogou、xunfei、qqpinyin、baidu

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 48.5% | — | 52.7% | — | 58.2% |
| `rrf` | 48.5% | +0.00 ± 0.01 | 52.7% | +0.03 ± 0.02 | 58.2% |
| `anchor` | 43.8% | -4.72 ± 0.24 | 53.2% | +0.48 ± 0.25 | 53.8% |
| `majority` | 32.5% | -15.95 ± 0.40 | 50.2% | -2.55 ± 0.19 | 55.9% |

#### 10 个引擎的 top 1 分场景

| 策略 | chat | name | news | poetry | qa | wiki | word |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 80.7% | 33.5% | 53.1% | 0.9% | 59.0% | 35.4% | 76.7% |
| `rrf` | 80.7% | 33.5% | 53.1% | 0.9% | 59.0% | 35.4% | 76.7% |
| `anchor` | 74.3% | 31.6% | 45.8% | 0.9% | 53.0% | 28.7% | 72.1% |
| `majority` | 50.5% | 20.5% | 29.3% | 0.2% | 34.5% | 18.1% | 74.7% |

## 能读出什么,不能读出什么

- **11 个引擎里只有一个报告每个候选消耗了几个字母**(`doubao`,35000 条里有 34997 条;其余 10 个的 `consumed` 为空,即产品需求里未决的 D3)。
  `coverage-majority` 的覆盖度分层只在候选消耗字母数不同时才起作用,所以这批数据上它几乎不动。
  **`rrf` 和 `coverage-majority` 的 top 1、top 5 在五组里有四组相差不超过 ±0.01 个百分点,10 引擎一组为 +0.03,这个实验分不出两者。**
  它对决策 0018 的覆盖优先既不支持也不反对;要回答它,需要报告消耗字母数的引擎,或线上数据。
- 没有逐候选的消耗字母数时,短候选(单字、双字词)被当成消耗了全部字母,并算给每个列出它的引擎。这是 Gateway 现在从这些引擎实际看到的,所以数字忠实于引擎现状;也是 `majority` 受伤最重的原因:它把多数引擎列在前面的放前面,而短的常用词被很多引擎列出。
- **`anchor` 跟随集合里的第一路,这里的顺序是档位的顺序**(`fast` 档第一路是 `doubao`,并不是最强的引擎)。`anchor` 相对默认的损失取决于谁是主引擎:`quality` 档以 `wanxiang` 为先,少 1.5 个点;`doubao` 为先,少 4.9 个点。
- 10 引擎和 4 引擎的集合里含线上不能同样访问的引擎(商业引擎要经桥接,决策 0039 第 4 项),档位的延迟不在这份评分里。诗词对所有策略都接近零(top 1 为 0.9%):语料超出拼音输入法设计的范围。
- `strategy_scores.py` 只输出计数和比率,不输出语料文字。

## 覆盖优先的评测需要什么

本文答不了的问题:`coverage-majority` 的覆盖度分层是否优于单纯的名次融合。这需要候选带"消耗了几个字母",数据才知道"这个候选覆盖了整个输入"。
现在缺在源头:`wanxiang` 后端发的 `consumed_lens` 为空(`backends/wanxiang/src/engine.rs`,两处),除 `doubao` 外的引擎也一样;协议允许这样(`protocol/engine`:与 `texts` 等长或为空)。两条路,按成本从低到高:

1. **用能报告消耗字母数的引擎重新采集。** 先改引擎(librime 可能从组合的分段末端取;未核实;即需求 D3),对它重采 35000 条,再在含它的集合上给四个策略评分。2026-12-13 的原始文件留作基线。要求引擎在跑、没人在打字(`pinyin_eval collect` 会占着单实例后端)。
2. **线上数据。** 决策日志(决策 0049)记录选了哪个候选、来自哪一路,但没有各路的完整候选表,回放不了策略。要加记录模式,那是另一个关于隐私的决定(决策 0049 里关于文字的一项)。

在这两条有结果之前,`coverage-majority` 继续是默认,理由是它是没改过的原规则,**不是**因为本文证明它胜过 `rrf`。产品仓库里记为需求 F11(`docs/testing/pinyin-input-requirements.md`)。

## 给设置页的读法

- `coverage-majority`(默认)在五组上 top 1 和 top 5 都是最好或并列最好,唯一例外是 10 引擎组的 top 5:`anchor` 高 0.5 个点(+0.48 ± 0.25),但 top 1 低 4.7 个点。
- `rrf` 在这批数据上与默认相当(见上第一条):选它没有损失也没有收益。
- `anchor` 在 4 到 5 引擎的集合上,top 1 少 1.5 到 4.9 个点,top 5 少 0.1 到 3.2 个点。适合信任某一个引擎、只想让其他引擎补位的人。
- `majority` 在这里明显最差:每组 top 1 比默认低 3.1 到 22.7 个点。
- 这些是公开文本上的离线数字,没有上下文,也没有个人词库;不是对一个人实际看到的结果的承诺。
