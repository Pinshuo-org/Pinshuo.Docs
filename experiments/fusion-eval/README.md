# 多拼音引擎融合评测(fusion-eval)

这个目录是拼说"多引擎混合"方案的**可重复评测**:固定语料、固定流程、固定统计方法,
换引擎、换融合算法、换版本之后重跑一遍,就能得到可比的数字。

- 方案(本文):要回答什么问题、怎么测、怎么算、哪里会错。
- 结果和结论:[`results/REPORT.md`](results/REPORT.md)(每次重跑更新,并记录版本和日期)。
- 前三名加权评分(第 1 名 5 分、第 2 名 3 分、第 3 名 2 分)下,简单多数投票的融合是否好于各单引擎:[`results/top3_weighted.md`](results/top3_weighted.md)(用 `scripts/top3_weighted.py`,融合用 `fuse_vote.py`)。
- 剔除哪些引擎损失最小、最小的"不劣于全集"的组合是哪几个(逐个剔除、边际贡献、反向逐步剔除、留出验证;第二指标可取首页 top5 或 Top 3 加权):[`results/minimal_subset.md`](results/minimal_subset.md)(用 `scripts/minimal_subset.py`)。
- 把成本(延迟、桥接数、引擎数)算进去之后,最小的"不劣于全集"的组合:[`results/cost_subset.md`](results/cost_subset.md)(用 `scripts/cost_subset.py`,各引擎单键耗时在 `data/engine_cost_20261214.json`,抄自 `results/latency.md`)。
- 生产代码里四个内置融合策略(`coverage-majority`、`rrf`、`anchor`、`majority`)的离线评分(与上面几项不同:这里量的是生产的策略,引擎按档位顺序,不是简单多数投票):[`results/strategy_scores.md`](results/strategy_scores.md)(程序在产品仓库的 `gateway/examples/pinyin_eval.rs` 的 `fuse --strategy`,统计用产品仓库的 `tools/pinyin-eval/strategy_scores.py`)。
- 语料:[`corpus/`](corpus/)。原始后端回答:[`data/`](data/)(`raw_20261213.jsonl.xz`,解压后即各引擎一行一条;分层结果见 [`results/`](results/),先读 `results/REPORT.md`)。
- 脚本:[`scripts/`](scripts/)(语料、统计、报告)。采集程序在产品仓库
  `Pinshuo-org/pinshuo` 的 `gateway/examples/pinyin_eval.rs`(`collect`);融合是本目录的 `scripts/fuse_vote.py`(简单多数投票),不再用那个程序里的生产融合(`fuse`)。

## 1. 要回答的问题

拼说同时问多个拼音输入法引擎,把它们的候选融合起来。**融合本身**有没有用?
2026-12-14 起,本实验只研究"最简单的融合"——**简单多数投票**(见第 2 节)——是否好于单个引擎;
**不考虑生产的优先级顺序和锚定引擎**(生产算法的结果取决于引擎排序,不是在回答"融合本身有没有用")。具体拆成三个可检验的假设:

| 编号 | 假设 | 判据 |
| --- | --- | --- |
| H1 | 融合的**首选**不比最强的单个引擎差 | 融合 top1 − 最强单引擎 top1 的 95% 置信区间下界不低于 0 |
| H2 | 融合的首选明显好于**随便挑一个**单引擎(不必事先知道哪个引擎在哪个场景最强) | 融合 top1 − 单引擎平均 top1 > 0,且逐场景不输给该场景最强者太多 |
| H3 | 融合让正确答案更靠前:首页(5 项)和三页(15 项)里的召回更高 | top5、top15 高于任何单引擎 |

"首选"指不翻页、不选词,用户敲完拼音后直接按空格上屏的那一项。

> 原先还有第四个假设 H4(引擎越多越好、不同引擎族比同族更有价值),已于 2026-12-14 删除,不再研究:各引擎的运行逻辑完全不同(有的是大模型,有的是 N-Gram,有的是语法模型),"路数"和"引擎族"都不是有意义的分析维度。

## 2. 被测对象

