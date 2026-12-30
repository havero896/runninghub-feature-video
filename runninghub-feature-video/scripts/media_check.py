#!/usr/bin/env python3
"""只读验片。退出码 0 完成，1 比对发生变化，2 读取或解码失败，3 无法确认比对。"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from fractions import Fraction
from pathlib import Path


def run(tool, args, stage):
    if not shutil.which(tool):
        raise ValueError(f"找不到 {tool}，请将它加入 PATH")
    cmd = [tool, "-v", "error", "-protocol_whitelist", "file,pipe"] + args
    p = subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                       stderr=subprocess.PIPE)
    if p.returncode or p.stderr.strip():
        raise ValueError(f"{stage}失败，请核对文件完整性、访问权限和本机编解码支持")
    return p.stdout.decode("utf-8", errors="replace")


def probe(path, fields, extra=()):
    data = run("ffprobe", [*extra, "-show_entries", fields, "-of", "json",
                           "-i", path], "媒体探测")
    return json.loads(data)


def number(value):
    try:
        return Fraction(str(value))
    except (ZeroDivisionError, ValueError):
        return None


def stamp(stream, key):
    ticks = number(stream.get("start_pts" if key == "start_time" else "duration_ts"))
    base = number(stream.get("time_base"))
    if ticks is not None and base:
        return ticks * base
    return number(stream.get(key))


def seconds(value):
    return "未知" if value is None else f"{float(value):.6f} 秒"


def delta(a, b):
    return "未知" if a is None or b is None else f"{float(a-b)*1000:+.3f} ms"


def inspect(filename, role, decode):
    file = Path(filename).expanduser()
    if not file.is_file():
        raise ValueError(f"{role}文件不存在，或不是本地普通文件")
    path = str(file.resolve())
    fields = ("stream=index,codec_type,codec_name,width,height,avg_frame_rate,"
              "time_base,start_pts,start_time,duration_ts,duration,nb_frames,"
              "channels,sample_rate,extradata_hash,sample_aspect_ratio"
              ":stream_disposition=attached_pic:stream_side_data=rotation")
    streams = probe(path, fields, ["-show_data_hash", "sha256"]).get("streams", [])
    videos = [s for s in streams if s.get("codec_type") == "video"
              and not s.get("disposition", {}).get("attached_pic")]
    tracks = [s for s in streams if s.get("codec_type") == "audio"]
    if not videos:
        raise ValueError(f"{role}没有可用视频轨")
    v = videos[0]
    selected = str(v["index"])
    rate = number(v.get("avg_frame_rate"))
    fps = f"{float(rate):.5f}".rstrip("0").rstrip(".") if rate and rate > 0 else "未知"
    frames = v.get("nb_frames")
    source = "标记"
    if not frames or frames == "N/A":
        count = probe(path, "stream=nb_read_frames",
                      ["-select_streams", selected, "-count_frames"])
        frames = count["streams"][0].get("nb_read_frames", "未知")
        source = "读帧"
    dur, start = stamp(v, "duration"), stamp(v, "start_time")
    rotation = next((s["rotation"] for s in v.get("side_data_list", [])
                     if "rotation" in s), 0)
    print(f"{role} · 首条非封面视频轨（共 {len(videos)} 条）"
          f" {v.get('width', '?')}×{v.get('height', '?')}，旋转 {rotation}°，"
          f"平均 {fps} fps，{frames} 帧（{source}），时长 {seconds(dur)}，起点 {seconds(start)}")
    if not tracks:
        print("  无音轨，音画时差不适用")
    for i, a in enumerate(tracks, 1):
        length = stamp(a, "duration")
        print(f"  音轨 {i} · {a.get('codec_name', '未知')}，{a.get('channels', '未知')} 声道，"
              f"{a.get('sample_rate', '未知')} Hz，时长 {seconds(length)}，"
              f"时长差（音减画）{delta(length, dur)}，起点差 {delta(stamp(a, 'start_time'), start)}")
    if decode:
        run("ffmpeg", ["-nostdin", "-xerror", "-err_detect", "explode", "-i", path,
                       "-map", "0:" + selected, "-map", "0:a?", "-f", "null", "-"], "完整解码")
        print("  完整解码通过（所选视频轨及全部音轨）")
    return path, v, rotation


def signature(item):
    path, v, rotation = item
    selected = str(v["index"])
    digest = run("ffmpeg", ["-nostdin", "-xerror", "-i", path, "-map", "0:" + selected,
                            "-c:v", "copy", "-f", "hash", "-hash", "sha256", "-"],
                 "视频流校验").strip()
    if not digest.startswith("SHA256="):
        raise ValueError("未取得有效的视频流摘要")
    props = tuple(v.get(k) for k in ("codec_name", "width", "height", "sample_aspect_ratio",
                                    "extradata_hash")) + (rotation,)
    base = number(v.get("time_base"))
    packets = probe(path, "packet=pts,dts,duration", ["-select_streams", selected]).get("packets", [])
    if not packets:
        raise ValueError("未取得视频包")
    # 按秒归一化，避免仅因封装时间基单位变化而报错。
    timeline = hashlib.sha256()
    missing = False
    for pkt in packets:
        for name in ("pts", "dts", "duration"):
            n = number(pkt.get(name))
            if n is None or not base or (name == "duration" and n <= 0):
                missing = True
                continue
            timeline.update(f"{n*base}|".encode("ascii"))
    return digest, props, None if missing else timeline.digest()


def compare(new, old):
    a, b = signature(new), signature(old)
    print("仅比较首条非封面视频轨。SHA-256 取自复制出的编码数据，不含音轨、字幕、容器或逐帧像素。")
    print("  当前", a[0])
    print("  旧版", b[0])
    print("  编码数据", "一致" if a[0] == b[0] else "不同（重新编码也会改变摘要）")
    print("  编码参数、画幅与旋转", "一致" if a[1] == b[1] else "不同")
    ends = [(stamp(new[1], k), stamp(old[1], k)) for k in ("start_time", "duration")]
    changed = any(i != j for i, j in ends if i is not None and j is not None)
    uncertain = a[2] is None or b[2] is None or any(None in pair for pair in ends)
    if a[2] is not None and b[2] is not None:
        changed |= a[2] != b[2]
    status = "有变化" if changed else "未知（时间信息不足）" if uncertain else "一致"
    print("  视频时间轴（起点、时长、逐包 PTS/DTS 与包时长）", status)
    if a[:2] != b[:2] or changed:
        return 1
    return 3 if uncertain else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", help="当前视频")
    parser.add_argument("--compare-video", metavar="旧版", help="核对仅改音频时的视频流与时间轴")
    parser.add_argument("--decode", action="store_true", help="完整解码每个文件的首条视频轨与全部音轨")
    args = parser.parse_args()
    try:
        current = inspect(args.video, "当前", args.decode)
        if args.compare_video:
            return compare(current, inspect(args.compare_video, "旧版", args.decode))
        return 0
    except (ValueError, OSError, KeyError, IndexError) as exc:
        print("验片失败，" + (str(exc) if type(exc) is ValueError else "无法读取文件或解析媒体信息"),
              file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
