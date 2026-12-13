#!/usr/bin/env python3
"""记录各引擎的容器状态和输入法软件版本,写成 JSON(由 engine_meta.sh 调用)。

两类信息:
1. 容器:镜像标签、镜像 ID、镜像构建时间、容器启动时间(`podman inspect`)。
2. 软件版本(`software` 字段):输入法本身的版本,来源写在 `source` 里。
   - Windows 版(搜狗、百度、QQ 拼音、豆包、微信输入法):读宿主机上挂进容器的 Wine 前缀里主程序的版本资源(PE 的 VS_VERSION_INFO),
     只读文件,不进容器、不启动程序;前缀目录从容器的挂载(目标 `/var/lib/pinshuo/prefix`)取。
   - 讯飞:容器里的 deb 包 `com.iflytek.iflyime`(`dpkg-query`)。
   - libime、万象、rime-frost、rime-ice:镜像里的 rpm 包版本(把镜像的 rpm 库拷到临时目录,用宿主机的 `rpm --dbpath` 查,
     不进容器——这些镜像没有 shell)。
   - Rime 系(rime-ice、rime-frost、万象):挂载的方案目录(目标 `/var/lib/pinshuo/wanxiang`)里的 git 提交(有 `.git` 时)、
     方案和词库的版本号、`installation.yaml` 里的 librime 版本、方案和词库文件的内容指纹,以及用户词库(`*.userdb`)的大小和修改时间。
   - 青简:挂载的词库 `/data/dict.qj` 的内容指纹和大小;源码里固定的 `QINGJIAN_REF`(需要给出产品仓库目录)。
   内容指纹是"文件名+文件内容 SHA-256"再整体取 SHA-256,不含 `*.userdb`、`build/`,以及 librime 每次启动都重写的 `user.yaml`、`installation.yaml`。

用法:engine_meta.py <输出文件> [产品仓库目录] [适配仓库目录]
"""
import datetime
import glob
import hashlib
import json
import os
import re
import struct
import subprocess
import sys
import tempfile


def pe_version(path):
    """读 Windows 程序的版本资源。返回 {FileVersion, ProductVersion, ProductName, CompanyName, FixedFileVersion};读不到返回 None。"""
    d = open(path, "rb").read()
    if d[:2] != b"MZ":
        return None
    pe = struct.unpack_from("<I", d, 0x3C)[0]
    if d[pe:pe+4] != b"PE\0\0":
        return None
    nsec, = struct.unpack_from("<H", d, pe + 6)
    optsz, = struct.unpack_from("<H", d, pe + 20)
    opt = pe + 24
    magic, = struct.unpack_from("<H", d, opt)
    dd = opt + (96 if magic == 0x10B else 112)
    rva, size = struct.unpack_from("<II", d, dd + 2 * 8)
    if not rva:
        return None
    secs = []
    s = opt + optsz
    for i in range(nsec):
        vs, va, rs, ro = struct.unpack_from("<IIII", d, s + i * 40 + 8)
        secs.append((va, max(vs, rs), ro))
    def off(r):
        for va, sz, ro in secs:
            if va <= r < va + sz:
                return ro + r - va
        return None
    base = off(rva)
    if base is None:
        return None
    def entries(o):
        n = struct.unpack_from("<H", d, o + 12)[0] + struct.unpack_from("<H", d, o + 14)[0]
        for i in range(n):
            name, ptr = struct.unpack_from("<II", d, o + 16 + i * 8)
            yield name, ptr
    # 第一层:类型 16(RT_VERSION);第二层:名称;第三层:语言
    node = None
    for name, ptr in entries(base):
        if name == 16 and ptr & 0x80000000:
            node = base + (ptr & 0x7FFFFFFF)
    if node is None:
        return None
    for _, ptr in entries(node):
        if not ptr & 0x80000000:
            continue
        for _, p2 in entries(base + (ptr & 0x7FFFFFFF)):
            if p2 & 0x80000000:
                continue
            drva, dsize = struct.unpack_from("<II", d, base + p2)
            o = off(drva)
            if o is None:
                continue
            blob = d[o:o + dsize]
            text = blob.decode("utf-16le", "ignore")
            out = {}
            for k in ("FileVersion", "ProductVersion", "ProductName", "CompanyName"):
                m = re.search(k + r"\x00+([^\x00]+)", text)
                if m:
                    out[k] = m.group(1).strip()
            i = blob.find(struct.pack("<I", 0xFEEF04BD))
            if i >= 0:
                ms, ls = struct.unpack_from("<II", blob, i + 8)
                out["FixedFileVersion"] = "%d.%d.%d.%d" % (ms >> 16, ms & 0xFFFF, ls >> 16, ls & 0xFFFF)
            return out or None
    return None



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


