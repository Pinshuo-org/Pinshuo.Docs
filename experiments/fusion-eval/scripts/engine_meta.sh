#!/usr/bin/env bash
# 记录各引擎容器的镜像、构建时间、启动时间,写成 JSON,和原始回答放在一起。
#
# 用法(在采集之前或采集刚结束时运行,不要事后补):
#   engine_meta.sh <输出文件> [产品仓库目录] [适配仓库目录]
#   例:engine_meta.sh data/engine_meta_20261213.json ~/repos/pinshuo ~/repos/pinshuo-ime-adapters
#
# 为什么要在采集当时记:镜像常被重建(同一个标签 `:local` 换了内容),事后查到的镜像 ID 不一定是回答问题的那一个。
# 本脚本只读 podman 的状态,不改容器;容器不存在的引擎记 `container_found: false`。
set -euo pipefail
OUT=${1:?用法: engine_meta.sh <输出文件> [产品仓库目录] [适配仓库目录]}
PRODUCT_REPO=${2:-}
ADAPTER_REPO=${3:-}
PY=${PYTHON:-python3}

# 引擎名 → 容器名(与 README 第 2 节的引擎顺序一致;xunfei 的拼音和语音在同一个容器里)
MAP='doubao=pinshuo-doubao wanxiang=pinshuo-wanxiang rime-frost=pinshuo-rime-frost rime-ice=pinshuo-rime-ice
qingjian=pinshuo-qingjian libime=pinshuo-libime sogou=pinshuo-sogou xunfei=pinshuo-asr-xunfei
qqpinyin=pinshuo-qqpinyin baidu=pinshuo-baidu wetype=pinshuo-wetype'

mkdir -p "$(dirname "$OUT")"
ENGINE_MAP="$MAP" PRODUCT_REPO="$PRODUCT_REPO" ADAPTER_REPO="$ADAPTER_REPO" "$PY" -I - "$OUT" <<'EOF'
import json, os, subprocess, sys, datetime

def run(*cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.stdout.strip() if p.returncode == 0 else None

def git_head(path):
    if not path:
        return None
    sha = run("git", "-C", path, "rev-parse", "HEAD")
    if not sha:
        return None
    dirty = bool(run("git", "-C", path, "status", "--porcelain"))
    return {"commit": sha, "dirty": dirty}

engines = {}
for pair in os.environ["ENGINE_MAP"].split():
    engine, container = pair.split("=", 1)
    entry = {"container": container, "container_found": False}
    raw = run("podman", "inspect", container)
    if raw:
        c = json.loads(raw)[0]
        entry.update(
            container_found=True,
            image_name=c.get("ImageName"),
            image_id=c.get("Image"),
            container_started=c["State"].get("StartedAt"),
            container_status=c["State"].get("Status"),
        )
        img = run("podman", "image", "inspect", c.get("Image"))
        if img:
            entry["image_created"] = json.loads(img)[0].get("Created")
    engines[engine] = entry

doc = {
    "recorded_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
    "podman_version": run("podman", "--version"),
    "product_repo": git_head(os.environ.get("PRODUCT_REPO")),
    "adapter_repo": git_head(os.environ.get("ADAPTER_REPO")),
    "engines": engines,
}
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(doc, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("已写入", sys.argv[1], "(%d 个引擎,%d 个找到容器)" % (len(engines), sum(e["container_found"] for e in engines.values())))
EOF
