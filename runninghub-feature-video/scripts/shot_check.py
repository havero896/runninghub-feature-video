#!/usr/bin/env python3
"""Local shot review for RunningHub creative work. Never infers model provenance."""
import argparse
from bisect import bisect_left, bisect_right
import json
import math
from pathlib import Path
import subprocess as sp
import sys

BASE = Path(__file__).resolve().parents[1]
MEDIA = {'.gif', '.mp4', '.m4v', '.mov', '.mkv', '.webm'}
COMMON = ['-v', 'error', '-protocol_whitelist', 'file,pipe']


def require(condition, why):
    if not condition:
        raise ValueError(why)


def source_args(path):
    return (['-ignore_loop', '1'] if path.suffix.lower() == '.gif' else []) + ['-threads', '2', '-i', str(path)]


def source(raw):
    path = raw.expanduser().resolve(strict=True)
    require(path.is_file() and path.suffix.lower() in MEDIA, '请用本地视频或单个 GIF 原件')
    cmd = ['ffprobe', *COMMON, '-threads', '2', '-select_streams', 'V:0', '-show_entries',
           'stream=duration,width,height:frame=best_effort_timestamp_time,duration_time,pkt_duration_time',
           '-of', 'json', *source_args(path)]
    info = json.loads(sp.check_output(cmd, stdin=sp.DEVNULL, timeout=300))
    frames = info.get('frames', [])
    require(len(frames) >= 2, f'{path.name} 不足两帧，无法检查运动')
    pts = [float(f['best_effort_timestamp_time']) for f in frames]
    ts = [round(t - pts[0], 8) for t in pts]
    require(all(a < b for a, b in zip(ts, ts[1:])), '时间戳不连续，请先核实源文件')
    last = frames[-1]
    stream = info['streams'][0]
    tail = float(last.get('duration_time') or last.get('pkt_duration_time') or 0)
    end = ts[-1] + tail if tail > 0 else float(stream.get('duration') or 0)
    require(math.isfinite(end) and end > ts[-1], '无法核对最后一帧时长')
    return path, ts, end


def at(src, t):
    require(0 <= t < src[2], f'{src[0].name} 在 {t:.5f} 秒无画面，检查时间或偏移')
    return bisect_right(src[1], round(t, 8)) - 1


def run(cmd):
    sp.run(['ffmpeg', '-v', 'error', '-nostdin', '-n', '-xerror', '-filter_complex_threads', '2', *cmd],
           check=True, stdin=sp.DEVNULL, timeout=180)


def strip(src, indices, output):
    distinct = sorted(set(indices))
    expr = '+'.join('eq(n,%d)' % k for k in distinct)
    filters = ("select='" + expr + "',scale=432:288:force_original_aspect_ratio=decrease:"
               "force_divisible_by=2,pad=432:288:(ow-iw)/2:(oh-ih)/2:color=0x101010,"
               "setsar=1,format=rgb24,tile=" + str(len(distinct)) + "x1")
    run([*COMMON, *source_args(src[0]), '-map', '0:V:0', '-vf', filters, '-frames:v', '1', str(output)])
    require(output.is_file(), '抽帧失败')
    return distinct


def sheet(sources, rows, dest):
    # ffmpeg selects unique frames in decode/display order. Reuse the true frames
    # for repeated samples rather than moving an anchor to a neighbouring frame.
    inputs, chain, lines = [], [], []
    for i, (src, indexes) in enumerate(zip(sources, rows)):
        tmp = dest / ('take-%d.png' % (i + 1))
        distinct = strip(src, indexes, tmp)
        inputs.extend(['-i', str(tmp)])
        n = len(indexes)
        chain.append(f'[{i}:v]split={n}' + ''.join(f'[r{i}f{k}]' for k in range(n)))
        for k, v in enumerate(indexes):
            chain.append(f'[r{i}f{k}]crop=432:288:{432*distinct.index(v)}:0[c{i}f{k}]')
        chain.append(''.join(f'[c{i}f{k}]' for k in range(n)) + f'hstack=inputs={n}[row{i}]')
        lines.append(f'[row{i}]')
    if len(lines) == 2:
        chain.append(''.join(lines) + 'vstack=inputs=2[all]')
        lines = ['[all]']
    run([*inputs, '-filter_complex', ';'.join(chain), '-map', lines[0],
         '-frames:v', '1', str(dest / 'compare.png')])