# 引擎名 → 容器名(与 README 第 2 节的引擎顺序一致;xunfei 的拼音和语音在同一个容器里)
ENGINES = {
    "doubao": "pinshuo-doubao",
    "wanxiang": "pinshuo-wanxiang",
    "rime-frost": "pinshuo-rime-frost",
    "rime-ice": "pinshuo-rime-ice",
    "qingjian": "pinshuo-qingjian",
    "libime": "pinshuo-libime",
    "sogou": "pinshuo-sogou",
    "xunfei": "pinshuo-asr-xunfei",
    "qqpinyin": "pinshuo-qqpinyin",
    "baidu": "pinshuo-baidu",
    "wetype": "pinshuo-wetype",
}

# Windows 版:前缀里的文件(按顺序试,取第一个读得到 ProductVersion 的)和安装目录(目录名里带版本号,作交叉核对)。
# 注意:这些路径跟着输入法的版本走,升级后要核对(百度、QQ 的路径里就有版本号,所以用通配)。
WINDOWS = {
    "sogou": {
        "files": ["drive_c/Program Files (x86)/SogouInput/SogouExe/SogouExe.exe"],
        "dirs": ["drive_c/Program Files (x86)/SogouInput/[0-9]*"],
    },
    "baidu": {
        "files": ["drive_c/Program Files (x86)/Baidu/BaiduPinyin/*/imeutil.exe"],
        "dirs": ["drive_c/Program Files (x86)/Baidu/BaiduPinyin/[0-9]*"],
    },
    "qqpinyin": {
        "files": ["drive_c/Program Files (x86)/Tencent/QQPinyin/*/QQPYBroker.exe"],
        "dirs": ["drive_c/Program Files (x86)/Tencent/QQPinyin/[0-9]*"],
    },
    "doubao": {
        # 主程序 ImeService.exe 没有版本资源;卸载程序的产品版本是安装包版本(FileVersion 是安装器自己的版本,不用)。
        "files": ["drive_c/Doubao/unins000.exe"],
        "dirs": ["drive_c/Doubao/versions/*"],
    },
    "wetype": {
        "files": ["drive_c/Program Files/Tencent/WeType/*/wetype_service.exe"],
        "dirs": ["drive_c/Program Files/Tencent/WeType/[0-9]*"],
    },
}


def prefix_dir(container_json):
    for m in container_json.get("Mounts", []):
        if m.get("Destination") == "/var/lib/pinshuo/prefix":
            return m.get("Source")
    return None


def windows_software(engine, container_json):
    spec = WINDOWS[engine]
    prefix = prefix_dir(container_json)
    if not prefix or not os.path.isdir(prefix):
        return {"error": "找不到容器挂载的 Wine 前缀目录"}
    for pattern in spec["files"]:
        for path in sorted(glob.glob(os.path.join(prefix, pattern))):
            try:
                info = pe_version(path)
            except (OSError, struct.error):
                info = None
            if info and info.get("ProductVersion"):
                return {
                    "product": info.get("ProductName"),
                    "version": info["ProductVersion"],
                    "file_version": info.get("FileVersion"),
                    "company": info.get("CompanyName"),
                    "source": "pe-version-resource:" + os.path.relpath(path, prefix),
                    "install_dir_versions": sorted(
                        os.path.basename(p)
                        for pat in spec["dirs"]
                        for p in glob.glob(os.path.join(prefix, pat))
                    ),
                }
    return {"error": "前缀里没有读到版本资源", "prefix": tilde(prefix)}


def tilde(path):
    """路径里的家目录换成 ~,快照会提交到公开仓库,不带本机用户名。"""
    home = os.path.expanduser("~")
    return "~" + path[len(home):] if path.startswith(home + os.sep) else path


