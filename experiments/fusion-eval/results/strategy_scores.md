# 内置融合策略的离线评分

日期:2026-12-21。性质:测量记录,不是决定。对应产品仓库决策 0072 的第 4 步。先在 2026-12-13 的原始回答上评过一次;`wanxiang`、`rime-ice`、`rime-frost` 能报告 `consumed_lens` 之后,对这三个引擎重采,再评一次(覆盖优先的问题,需求 F11)。下面是第二次的结果,文末附和第一次的对比。
数字是 `gateway/src/frontend/pinyin_merge.rs` 里四个内置策略在**公开文本、离线、没有上下文**下的结果,不是线上数据。
英文原稿在产品仓库 `docs/research/fusion-strategies.md`,两边数字相同;重跑后先改产品仓库,再同步这里。

和本目录其他结果的区别:`top3_weighted.md` 等用的是 `scripts/fuse_vote.py` 的简单多数投票,不看引擎顺序;
本文量的是**生产代码里的四个策略**(`pinyin_eval fuse --strategy <id>`),引擎顺序按生产的引擎档位(决策 0039)排,所以引擎顺序会影响 `anchor`。

## 设置

| 项 | 值 |
| --- | --- |
| 语料 | `corpus/corpus.jsonl`:35000 条,七个场景各 5000(chat、news、wiki、poetry、qa、word、name),公开数据集,种子 `20261213` |
| 回答 | 11 个后端,每个输入一条。其中 8 个是 2026-12-13 采集的原始回答(`data/raw_20261213.jsonl.xz`);`wanxiang`、`rime-ice`、`rime-frost` 在 2026-12-21 重采(各 35000 条,无失败),带产品仓库决策 0010 补记里的 `consumed_lens` 推断。四个策略用同一份,所以比较是成对的(同一输入、同一批回答) |
| 三个引擎怎么采的 | 用三个后端的私有副本(独立的 socket、独立的方案数据副本),没有动正在使用的实例。`wanxiang` 起了六个实例,各采一部分语料;各实例的数据副本复制自同一份方案数据。重采与 2026-12-13 不是同一次运行,所以这三个引擎和旧记录的差别可能不止 `consumed` |
| 代码 | 生产源码 `pinyin_merge.rs`,经 `#[path]` 并入 `gateway/examples/pinyin_eval.rs`;`fuse --strategy <id>` 选策略 |
| 评分 | 整句标准答案在融合列表里的名次:top 1 是第 1 名,top 5 是首页,top 15 是三页。差值是成对的,正态近似 95% 区间 |
| 引擎集合 | 决策 0039 的四个档位(`balanced`、`quality`、`page`、`fast`),按档位列出的顺序;另加本目录 README 的 10 个引擎。`single` 不测:只有一路时所有策略都给出该引擎自己的顺序;`weighted`(决策 0072 第 5 步)也不测:它的结果取决于用户填的权重 |

四个策略:

| 策略 | 做法 |
| --- | --- |
| `coverage-majority`(默认) | 覆盖度优先,同层内按多数和名次(决策 0018 的原规则,未改) |
| `rrf` | 倒数名次融合(决策 0009) |
| `anchor` | 以第一路的顺序为准,其他路只补充 |
| `majority` | 按给出该候选的引擎数排序 |

复现(在产品仓库 `repos/pinshuo` 里;`strategy_scores.py` 在产品仓库的 `tools/pinyin-eval/`):

