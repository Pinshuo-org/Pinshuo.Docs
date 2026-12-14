#!/usr/bin/env bash
# 把采集到的原始回答按分层融合、统计、出表。
#
# 用法:
#   run_tiers.sh <语料> <原始回答(.jsonl 或 .jsonl.xz)> <输出目录> [N_F N_C N_W]
#
# 层(都是交错语料的前缀,见 README 第 5 节):
#   F  doubao、rime-frost、rime-ice、qingjian、libime        前 N_F 条
#   C  F + sogou、xunfei、qqpinyin、baidu                    前 N_C 条
#   W  C + wanxiang                                          前 N_W 条
# 微信输入法(wetype)在持续输入下会丢字母、桥接崩溃,不参与主分析,另报可靠性(见 reliability.py)。
# 每层枚举参与引擎的所有子集(2^k − 1 个),用简单多数投票融合(scripts/fuse_vote.py),引擎顺序不影响结果。
set -euo pipefail
CORPUS=$1 RAW=$2 OUT=$3
NF=${4:-35000} NC=${5:-35000} NW=${6:-35000}
HERE=$(cd "$(dirname "$0")" && pwd)
PY=${PYTHON:-python3}
mkdir -p "$OUT"

tier() {
  local name=$1 engines=$2 limit=$3
  echo "== 层 $name:$engines,前 $limit 条"
  "$PY" "$HERE/gen_subsets.py" "$engines" > "$OUT/subsets_$name.txt"
  "$PY" "$HERE/fuse_vote.py" --corpus "$CORPUS" --raw "$RAW" --subsets "$OUT/subsets_$name.txt" \
      --out "$OUT/fused_$name.json" --limit "$limit"
  "$PY" "$HERE/analyze.py" --fused "$OUT/fused_$name.json" --full x --out "$OUT/tier_$name"
  "$PY" "$HERE/report.py" "$OUT/tier_$name.json" --tier "层 $name" > "$OUT/tier_$name.md"
  "$PY" "$HERE/subset_study.py" --fused "$OUT/fused_$name.json" > "$OUT/subset_study_$name.md"
  rm -f "$OUT/fused_$name.json"      # 中间文件大,可以由原始回答重新生成
}

F=doubao,rime-frost,rime-ice,qingjian,libime
C=$F,sogou,xunfei,qqpinyin,baidu
tier F "$F" "$NF"
tier C "$C" "$NC"
tier W "$C,wanxiang" "$NW"