def iso_utc(ts):
    return datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).isoformat(timespec="seconds")


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def tree_fingerprint(root, patterns):
    """文件名加内容的整体指纹。patterns 是相对 root 的通配(目录会递归);不含 *.userdb 和 build/。"""
    files = set()
    skip = {"user.yaml", "installation.yaml"}  # librime 每次启动都会重写,不算方案内容
    for pat in patterns:
        for p in glob.glob(os.path.join(root, pat)):
            if os.path.isdir(p):
                for dp, dns, fns in os.walk(p):
                    dns[:] = [d for d in dns if d != "build" and not d.endswith(".userdb")]
                    files.update(os.path.join(dp, fn) for fn in fns)
            elif os.path.isfile(p):
                files.add(p)
    files = {p for p in files if os.path.basename(p) not in skip}
    h = hashlib.sha256()
    for p in sorted(files):
        h.update(os.path.relpath(p, root).encode() + b"\0" + sha256_file(p).encode() + b"\n")
    latest = max((os.stat(p).st_mtime for p in files), default=0)
    return {
        "sha256": h.hexdigest(),
        "files": len(files),
        "latest_mtime": iso_utc(latest) if latest else None,
    }


def container_rpms(container, names):
    """查镜像里的 rpm 包版本:把容器的 rpm 库拷出来,用宿主机的 rpm 查(镜像里没有 shell)。"""
    if not run("rpm", "--version"):
        return {"error": "宿主机没有 rpm 命令"}
    with tempfile.TemporaryDirectory() as tmp:
        dst = os.path.join(tmp, "rpm")
        ok = None
        for src in ("/usr/lib/sysimage/rpm", "/var/lib/rpm"):
            if run("podman", "cp", "%s:%s" % (container, src), dst) is not None:
                ok = src
                break
        if not ok:
            return {"error": "容器里找不到 rpm 库"}
        out = {}
        for n in names:
            v = run("rpm", "--dbpath", dst, "-q", "--qf", "%{VERSION}-%{RELEASE}.%{ARCH}", n)
            if v:
                out[n] = v
        return out or {"error": "rpm 库里没有 " + ",".join(names)}


def yaml_version(path, indented):
    """方案文件的 `schema:` 下的 version(缩进),或词库文件头的 version(不缩进)。读不到返回 None。"""
    try:
        text = open(path, encoding="utf-8", errors="ignore").read(20000)
    except OSError:
        return None
    pat = r"^\s+version:\s*['\"]?([^'\"\n#]+?)['\"]?\s*(?:#.*)?$" if indented else r"^version:\s*['\"]?([^'\"\n#]+?)['\"]?\s*(?:#.*)?$"
    m = re.search(pat, text, re.M)
    return m.group(1).strip() if m else None


def userdb_info(root):
    out = {}
    for d in sorted(glob.glob(os.path.join(root, "*.userdb"))):
        size, latest = 0, 0.0
        for dp, _, fns in os.walk(d):
            for fn in fns:
                st = os.stat(os.path.join(dp, fn))
                size += st.st_size
                latest = max(latest, st.st_mtime)
        out[os.path.basename(d)] = {
            "bytes": size,
            "modified": datetime.datetime.fromtimestamp(latest, datetime.timezone.utc).isoformat(timespec="seconds") if latest else None,
        }
    return out


# Rime 系:引擎 → (方案文件,词库文件, 容器里用的 librime 包)
RIME = {
    "rime-ice": ("rime_ice.schema.yaml", "rime_ice.dict.yaml"),
    "rime-frost": ("rime_frost.schema.yaml", "rime_frost.dict.yaml"),
    "wanxiang": ("wanxiang.schema.yaml", "wanxiang.dict.yaml"),
}
RIME_PKGS = ["librime", "librime-lua", "librime-octagram"]


def mount_source(container_json, dest):
    for m in container_json.get("Mounts", []):
        if m.get("Destination") == dest:
            return m.get("Source")
    return None


