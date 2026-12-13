#!/usr/bin/env bash
# 记录各引擎容器的镜像、构建时间、启动时间和输入法软件版本,写成 JSON,和原始回答放在一起。
#
# 用法(在采集之前或采集刚结束时运行,不要事后补):
#   engine_meta.sh <输出文件> [产品仓库目录] [适配仓库目录]
#   例:engine_meta.sh data/engine_meta_20261213.json ~/repos/pinshuo ~/repos/pinshuo-ime-adapters
#
# 为什么要在采集当时记:镜像常被重建(同一个标签 `:local` 换了内容),事后查到的镜像 ID 不一定是回答问题的那一个。
# 输入法软件版本从 Wine 前缀里的主程序版本资源、讯飞容器里的 deb 包取(细节见 engine_meta.py 顶部)。
# 本脚本只读:不改容器,不启动输入法;容器不存在的引擎记 `container_found: false`。
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${1:?用法: engine_meta.sh <输出文件> [产品仓库目录] [适配仓库目录]}
mkdir -p "$(dirname "$OUT")"
exec "${PYTHON:-python3}" -I "$HERE/engine_meta.py" "$OUT" "${2:-}" "${3:-}"