- **对照组(单引擎)**:每个后端单独,取它自己返回的第 1 项。
- **实验组(融合)**:同一批后端的回答,经**简单多数投票**(`scripts/fuse_vote.py`)融合,取第 1 项。规则:
  - 候选的身份是(文字, 消耗的字母数);文字相同但消耗字母数不同的算两个候选。
  - 每个参与的引擎给自己的第 1 个候选投 1 票;票数多者在前(相对多数,不要求过半)。
  - 票数相同时,比各引擎名次倒数之和(Σ 1/名次,引擎没给这个候选就不加);仍然相同时按(文字, 消耗字母数)的字典序。
  - 没有权重、没有优先级、没有锚定引擎:**引擎的顺序不影响结果**。只有 1 个引擎时,结果就是它自己的顺序(与生产代码对单引擎的结果逐条一致,已核对)。
  - 名次只看融合结果的前 15 项(3 页)。
- 融合不含生产融合的覆盖度优先、读深、上下文重排(评测里没有上下文)。参与规则与生产一致:这一路必须成功、有候选、页大小为 5、预编辑字母数等于输入字母数,否则这个输入上它不投票。
- 引擎:`doubao、wanxiang、rime-frost、rime-ice、qingjian、libime、sogou、xunfei、qqpinyin、baidu`(10 路;微信输入法 wetype 不参与融合,见第 5 节)。

## 3. 语料

七个场景,每个场景 **5000 条**,固定种子 `20261213`,不放回抽样,全部来自公开数据集。
生成脚本:`scripts/build_corpus.py`。语料文件 `corpus/corpus.jsonl` 把各场景**交错排列**(各场景第 1 条、各场景第 2 条……),
所以只跑前 `7k` 条时每个场景恰好是前 `k` 条,样本仍然均衡;慢引擎因此可以只跑一部分而不引入场景偏差。

| 场景 | 说明 | 来源 | 选取 |
| --- | --- | --- | --- |
| `chat` 对话 | 口语短句 | BelleGroup/multiturn_chat_0.8M 里 Human 一方的话 | 按标点切成 5 到 20 字的分句 |
| `news` 新闻 | 书面新闻语体 | seamew/THUCNewsText(THUCNews) | 同上 |
| `wiki` 百科 | 百科语体,专有名词多 | wikimedia/wikipedia 20231101.zh 第 0 分片,只留简体 | 同上 |
| `poetry` 诗词 | 古诗词,非现代语法 | chinese-poetry 的全唐诗、宋诗,转简体 | 单句和对句各一半,5 到 7 字一句 |
| `qa` 问答 | 网络社区问答 | wangrui6/Zhihu-KOL 第 0 分片 | 回答正文的分句 |
| `word` 词语 | 日常词(2 到 4 字) | jieba 词典 | 按词频加权不放回抽样,贴近真实输入分布 |
| `name` 人名地名 | 专名(2 到 4 字) | jieba 词典里词性 nr、ns 的词 | 均匀抽样 |

规则:

- 每条是**纯简体汉字**,5 到 20 字(词语和专名 2 到 4 字),拼音不超过 64 个字母(Gateway 一段最多 64 个字母,决策 0021)。
- 标准拼音由 pypinyin(词典模式)生成,无声调,`ü` 写作 `v`,不带撇号。同一条语料的拼音对所有引擎一样,
  所以 pypinyin 的多音字误读只会同等地拉低所有引擎(见"有效性威胁")。
- 每个场景内去重。语料只含分句和词,不含整篇文章;来源和许可证见 `corpus/SOURCES.md`。

## 4. 方法

### 4.1 采集(`pinyin_eval collect`)

直连各后端的 Unix socket(引擎协议 `protocol/engine/`),对每个输入:`PinyinReset` → 逐个字母 `PinyinKey`(`candidate_page_size = 5`)→
记下最后一次返回的预编辑、候选表(前 30 项)和 `consumed_lens` → `PinyinReset`。每个后端、每个输入一条 JSONL 记录。

- 失败(超时、后端不可用)的输入重试 2 次,仍失败就记一条失败记录;**失败算这个引擎没答对**(融合里则是这一路缺席,和线上丢路一样)。
- 可以中断后续跑(`collect` 跳过已成功的记录)。
- 单实例后端(搜狗、豆包、百度、QQ、万象)每个输入要几百毫秒到十几秒,所以慢引擎只跑语料的前一部分,见"5. 分层"。

### 4.2 离线融合(`scripts/fuse_vote.py`)

所有子集共用同一份后端回答,所以比较是**成对**的:同一个输入、同一批回答,只有"参与融合的引擎集合"不同。
对每个输入、每个子集:

1. 去掉本输入里没有候选、页大小不是 5、预编辑字母数与输入不符的那一路(与 `pinyin_multi::install` 的丢路条件一致)。
2. 剩下的各路按第 2 节的简单多数投票规则排序,保留前 15 项。
3. 在融合结果里找"文字等于标准答案且消耗全部字母"的候选,记它的名次(1 起,没有为 0)。

不经过真实 Gateway 的原因:(a) 一次采集可以回放任意子集(10 个引擎共 1023 个子集);(b) 不受 Gateway 的限时丢路(150 毫秒,决策 0009)影响,
量的是排序算法本身,延迟和丢路另作评测(`tools/pinshuo-latency`)。

### 4.3 完整样本

比较某个子集时,**只用参与它的所有后端都有记录的输入**("没跑到"不是失败,从比较里拿掉)。
所以每个分层有各自的样本数,见结果表的"完整样本"。

## 5. 分层(嵌套样本)

分层是按"哪些引擎参与融合"划分的,三层嵌套:F ⊂ C ⊂ W。引擎的速度差很多(几十毫秒到十几秒每条),最初只跑了前缀(F 14000、C 3500、W 700),
2026-12-14 起所有 11 个引擎都已采满 **35000 条**(`data/raw_20261213.jsonl.xz` 共 385000 条,全部成功),三层都用全量 35000 条:

| 层 | 引擎 | 输入 | 子集数 |
| --- | --- | --- | --- |
| F(快) | doubao、rime-frost、rime-ice、qingjian、libime | 全部 35000 条(各场景 5000) | 31 |
| C(商业) | F 层 + sogou、xunfei、qqpinyin、baidu | 全部 35000 条(各场景 5000) | 511 |
| W(万象) | C 层 + wanxiang | 全部 35000 条(各场景 5000) | 1023 |

微信输入法(wetype)同样采满 35000 条,但它在持续输入下会丢字母、桥接崩溃,不参与融合分析,只报可靠性(见 `results/REPORT.md` 第 6 节)。
百度和搜狗的后端在采集中途出现过"重置失效"和"桥接断开",靠重启容器后续采补齐;原始数据只保留成功的记录,同一输入有成功和失败记录时取成功的。

每层的 N 和结果见 `results/tier_F.md`、`tier_C.md`、`tier_W.md`;组合和路数的影响见 `results/subset_study_C.md`、`subset_study_W.md`;叙述见 `results/REPORT.md`。
层与层之间的样本是嵌套的,可以直接比较。

## 6. 指标

| 指标 | 定义 |
| --- | --- |
| top1 | 首选是整句答案(文字相同且消耗全部字母) |
| top5 | 首页(前 5 项)里有整句答案 |
| top15 | 融合保留的 3 页(15 项)里有整句答案 |
| 首选字错误率 | 首选覆盖全部字母时,首选与答案的编辑距离除以答案字数;只覆盖一部分字母的另报"部分覆盖率" |
| 首字正确 | 首选的第一个字等于答案的第一个字 |
| 上限 | 任一单引擎的首选是答案(只看各路首选时,融合最多能到这里;更高只可能来自深页) |

整句匹配是严格口径:同音异形的合理候选("在/再")也算错。它偏低估所有方案的绝对值,但对照公平。

## 7. 统计

- 每个输入一个 0/1 结果,所有比较都是**成对**的。
- 差值的 95% 置信区间:成对自助法(10000 次重采样,种子 20261213)。每个输入的差只取 +1、0、−1,所以"重采样 n 个输入再求均值"用三项分布(Multinomial)一次抽出计数,
  与逐下标重采样是同一个自助分布,但快几个数量级(全量 35000 条、上千个子集时,逐下标要几个小时)。换这个写法之后置信区间的边界与旧结果相差不超过 0.1 个百分点,属于抽样噪声。
- 显著性:McNemar 精确检验(双侧),只看"一方对、另一方错"的输入。
- "最强单引擎"在同一份完整样本上按 top1 选(轻微乐观,对融合不利的方向是保守的)。

## 8. 有效性威胁