```bash
xz -dc <fusion-eval>/data/raw_20261213.jsonl.xz > raw.jsonl   # 再换入重采的 wanxiang、rime-ice、rime-frost 记录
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
| `coverage-majority` | 54.3% | — | 65.0% | — | 68.4% |
| `rrf` | 54.3% | +0.00 ± 0.00 | 64.9% | -0.13 ± 0.04 | 68.4% |
| `anchor` | 50.7% | -3.52 ± 0.26 | 54.2% | -10.77 ± 0.33 | 54.7% |
| `majority` | 52.6% | -1.64 ± 0.16 | 58.6% | -6.37 ± 0.26 | 59.1% |

#### wanxiang、rime-frost、libime、qqpinyin(`quality`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 55.6% | — | 67.2% | — | 71.4% |
| `rrf` | 55.6% | +0.00 ± 0.00 | 62.4% | -4.77 ± 0.22 | 62.9% |
| `anchor` | 54.1% | -1.53 ± 0.20 | 58.0% | -9.18 ± 0.31 | 58.5% |
| `majority` | 53.6% | -1.99 ± 0.17 | 57.2% | -9.99 ± 0.31 | 57.7% |

#### rime-frost、rime-ice、qingjian、libime、qqpinyin(`page`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 52.3% | — | 60.2% | — | 63.6% |
| `rrf` | 52.3% | +0.00 ± 0.00 | 60.2% | -0.04 ± 0.02 | 60.7% |
| `anchor` | 50.7% | -1.56 ± 0.20 | 54.2% | -6.01 ± 0.27 | 54.7% |
| `majority` | 49.4% | -2.93 ± 0.21 | 55.5% | -4.74 ± 0.22 | 56.2% |

#### doubao、rime-frost、rime-ice、libime(`fast`)

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 48.6% | — | 65.0% | — | 65.6% |
| `rrf` | 48.6% | +0.00 ± 0.00 | 53.3% | -11.64 ± 0.34 | 54.7% |
| `anchor` | 43.8% | -4.81 ± 0.25 | 53.2% | -11.77 ± 0.34 | 53.8% |
| `majority` | 43.2% | -5.33 ± 0.30 | 47.1% | -17.89 ± 0.40 | 48.9% |

#### 10 个引擎:doubao、wanxiang、rime-frost、rime-ice、qingjian、libime、sogou、xunfei、qqpinyin、baidu

| 策略 | top 1 | top 1 − 参照 | top 5 | top 5 − 参照 | top 15 |
| --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 48.4% | — | 59.6% | — | 66.2% |
| `rrf` | 48.4% | +0.00 ± 0.00 | 57.7% | -1.91 ± 0.14 | 58.8% |
| `anchor` | 43.8% | -4.67 ± 0.24 | 53.2% | -6.37 ± 0.30 | 53.8% |
| `majority` | 46.8% | -1.61 ± 0.23 | 54.9% | -4.69 ± 0.22 | 56.0% |

#### 10 个引擎的 top 1 分场景

| 策略 | chat | name | news | poetry | qa | wiki | word |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `coverage-majority` | 80.6% | 33.5% | 53.0% | 0.9% | 59.0% | 35.4% | 76.7% |
| `rrf` | 80.6% | 33.5% | 53.0% | 0.9% | 59.0% | 35.4% | 76.7% |
| `anchor` | 74.3% | 31.6% | 45.8% | 0.9% | 53.0% | 28.7% | 72.1% |
| `majority` | 78.5% | 31.4% | 50.5% | 0.7% | 56.2% | 34.7% | 75.7% |

和 2026-12-13 的数据(只有 `doubao` 报告消耗字母数)相比:

| 集合 | `coverage-majority` top 5,之前 → 现在 | `rrf` top 5 − 参照,之前 → 现在 | `majority` top 1,之前 → 现在 |
| --- | --- | --- | --- |
| `balanced` | 57.4% → 65.0% | +0.00 → -0.13 | 40.9% → 52.6% |
| `quality` | 59.1% → 67.2% | +0.00 → -4.77 | 38.6% → 53.6% |
| `page` | 55.1% → 60.2% | +0.00 → -0.04 | 29.5% → 49.4% |
| `fast` | 53.3% → 65.0% | +0.00 → -11.64 | 45.6% → 43.2% |
| 10 个引擎 | 52.7% → 59.6% | +0.03 → -1.91 | 32.5% → 46.8% |

## 能读出什么,不能读出什么

- **覆盖度分层起作用,但只在首页。** `rrf` 和 `coverage-majority` 在五组上的 top 1 仍然完全相同(差为 0.00)。top 5 上 `coverage-majority` 领先 0.04 到 11.6 个百分点,top 15 上领先 0 到 10.9 个百分点。也就是说,分层决定的是首选后面首页上放什么,不是首选。
- **这个指标天然偏向覆盖优先。** 标准答案是整句;把覆盖整个输入的候选排在前面的规则,自然会把整句排得更靠前,不管别的代价是什么。结果说明分层做到了决策 0018 设计它要做的事,不能说明首页这样排对人更好;那需要线上数据。
- **推断不是精确值。** 在真实的万象方案上对照 librime,后端给出的长度 96.3% 正确、3.7% 错误(产品仓库决策 0010 的补记);`rime-ice`、`rime-frost` 没有这样核对过。`libime`、`qqpinyin`、`sogou` 等仍不报告,它们的短候选仍被当成消耗了全部字母。
- **知道消耗字母数后,`majority` 大幅回升**:五组里有四组的 top 1 比旧数据高 11.7 到 19.9 个百分点(`fast` 组低 2.4),因为一个引擎标为部分覆盖的单字,不再算作整句的一票。它的 top 1 仍比默认低 1.6 到 5.3 个百分点;和 `anchor` 比,两组领先(`balanced` 和 10 引擎),三组落后。
- **`anchor` 跟随集合里的第一路,这里的顺序是档位的顺序**(`fast` 档第一路是 `doubao`,并不是最强的引擎)。它比默认少 1.5 到 4.8 个百分点的首选。
- 10 引擎和 4 引擎的集合里含线上不能同样访问的引擎(商业引擎要经桥接,决策 0039 第 4 项),档位的延迟不在这份评分里。诗词对所有策略都接近零(top 1 为 0.9%):语料超出拼音输入法设计的范围。
- `strategy_scores.py` 只输出计数和比率,不输出语料文字。

## 还没回答的

- 线上数据:决策日志(决策 0049)记录选了哪个候选、来自哪一路,但没有各路的完整候选表,回放不了策略。要加记录模式,那是另一个关于隐私的决定。
- 不报告消耗字母数的引擎(`libime`、`qqpinyin`、商业引擎)。在它们报告之前,分层只作用于三个 librime 引擎和 `doubao`。
- `weighted` 有意不评分,见「设置」。

## 给设置页的读法

- `coverage-majority`(默认)在五组上 top 1 最好(与 `rrf` 并列),top 5、top 15 都最好。
- `rrf` 的首选与默认相同;首页少 0.04 到 11.6 个百分点,某一路列出很多部分覆盖的候选时差得最多(`fast` 组)。
- `anchor` 的 top 1 少 1.5 到 4.8 个百分点,top 5 少 6.0 到 11.8 个百分点。适合信任某一个引擎、只想让其他引擎补位的人。
- `majority` 的 top 1 在五组上都比默认低 1.6 到 5.3 个百分点,top 5 低 4.7 到 17.9 个百分点。
- 这些是公开文本上的离线数字,没有上下文,也没有个人词库;不是对一个人实际看到的结果的承诺。