def main():
    p = argparse.ArgumentParser(description='按真实帧时间做动作、选区边界或循环对照。时间从各片首帧算起。')
    subs = p.add_subparsers(dest='mode', required=True)
    for mode in ('pair', 'section', 'loop'):
        s = subs.add_parser(mode)
        s.add_argument('first', type=Path)
        if mode != 'loop':
            s.add_argument('second', type=Path)
            s.add_argument('--offset', type=float, default=0, help='第二条相对第一条的取样偏移秒数')
        if mode == 'pair':
            s.add_argument('--times', nargs='+', type=float, required=True, help='按动作选择至少两个时刻')
        elif mode == 'section':
            s.add_argument('--range', nargs=2, type=float, required=True, metavar=('IN', 'OUT'))
        s.add_argument('--out', type=Path, required=True, help='输出到新的工作目录')
    args = p.parse_args()
    out = args.out.expanduser().resolve()
    require(out != BASE and BASE not in out.parents and not out.exists(), '请用技能目录外的新目录')
    a = source(args.first)
    sources = [a]
    if args.mode == 'loop':
        last = len(a[1]) - 1
        require(a[2] <= 60, '循环检查用于一分钟内的动图或单轮短片')
        indexes = [max(0, last-1), last, 0, 1]
        labels = ['倒数第二帧', '末帧', '首帧', '第二帧']
        rows = [indexes]
    else:
        b = source(args.second)
        sources.append(b)
        require(math.isfinite(args.offset), '请输入有效偏移秒数')
        if args.mode == 'pair':
            ts = args.times
            require(2 <= len(ts) <= 8 and all(x < y for x, y in zip(ts, ts[1:])),
                    '请给 2–8 个递增的真实动作时间')
            labels = [f'{t:g} s' for t in ts]
            rows = [[at(src, t + d) for t in ts] for src, d in zip(sources, (0, args.offset))]
        else:
            start, end = args.range
            require(0 < start < end < a[2], '核选区外需保留两端，只有中段时改用 pair')
            labels = ['进入前', '选区首帧', '区间内', '选区末帧', '离开后']
            rows = []
            for src, d in zip(sources, (0, args.offset)):
                t = src[1]
                left = bisect_left(t, round(start+d, 8))
                right = bisect_left(t, round(end+d, 8))
                require(0 < left < right < len(t), '两条视频都需要有区间前、中、后可见的画面')
                rows.append([left-1, left, (left+right-1)//2, right-1, right])
    out.mkdir(parents=True, exist_ok=False)
    sheet(sources, rows, out)
    if args.mode == 'loop':
        # Preserve the actual source time points. Use explicit offsets even for
        # GIFs with variable delays or a long final pause.
        run([*COMMON, *source_args(a[0]), '-filter_complex',
             f'[0:V:0]setpts=PTS-STARTPTS,pad=ceil(iw/2)*2:ceil(ih/2)*2,split=2[x][y];'
             '[x][y]concat=n=2:v=1:a=0[v]', '-map','[v]', '-fps_mode','vfr',
             '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'twice.mp4')])
        preview = source(out/'twice.mp4')
        require(len(preview[1]) == 2*len(a[1]) and abs(preview[1][len(a[1])]-a[2]) < .025,
                '二轮样片接缝时刻偏离原片，改看原始动图并核每帧时长')
    report = {'mode':args.mode, 'columns':labels, 'rows':[],
              'status':'仅供看图。输入与输出是否来自同一任务、主体动作、改动范围和循环效果待人工复核。'}
    if args.mode != 'loop':
        report['offset'] = args.offset
    if args.mode == 'section':
        report['requested_range'] = args.range
    for src, row in zip(sources, rows):
        report['rows'].append({'file':src[0].name, 'duration':src[2], 'count':len(src[1]),
                               'samples':[{'frame':n,'seconds':src[1][n]} for n in row]})
    (out/'frames.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
    print('从左到右', ' / '.join(labels))
    print('从上到下', ' / '.join(s[0].name for s in sources))
    print(out/'compare.png', report['status'])


if __name__ == '__main__':
    try:
        main()
    except (KeyError, ValueError, OSError, sp.SubprocessError) as exc:
        print('未完成镜头检查。',exc,file=sys.stderr)
        sys.exit(2)