1. **标准拼音有噪声。** pypinyin 的多音字误读会让所有引擎同时答错,拉低绝对值但不影响成对比较。
2. **整句匹配过严。** 同音候选合理时仍算错;诗词场景尤其低(引擎按现代语言模型排序,古诗句不通顺)。
3. **引擎不独立。** Rime 系(wanxiang、rime-ice、rime-frost)是同一个 librime 加不同方案,它们的票会同向,简单多数投票里相当于多算了几票。
4. **个性化。** 各引擎可能带着用户本机已有的用户词库、云端画像,结果不是"出厂状态";采集本身不选词,不会写入新的学习。
5. **引擎版本和时间。** 商业引擎(搜狗、豆包、QQ、百度)随版本和网络状态变化;采集当时用 `scripts/engine_meta.sh` 记下各引擎容器的镜像标签、镜像 ID、构建时间、启动时间,以及各引擎的软件版本(商业输入法的安装包版本、libime 的 rpm 包、Rime 系的 git 提交和方案指纹、青简词库指纹;见第 9 节第 2b 步)。2026-12-13 这批采集**没有当场记**,只有事后快照,不能当作采集时的版本(见 `results/REPORT.md` 第 7 节)。
6. **语料不等于真实输入。** 分句来自公开文本,不是用户一口气敲的话;对话语料(Belle)是 ChatGPT 对话里的人类一方,偏书面;没有符号、数字、中英混输。
7. **融合结果是"理想融合"。** 这里所有引擎都参与;线上有 150 毫秒限时,慢引擎(万象、搜狗)会被丢,延迟另见 `results/latency.md`。
8. **机器负载。** 采集期间机器上还有别的负载,只影响耗时,不影响候选内容。

## 9. 复现