def rime_software(engine, container, container_json):
    root = mount_source(container_json, "/var/lib/pinshuo/wanxiang")
    if not root or not os.path.isdir(root):
        return {"error": "找不到容器挂载的方案目录"}
    schema, dictf = RIME[engine]
    out = {
        "product": {"rime-ice": "雾凇拼音", "rime-frost": "白霜拼音", "wanxiang": "万象拼音"}[engine],
        "version": yaml_version(os.path.join(root, schema), True),
        "schema_file": schema,
        "dict_version": yaml_version(os.path.join(root, dictf), False),
        "source": "rime-data-dir:" + tilde(root),
        "librime_packages": container_rpms(container, RIME_PKGS),
        "user_db": userdb_info(root),
    }
    inst = os.path.join(root, "installation.yaml")
    if os.path.isfile(inst):
        m = re.search(r"^rime_version:\s*(\S+)", open(inst, encoding="utf-8").read(), re.M)
        out["installation_rime_version"] = m.group(1) if m else None
    if os.path.exists(os.path.join(root, ".git")):
        sha = run("git", "-C", root, "rev-parse", "HEAD")
        out["git"] = {
            "commit": sha,
            "commit_date": run("git", "-C", root, "log", "-1", "--format=%cI"),
            "dirty": bool(run("git", "-C", root, "status", "--porcelain", "--", ":!*.userdb", ":!build")),
        }
        # HEAD 最近一次移动(克隆、拉取、切换)的时间:早于采集时间,说明采集时用的就是这一版。
        moved = run("git", "-C", root, "log", "-g", "-1", "--format=%gd|%gs", "--date=iso")
        if moved and "|" in moved:
            when, why = moved.split("|", 1)
            out["git"]["head_last_moved"] = when[when.find("{") + 1:when.rfind("}")]
            out["git"]["head_last_moved_by"] = why
    out["content_fingerprint"] = tree_fingerprint(
        root, ["*.yaml", "*.txt", "cn_dicts", "cn_dicts_*", "dicts", "en_dicts", "lua", "opencc", "others"]
    )
    return out


def libime_software(container):
    pk = container_rpms(container, ["libime", "libime-data"])
    if "error" in pk:
        return pk
    return {
        "product": "libime(fcitx5 拼音库)与系统拼音词库",
        "version": pk.get("libime"),
        "packages": pk,
        "source": "rpm:" + container,
    }


def qingjian_software(container_json, product_repo):
    dict_path = mount_source(container_json, "/data")
    out = {"product": "青简", "source": "dict-file:/data/dict.qj"}
    f = os.path.join(dict_path, "dict.qj") if dict_path else None
    if f and os.path.isfile(f):
        out["dict"] = {"sha256": sha256_file(f), "bytes": os.path.getsize(f), "mtime": iso_utc(os.stat(f).st_mtime)}
        out["version"] = "词库 sha256:" + out["dict"]["sha256"][:12]
    else:
        out["error"] = "找不到挂载的词库 dict.qj"
    if product_repo:
        ref = os.path.join(product_repo, "backends", "qingjian", "QINGJIAN_REF")
        if os.path.isfile(ref):
            out["source_ref"] = open(ref).read().strip()
            out["source_ref_note"] = "产品仓库当前工作区里固定的青简源码提交,不一定等于镜像构建时用的"
    return out


def xunfei_software(container):
    out = run("podman", "exec", container, "dpkg-query", "-W", "-f=${Version}", "com.iflytek.iflyime")
    if not out:
        return {"error": "容器里没有 com.iflytek.iflyime 包"}
    return {"product": "讯飞输入法(Linux)", "version": out, "source": "dpkg:com.iflytek.iflyime"}


def main(out_path, product_repo, adapter_repo):
    engines = {}
    for engine, container in ENGINES.items():
        entry = {"container": container, "container_found": False, "software": None}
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
            if engine in WINDOWS:
                entry["software"] = windows_software(engine, c)
            elif engine == "xunfei":
                entry["software"] = xunfei_software(container)
            elif engine in RIME:
                entry["software"] = rime_software(engine, container, c)
            elif engine == "libime":
                entry["software"] = libime_software(container)
            elif engine == "qingjian":
                entry["software"] = qingjian_software(c, product_repo)
        engines[engine] = entry

    doc = {
        "recorded_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "podman_version": run("podman", "--version"),
        "product_repo": git_head(product_repo),
        "adapter_repo": git_head(adapter_repo),
        "engines": engines,
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)
        f.write("\n")
    found = sum(e["container_found"] for e in engines.values())
    versions = sum(1 for e in engines.values() if e["software"] and e["software"].get("version"))
    print("已写入 %s(%d 个引擎,%d 个找到容器,%d 个读到软件版本)" % (out_path, len(engines), found, versions))
    for name, e in engines.items():
        s = e["software"]
        if s and not s.get("version"):
            print("  没读到版本:%s(%s)" % (name, s.get("error")), file=sys.stderr)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("用法: engine_meta.py <输出文件> [产品仓库目录] [适配仓库目录]")
    a = sys.argv[1:] + [None, None]
    main(a[0], a[1] or None, a[2] or None)
