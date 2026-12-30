#!/usr/bin/env python3
"""Check specific locked text windows and simultaneous UI highlights in a local video."""
import argparse
import json
from fractions import Fraction
from pathlib import Path
import subprocess
import sys

try:
    import numpy as np
except ImportError:
    sys.exit("缺少 NumPy。可按 references/24-motion-check.md 逐帧目检。")


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def integer(x, low, high):
    require(type(x) is int and low <= x <= high, f"需要 {low} 到 {high} 的整数，收到 {x!r}")
    return x


def box(rect, w, h):
    x, y, bw, bh = rect
    integer(x, 0, w - 1)
    integer(y, 0, h - 1)
    integer(bw, 1, w - x)
    integer(bh, 1, h - y)
    return np.s_[y:y + bh, x:x + bw]


def check_names(records):
    names = [r["id"] for r in records]
    require(all(isinstance(n, str) and n.strip() for n in names) and
            len(names) == len(set(names)), "区域 ID 为空或重复")


def align(first, mask):
    """Non-circular correlation, with a preference for zero when peaks tie."""
    h, w = mask.shape
    shape = (2 * h - 1, 2 * w - 1)
    if first is None:
        first = (np.fft.rfft2(mask, s=shape).conj(), int(mask.sum()))
    ref, area = first
    corr = np.fft.irfft2(np.fft.rfft2(mask, s=shape) * ref, s=shape)
    corr = np.rint(corr)
    i, j = np.unravel_index(corr.argmax(), shape)
    similarity = 2.0 * float(corr[i, j]) / (area + int(mask.sum()))
    return first, (int(j if j < w else j - shape[1]), int(i if i < h else i - shape[0])), similarity


def audit(video, plan, offset):
    path = video.resolve(strict=True)
    require(path.is_file(), "需要本地视频文件")
    inp = ["-v", "error", "-protocol_whitelist", "file,pipe", "-i", str(path)]
    probe = json.loads(subprocess.check_output(["ffprobe", *inp, "-select_streams", "V:0",
                         "-show_entries", "stream=index,width,height,avg_frame_rate", "-of", "json"]))
    require(probe["streams"], "找不到视频轨")
    meta = probe["streams"][0]
    w, h = meta["width"], meta["height"]
    require(plan["size"] == [w, h], "检测清单与视频尺寸不符，请按实际画面标区域")
    require(Fraction(meta["avg_frame_rate"]) == Fraction(str(plan["fps"])), "帧率不符，请重新定位帧号")
    holds = plan.get("holds", [])
    focus = plan.get("focus")
    require(holds or focus, "至少给一个静止区间或一组焦点")
    check_names(holds)
    rows, targets, events, issues, samples = [], {}, {}, [], []
    for item in holds:
        lo, hi = item["frames"]
        integer(lo, 0, 10000000)
        integer(hi, lo + 1, 10000000)
        rows.append(dict(id=item["id"], lo=lo, hi=hi, rect=box(item["rect"], w, h),
                         threshold=integer(item["threshold"], 1, 254),
                         dark=item.get("dark", False), ref=None, movement=[], worst=1.0, worstFrame=lo))
        require(type(rows[-1]["dark"]) is bool, "dark 只接受布尔值")
    if focus is not None:
        check_names(focus["targets"])
        color = np.array([integer(v, 0, 255) for v in focus["rgb"]], dtype=np.int16)
        require(color.shape == (3,), "请给出 RGB 三个通道")
        tol = integer(focus.get("tolerance", 54), 0, 128)
        for t in focus["targets"]:
            regions = []
            for r in t["regions"]:
                x, y, bw, bh = r["rect"]
                regions.append((box([x, y, bw, bh], w, h), integer(r["min"], 1, bw * bh)))
            require(regions, "每个焦点至少标一处区域")
            targets[t["id"]] = regions
        for e in focus["events"]:
            f = integer(e["frame"], 0, 10000000)
            require(f not in events and isinstance(e["on"], list) and set(e["on"]) <= set(targets),
                    "重复帧或引用了未标记的目标")
            events[f] = set(e["on"])
        require(targets and events, "请标清目标和焦点帧")
    last = max([row["hi"] for row in rows] + list(events))
    args = ["ffmpeg", "-nostdin", "-xerror", "-noautorotate", *inp, "-map", "0:" + str(meta["index"]),
            "-an", "-frames:v", str(last + offset + 1), "-fps_mode", "passthrough",
            "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    with subprocess.Popen(args, stdout=subprocess.PIPE) as proc:
        try:
            for idx in range(last + offset + 1):
                data = proc.stdout.read(w * h * 3)
                require(len(data) == w * h * 3, f"F{idx} 未完整解码，请查时长、偏移和原件")
                f = idx - offset
                frame = np.frombuffer(data, np.uint8).reshape(h, w, 3)
                for row in rows:
                    if not row["lo"] <= f <= row["hi"]:
                        continue
                    rect = frame[row["rect"]].astype(np.float32)
                    gray = rect @ np.array([.299, .587, .114], np.float32)
                    mask = gray < row["threshold"] if row["dark"] else gray > row["threshold"]
                    require(8 <= int(mask.sum()) <= .85 * mask.size,
                            f"{row['id']} F{idx} 前景为空或过多，请复查位置、遮挡和阈值")
                    row["ref"], delta, score = align(row["ref"], mask)
                    row["movement"].append(delta)
                    if score < row["worst"]:
                        row["worst"] = score
                        row["worstFrame"] = f
                if f in events:
                    counts = {}
                    for key, areas in targets.items():
                        hits = []
                        for rect, minimum in areas:
                            near = np.abs(frame[rect].astype(np.int16) - color) <= tol
                            hits.append(int(np.count_nonzero(near.all(axis=2))))
                            if (hits[-1] >= minimum) != (key in events[f]):
                                issues.append(f"F{idx} {key} 第 {len(hits)} 区亮色与预期不符")
                        counts[key] = hits
                    samples.append(dict(frame=idx, expected=sorted(events[f]), pixels=counts))
        except BaseException:
            if proc.poll() is None:
                proc.terminate()
            raise
        require(proc.wait() == 0, "解码失败")
    result = []
    for row in rows:
        span = np.ptp(np.array(row["movement"]), axis=0).tolist()
        if any(span):
            pos = next(i for i, pt in enumerate(row["movement"]) if pt != (0, 0))
            issues.append(f"{row['id']} 首次疑似位移在 F{offset + row['lo'] + pos}，范围 {span} px")
        if row["worst"] < .85:
            issues.append(f"{row['id']} F{row['worstFrame'] + offset} 字形重叠不足，复查光标、转场或重排")
        result.append(dict(id=row["id"], frames=[row["lo"] + offset, row["hi"] + offset],
                           count=len(row["movement"]), spanXY=span, minOverlap=round(row["worst"], 4)))
    return dict(file=path.name, holds=result, focus=samples, review=issues)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--offset", type=int, default=0, help="将节选内帧号平移到同帧率母片")
    args = parser.parse_args()
    try:
        data = audit(args.video, json.loads(args.plan.read_text(encoding="utf-8-sig")),
                     integer(args.offset, 0, 10000000))
    except (OSError, ValueError, KeyError, IndexError, TypeError, AttributeError, ZeroDivisionError,
            subprocess.CalledProcessError) as exc:
        print("未完成检查。", exc, file=sys.stderr)
        return 2
    print(json.dumps(data, ensure_ascii=False, indent=2))
    return 1 if data["review"] else 0


if __name__ == "__main__":
    sys.exit(main())
