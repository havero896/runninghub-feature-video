#!/usr/bin/env python3
"""画布布局草案、单批成本核对和已下载原件归档。只在本地工作，不发起网络请求。"""
import argparse
from decimal import Decimal, InvalidOperation
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
KINDS = ('image', 'video')
LIVE = ('reserved', 'submitted', 'running', 'unknown')
CLOSED = ('done', 'failed', 'cancelled')
ID = re.compile(r'[A-Za-z0-9_-]{1,48}')


def require(value, reason):
    if not value:
        raise ValueError(reason)


def money(value):
    require(not isinstance(value, bool) and value is not None, '费用未核实，不能当作零')
    number = Decimal(str(value))
    require(number.is_finite() and number >= 0, '请使用非负、有限金额')
    return number


def positive_index(value):
    return type(value) is int and 1 <= value <= 9999


def read_project(folder):
    folder = folder.expanduser().resolve(strict=True)
    require(folder != ROOT and ROOT not in folder.parents, '请指定技能包之外的实际项目')
    plan = json.loads((folder / 'notes/production.json').read_text(encoding='utf-8'), parse_float=Decimal)
    seen, attempts, requests = set(), set(), set()
    for row in plan['shots']:
        ident = row['id']
        require(ID.fullmatch(ident) and ident not in seen, '镜号要唯一，使用字母、数字、下划线或短横线')
        stages = row.get('stages',list(KINDS))
        require(isinstance(stages,list) and all(k in KINDS for k in stages)
                and len(stages)==len(set(stages)), '检查镜头阶段 image 或 video')
        seen.add(ident)
    for row in plan['batches']:
        key = row['shot'], row['kind'], row['round']
        require(key[0] in seen and key[1] in KINDS and positive_index(key[2]) and key not in attempts,
                '检查镜号、批次类型、轮次或重复记录')
        require(row['status'] in LIVE + CLOSED, '未知任务状态')
        attempts.add(key)
        if row.get('request'):
            require(row['request'] not in requests, '同一请求被重复记账，请查原任务')
            requests.add(row['request'])
    return folder, plan


def layout(plan):
    require(plan['shots'], '先按实际拍摄顺序填写 shots')
    # Only a layout proposal. The current MCP schema and live graph own identifiers.
    result = []
    latest = {}
    for batch in plan['batches']:
        key = batch['shot'], batch['kind']
        latest[key] = max(latest.get(key, 0), batch['round'])
    for row_index, shot in enumerate(plan['shots']):
        sid = shot['id']
        kinds = shot.get('stages', list(KINDS))
        nodes = []
        for col, kind in enumerate(KINDS):
            if kind not in kinds:
                continue
            current = latest.get((sid,kind),0)
            label = '-I' if kind == 'image' else '-V'
            nodes.append({'type':kind,'name':sid + label + ('%02d' % max(current,1)),
                          'reviewExisting':bool(current),
                          'position':{'x':800 + col * 1100, 'y':row_index * 860}})
        # Study references never become a Midjourney input.
        for node in nodes:
            if node['type'] == 'image':
                node.update(defaultForNew='TEXT_IMAGE', inputRefs=[])
        result.append({'group':sid, 'studyOnly':shot.get('studyOnly',shot.get('refs', [])),
                       'nodes':nodes})
    print(json.dumps({'draftOnly':True, 'rows':result}, indent=2, ensure_ascii=False))


def forecast(plan, args):
    shot = next((x for x in plan['shots'] if x['id'] == args.shot), None)
    require(shot is not None, '未记录这个镜号')
    require(args.kind in shot.get('stages',KINDS), '本镜没有计划这类生成')
    require(str(plan.get('unit') or '').strip(), '先确认计费单位，不能混算不同单位')
    limit = money(plan['budget'])
    spare = money(plan['reserve'])
    paid = money(plan['other_spent'])
    pending = Decimal(0)
    retries = plan['extra_batches_per_stage']
    require(type(retries) is int and retries >= 0, '额外批次数应为非负整数')
    previous = []
    for row in plan['batches']:
        same = (row['shot'], row['kind']) == (args.shot, args.kind)
        status = row['status']
        if status in LIVE:
            require(status != 'unknown', '有状态不明的任务，先查原请求和它的实际费用')
            require(not same, '本镜此类任务已占用额度或正在生成，先查原请求')
            pending += money(row['quote'])
        else:
            require(row.get('actual') is not None, '已结束批次仍待结算，先核实费用')
            paid += money(row['actual'])
            if same and not (status in ('failed', 'cancelled') and
                             row.get('not_started') is True and money(row['actual']) == 0):
                previous.append(row)
    this = money(args.quote)
    remain = limit - paid - pending - spare - this
    print('计费单位', plan['unit'], '已结算',paid,'已占用估价',pending,'预留',spare,
          '本批估价',this,'按估价余量',remain)
    require(remain >= 0, '预计超出本次安排，暂停新增批次')
    if previous:
        require(len(previous) <= retries, '已到单镜该阶段额外批次上限，先重剪或重选拍法')
        require(args.change and args.change.strip(), '补生成前记录失败原因、本轮改变和验收条件')
    print('仅按估价核算。未占用余额、未授权、未提交。实际账单可能变化。')


def sha(path):
    result = hashlib.sha256()
    with path.open('rb') as src:
        for block in iter(lambda: src.read(1024 * 1024), b''):
            result.update(block)
    return result.hexdigest()


