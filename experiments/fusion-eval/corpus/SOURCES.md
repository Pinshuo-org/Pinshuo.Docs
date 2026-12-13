# 语料来源与许可证

`corpus.jsonl` 里每条是一个**短分句或词**(5 到 20 字的分句,词语和专名 2 到 4 字),不含整篇文章。
抽样脚本和种子见 `../scripts/build_corpus.py`。这些片段仅用于评测输入法的候选排序。

| 场景 | 数据集(Hugging Face 名称或项目名) | 版本 | 许可证 |
| --- | --- | --- | --- |
| chat | BelleGroup/multiturn_chat_0.8M | 提交 `dc32eb89` | GPL-3.0 |
| news | seamew/THUCNewsText(清华 THUCNews 的文本) | 提交 `dfd0f813` | 数据集卡片未写明;THUCNews 的原发布方声明仅限非商业研究 |
| wiki | wikimedia/wikipedia,配置 20231101.zh,第 0 分片 | 提交 `b04c8d1c` | CC-BY-SA 3.0 与 GFDL |
| poetry | chinese-poetry 项目的全唐诗、宋诗 | 主干分支(2026-12-13 取) | 原文为公有领域;项目本身 MIT |
| qa | wangrui6/Zhihu-KOL,第 0 分片 | 提交 `f66a447c` | 数据集卡片未写明;内容来自知乎用户回答 |
| word、name | jieba 词典(`dict.txt`) | 主干分支(2026-12-13 取) | MIT |

使用说明:

- 来源许可证不尽相同,本目录只保存评测所需的**短片段**及其拼音,不是对这些数据集的再分发或镜像;
  需要完整数据请从原始来源取。
- 维基百科片段按 CC-BY-SA 3.0 署名要求:出处是 wikimedia/wikipedia 的中文版;片段本身不单独标注条目。
- 对话和问答的片段可能带有个人表述,抽样后没有做人工审核;如果发现不合适的内容,从语料里删掉那一行并重跑受影响的分层即可(行的 id 是稳定的)。
- 商业输入法引擎对这些片段的回答保存在 `../data/` 里,仅作评测记录。