```bash
# 1. 语料(依赖:huggingface_hub pyarrow pypinyin zhconv numpy;数据集先下载到 ./dl,见 build_corpus.py 顶部)
python scripts/build_corpus.py --cache ./dl --out corpus/corpus.jsonl

# 2. 采集(产品仓库 Pinshuo-org/pinshuo;在没人使用输入法时跑,会占着单实例后端)
cargo build --release -p pinshuo-gateway --example pinyin_eval
pinyin_eval collect --corpus corpus/corpus.jsonl --out raw/fast.jsonl --backends libime,qingjian,rime-ice,rime-frost,doubao
pinyin_eval collect --corpus corpus/corpus.jsonl --out raw/mid.jsonl  --backends sogou,qqpinyin --limit 7000
pinyin_eval collect --corpus corpus/corpus.jsonl --out raw/slow.jsonl --backends wanxiang --limit 2100

# 2b. 采集开始前和结束后各记一次引擎元数据(镜像 ID 前后不一致说明采集中途换过镜像,结果要分开看)
scripts/engine_meta.sh data/engine_meta_<日期>_start.json <产品仓库> <适配仓库>
scripts/engine_meta.sh data/engine_meta_<日期>_end.json   <产品仓库> <适配仓库>
# `pinyin_eval collect` 本身也会在开始前读各后端自己报告的输入法软件版本(能力声明的 `software.pinshuo.dev/*`),
# 追加写进 `<--out 文件>.software.jsonl`(每次采集每个引擎一行,后端没报告的字段是 null)。
# 这是后端启动时从安装的程序、包数据库或方案文件里读的值,比事后查的快照更接近采集时的状态;需要后端用带这项功能的镜像(2026-12-13 的采集用的是旧镜像,没有)。

# 3. 简单多数投票融合所有子集,再统计、出表(分层见第 5 节;不需要产品仓库的程序)
python scripts/gen_subsets.py doubao,rime-frost,rime-ice,qingjian,libime > subsets.txt
python scripts/fuse_vote.py --corpus corpus/corpus.jsonl --raw data/raw_20261213.jsonl.xz --subsets subsets.txt --out fused.json
python scripts/analyze.py --fused fused.json --full x --out results/tier
python scripts/report.py results/tier.json > results/tier.md
# 一键跑三层:scripts/run_tiers.sh corpus/corpus.jsonl data/raw_20261213.jsonl.xz results

# 4. 路数和组合的影响(偶数序号输入上挑子集,奇数序号输入上评):
python scripts/subset_study.py --fused fused.json > results/subset_study.md

# 5. 前三名加权评分(第 1 名 5 分、第 2 名 3 分、第 3 名 2 分;融合仍用简单多数投票,与引擎顺序无关)
python scripts/top3_weighted.py --emit-subsets > subsets_top3.txt      # 10 个单引擎 + F、C、W 三层的全部引擎
python scripts/fuse_vote.py --corpus corpus/corpus.jsonl --raw data/raw_20261213.jsonl.xz --subsets subsets_top3.txt --out fused_top3.json
python scripts/top3_weighted.py --fused fused_top3.json > results/top3_weighted_tables.md
# results/top3_weighted.md = 人工写的结论 + 这份表格(第 1 节起)

# 6. 剔除哪些引擎损失最小、最小的不劣于全集的组合(W 层全部 1023 个子集;--margin 是"不劣于"的容差,事先定好)
python scripts/gen_subsets.py doubao,wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,xunfei,qqpinyin,baidu > subsets_W.txt
python scripts/fuse_vote.py --corpus corpus/corpus.jsonl --raw data/raw_20261213.jsonl.xz --subsets subsets_W.txt --out fused_W.json   # 约 1.5 分钟,输出约 320 MB
python scripts/minimal_subset.py --fused fused_W.json --margin 0.5 > results/minimal_subset_W.md
python scripts/minimal_subset.py --fused fused_W.json --pool doubao,rime-frost,rime-ice,qingjian,libime > results/minimal_subset_W_fast.md   # 只在快引擎里挑
python scripts/minimal_subset.py --fused fused_W.json --metric2 w532 > results/minimal_subset_W_w532.md   # 第二指标换成 Top 3 加权(站点报告的主指标)
# results/minimal_subset.md = 人工写的结论 + 这三份表格

# 7. 把成本算进去(延迟预算分层、效果—成本曲线、成本的帕累托前沿;单键耗时取自 data/engine_cost_*.json)
python scripts/cost_subset.py --fused fused_W.json --cost data/engine_cost_20261214.json > results/cost_subset_W.md
python scripts/cost_subset.py --fused fused_W.json --cost data/engine_cost_20261214.json --metric2 w532 > results/cost_subset_W_w532.md   # 第二指标取 Top 3 加权
# results/cost_subset.md = 人工写的结论 + 这两份表格
```

采集可以中断,重跑同一条命令即可续上。换融合算法时只重跑第 3 步及之后(原始回答不变)。

## 10. 落盘的数据:不只是首选

为了以后分析别的问题(第二、三候选的质量、常见错因、候选多样性等),采集和融合两步都保留了首选之外的候选。

**原始回答 `raw/*.jsonl`(每个引擎每个输入一行)**

| 字段 | 含义 |
| --- | --- |
| `e`、`id` | 引擎名、语料条目 id |
| `ok`、`err` | 是否成功;失败时的原因 |
| `preedit`、`page_size` | 引擎显示的拼音串、每页候选数 |
| `texts[]` | 该引擎给出的前 30 个候选(按引擎自己的顺序),首页就是前 5 个 |
| `consumed[]` | 与 `texts` 对应的消耗字母数(只有部分引擎提供,没有时按整句处理) |
| `ms` | 打完这个输入花的毫秒数 |

**软件版本 `raw/*.jsonl.software.jsonl`(每次采集每个引擎一行)**

| 字段 | 含义 |
| --- | --- |
| `recorded_unix`、`engine`、`engine_id` | 记录时刻(Unix 秒)、采集用的后端名、后端自己报的引擎标识 |
| `engine_version` | 适配程序自己的版本(crate 版本),不是输入法的版本 |
| `software_version` | 输入法软件的版本;后端没报告是 null |
| `software_data_version` | 输入法所用数据(Rime 方案、词库)的版本;没有是 null |
| `software_source` | 版本是怎么取得的(`pe-version-info:…`、`dpkg:…`、`librime-api,schema-yaml`、`rpm-at-image-build`、`build-ref,file-stamp`),用来判断可信度 |
| `error` | 连不上或读声明失败时的原因(此时没有上面几项) |

各引擎实际能给出的候选数不同:libime、qingjian、rime-frost、rime-ice、doubao、wanxiang 平均约 27~29 个;搜狗、QQ、讯飞的桥接只暴露首页 5 个;百度 9 个。分析第 2、3 候选时以首页 5 个为准,各引擎都有。

融合结果是派生的,不落盘:换算法或要看融合后的前三项时,用 `scripts/fuse_vote.py` 从原始回答现算(需要导出融合后的候选时在脚本里加,目前只输出名次、字错率和首字)。