def ingest(folder, plan, args):
    matches = [r for r in plan['batches'] if (r['shot'],r['kind'],r['round']) ==
               (args.shot,args.kind,args.round)]
    require(len(matches) == 1, '请先记录与原始输出对应的镜号、类型和批次')
    row = matches[0]
    require(row['status'] != 'reserved', '仅预留还没有输出，请核对原任务')
    spec = json.loads((ROOT / 'references/rhtv-presets.json').read_text(encoding='utf-8'))[args.kind]
    count = row.get('count', spec['count'])
    if args.group is not None or args.group_size is not None:
        require(args.kind == 'image' and positive_index(args.group) and positive_index(args.group_size),
                '按组收图须同时提供分组序号和实际组内数量')
        count = args.group_size
    require(positive_index(count) and 1 <= args.index <= count, '核对输出原序号及批次实际请求数量')
    src = args.file.expanduser().resolve(strict=True)
    require(src.is_file() and src.stat().st_size > 0, '需要已下载完成的本地原件')
    image = args.kind == 'image'
    allowed = ('.png','.jpg','.jpeg','.webp') if image else ('.mp4','.mov','.webm','.m4v')
    ext = src.suffix.lower()
    require(ext in allowed, '确认原件类型和扩展名，不能把预览页面当素材')
    cmd = ['ffprobe','-v','error','-protocol_whitelist','file,pipe','-select_streams','v:0',
           '-show_entries','stream=codec_name,width,height,avg_frame_rate:format=duration,format_name',
           '-of','json',str(src)]
    meta = json.loads(subprocess.check_output(cmd, timeout=40))
    track = (meta.get('streams') or [{}])[0]
    require(track.get('width',0)>0 and track.get('height',0)>0, '未读到有效画面')
    if image:
        codecs = {'.png':'png','.jpg':'mjpeg','.jpeg':'mjpeg','.webp':'webp'}
        require(track.get('codec_name') == codecs[ext], '实际图片格式与文件后缀不符')
    else:
        require(float(meta.get('format',{}).get('duration',0)) > 0, '无法核对视频时长')
    base = folder / ('images' if image else 'video') / args.shot / ('R%02d' % args.round)
    if args.group is not None:
        base = base / 'MJ'
    require(base.resolve() == base, '归档目标不能经由符号链接')
    require(not base.is_relative_to(ROOT), '请将归档位置设在技能包以外')
    base.mkdir(parents=True,exist_ok=True)
    stem = 'C%02d' % args.index if args.group is None else f'G{args.group}-{args.index}'
    target = base / (stem + ext)
    receipt = base / (stem + '.json')
    original_hash = sha(src)
    require(not target.is_symlink() and not receipt.is_symlink(), '目标不可为符号链接')
    require(not any(x != target and x != receipt for x in base.glob(stem + '.*')), '同序号其他原件已存在')
    if target.exists():
        require(sha(target) == original_hash, '同一输出序号已有不同文件，核对来源，别覆盖')
    else:
        with src.open('rb') as raw, target.open('xb') as out:
            shutil.copyfileobj(raw,out)
        require(sha(target) == original_hash, '复制后内容不一致，保留原文件并单独检查')
    record = dict(shot=args.shot,kind=args.kind,round=args.round,index=args.index,
                  source={k:row[k] for k in ('node','task','request') if row.get(k)},
                  file=target.relative_to(folder).as_posix(),sha256=original_hash,probe=meta)
    if args.group is not None:
        record.update(group=args.group,groupSize=args.group_size)
    if receipt.exists():
        old = json.loads(receipt.read_text(encoding='utf-8'))
        require(all(old.get(k) == v for k,v in record.items() if k not in ('probe','source')),
                '本地归档记录不一致')
        require(all(record['source'].get(k) == v for k,v in old.get('source',{}).items()),
                '任务来源不同，需核对原始节点与输出')
    else:
        with receipt.open('x',encoding='utf-8') as output:
            json.dump(record,output,ensure_ascii=False,indent=2)
    print(record['file'], track['width'], '×', track['height'], '归档完成，待检查规格、内容和可用段')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('project', type=Path)
    sub = cli.add_subparsers(dest='action', required=True)
    sub.add_parser('layout')
    for action in ('forecast','ingest'):
        cmd = sub.add_parser(action)
        cmd.add_argument('shot')
        cmd.add_argument('kind', choices=KINDS)
        if action == 'forecast':
            cmd.add_argument('quote')
            cmd.add_argument('--change')
        else:
            cmd.add_argument('round',type=int)
            cmd.add_argument('index',type=int)
            cmd.add_argument('file',type=Path)
            cmd.add_argument('--group',type=int,help='按原计划顺序保留 MJ 组号')
            cmd.add_argument('--group-size',type=int,help='本组实际返回的原件数')
    args = cli.parse_args()
    root,plan = read_project(args.project)
    if args.action == 'layout':
        layout(plan)
    elif args.action == 'forecast':
        forecast(plan,args)
    else:
        ingest(root,plan,args)


if __name__ == '__main__':
    try:
        main()
    except (OSError,ValueError,TypeError,KeyError,AttributeError,InvalidOperation,subprocess.SubprocessError) as exc:
        print('未完成，请核对记录和本地原件。',exc,file=sys.stderr)
        sys.exit(2)
