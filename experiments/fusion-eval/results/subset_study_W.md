引擎 10 个:`doubao,wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,xunfei,qqpinyin,baidu`;完整样本 35000 条。

**一、按路数汇总(全部完整样本;一层里所有 k 路子集)**

| 路数 k | 子集数 | top1 平均 | top1 最低 | top1 最高 | top5 平均 |
| --- | --- | --- | --- | --- | --- |
| 1 | 10 | 46.2% | 35.7% | 54.1% | 50.6% |
| 2 | 45 | 46.3% | 35.8% | 54.2% | 59.0% |
| 3 | 120 | 49.6% | 42.2% | 56.1% | 62.6% |
| 4 | 210 | 51.1% | 45.1% | 56.4% | 64.9% |
| 5 | 252 | 52.0% | 46.9% | 56.0% | 66.7% |
| 6 | 210 | 52.5% | 48.2% | 55.7% | 67.9% |
| 7 | 120 | 52.8% | 49.6% | 55.1% | 68.7% |
| 8 | 45 | 53.1% | 50.9% | 54.7% | 69.2% |
| 9 | 10 | 53.3% | 52.1% | 54.1% | 69.7% |
| 10 | 1 | 53.5% | 53.5% | 53.5% | 70.0% |

**二、留出验证**:在偶数序号输入(17500 条)上挑,在奇数序号输入(17500 条)上评。最强单引擎(偶数集挑出):`wanxiang`,留出集 top1 53.8%、top5 57.9%。

| k | 偶数集挑出的子集 | 留出 top1 | 留出 top5 | top1 − 最强单引擎(百分点) | 95% CI | p | top5 − 最强单引擎 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | `wanxiang,qqpinyin` | 53.8% | 66.5% | -0.0 | [-0.5, +0.4] | 0.98 | +8.7 |
| 3 | `wanxiang,libime,qqpinyin` | 55.8% | 68.7% | +2.0 | [+1.6, +2.5] | 2.7e-18 | +10.9 |
| 4 | `wanxiang,rime-frost,libime,qqpinyin` | 56.1% | 70.1% | +2.3 | [+1.8, +2.8] | 4.9e-21 | +12.3 |
| 5 | `wanxiang,rime-frost,rime-ice,libime,qqpinyin` | 55.7% | 70.5% | +1.9 | [+1.4, +2.4] | 1.3e-14 | +12.6 |
| 6 | `wanxiang,rime-frost,rime-ice,libime,qqpinyin,baidu` | 55.4% | 70.7% | +1.6 | [+1.1, +2.1] | 1.7e-10 | +12.8 |
| 7 | `wanxiang,rime-frost,rime-ice,qingjian,libime,qqpinyin,baidu` | 54.9% | 70.6% | +1.1 | [+0.6, +1.6] | 2.4e-05 | +12.7 |
| 8 | `wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,qqpinyin,baidu` | 54.4% | 70.5% | +0.6 | [+0.1, +1.1] | 0.032 | +12.7 |
| 9 | `wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,xunfei,qqpinyin,baidu` | 53.9% | 70.0% | +0.1 | [-0.4, +0.6] | 0.81 | +12.2 |
| 10 | `doubao,wanxiang,rime-frost,rime-ice,qingjian,libime,sogou,xunfei,qqpinyin,baidu` | 53.2% | 69.8% | -0.6 | [-1.1, -0.1] | 0.023 | +12.0 |
