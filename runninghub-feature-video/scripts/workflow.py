#!/usr/bin/env python3
"""产品片项目工具。只操作本地文件，不上传、下载或调用付费服务。"""
import argparse
import os
import hashlib
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys

ROOT=Path(__file__).resolve().parent.parent
def fail(message):
    raise ValueError(message)

def run(cmd, capture=False):
    if not shutil.which(cmd[0]):
        fail('缺少 '+cmd[0]+'，请让执行环境把它加入 PATH')
    p=subprocess.run([str(a) for a in cmd],stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE if capture else None,check=True)
    if capture:return p.stdout.decode('utf-8','replace')

def check():
    print('Python',sys.version.split()[0])
    for name,role in [('ffmpeg','媒体合成'),('ffprobe','媒体检测'),('node','工程动效'),('npm','安装工程依赖')]:
        print(name, '可用' if shutil.which(name) else '未找到',role)
    import importlib.util
    print('NumPy','可用' if importlib.util.find_spec('numpy') else '未找到','历史混音和可选的动效区域检查需要')
    chrome=os.environ.get('CHROME_PATH') or shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chrome')
    print('浏览器', '路径可用，仍需试渲' if chrome and Path(chrome).is_file() else '需实测系统 Chrome 或设置 CHROME_PATH')
    print('RunningHub', '已提供环境变量，账户与额度未核实' if os.environ.get('RUNNINGHUB_API_KEY') else '未提供 API 环境变量，可用已授权画布或回传原件')
    print('剪辑和验片', '可试跑' if all(shutil.which(n) for n in ('ffmpeg','ffprobe')) else '缺工具，不能声明合成通过')
    print('动效工程', '可在项目副本中安装依赖并试渲' if all(shutil.which(n) for n in ('node','npm')) else '缺 node 或 npm')
    manifest=ROOT/'checksums.json' 
    if not manifest.is_file():fail('缺少 checksums.json，请检查是否完整解压')
    m=json.loads(manifest.read_text('utf-8'))
    for name,digest in m.items():
        f=(ROOT/name).resolve()
        if ROOT not in f.parents or not f.is_file():fail('缺少随包文件 '+name)
        if hashlib.sha256(f.read_bytes()).hexdigest()!=digest:fail('与打包版不同 '+name+'，如有主动编辑，请自行核对')
    print('包内原始文件校验通过，共',len(m),'项。仅核对清单文件，不检查新增项或外部服务。')

def prepare(p,studio):
    p=p.expanduser().resolve()
    if p==ROOT or ROOT in p.parents:fail('请把新项目建在技能包以外')
    p.mkdir(parents=True,exist_ok=False)
    if studio:
        shutil.copytree(ROOT/'studio',p/'studio',ignore=shutil.ignore_patterns('node_modules','out','.cache','.DS_Store'))
    shutil.copytree(ROOT/'assets',p/'notes')
    for name in ('input','references','images','prompts','video','audio','deliverables'):
        (p/name).mkdir()
    (p/'cut.json').write_text(json.dumps({'size':[1920,1080],'fps':30,'shots':[{'src':'video/shot01.mp4','start':0,'end':2,'speed':1}]},indent=2)+'\n',encoding='utf-8')
    print('新项目已建立。由 Codex 记录已知信息。剪辑时按原件改 cut.json。动效先在新工程运行 npm ci。' if studio else '项目已建立，按实际文件改 cut.json。')

def local(p):
    p=p.expanduser().resolve()
    if not p.is_file():fail('找不到原件 '+str(p.name))
    if p.suffix.lower() not in {'.mov','.mp4','.webm','.mkv','.m4v','.wav','.mp3','.aac','.m4a','.flac','.aif','.aiff','.ogg'}:
        fail('请使用本地常规视频或音频文件')
    return p

def duration(p,kind):
    js=run(['ffprobe','-v','error','-protocol_whitelist','file,pipe','-select_streams',kind+':0','-show_entries','stream=duration,start_time:format=duration','-of','json',p],True)
    obj=json.loads(js)
    if not obj.get('streams'):fail(p.name+' 缺少所需轨道 '+kind)
    track=obj['streams'][0]
    dur=float(track.get('duration') or obj['format']['duration'])
    if not math.isfinite(dur) or dur<=0:fail('无法确定时长')
    return dur

def target(p):
    p=p.expanduser().resolve()
    if p.exists():fail('文件已存在，请换新版本名')
    if p.suffix.lower()!='.mp4':fail('输出文件名请使用 .mp4')
    if p==ROOT or ROOT in p.parents:fail('请输出到技能包以外的项目目录')
    p.parent.mkdir(parents=True,exist_ok=True)
    return p

FF=['ffmpeg','-loglevel','error','-nostdin','-n']
def inp(p):
    return ['-protocol_whitelist','file,pipe','-i',p]

def cut(plan,output):
    plan=plan.expanduser().resolve()
    spec=json.loads(plan.read_text('utf-8-sig'))
    w,h=spec['size']
    fps=spec['fps']
    if not all(type(n)==int and 16<=n<=8192 and not n%2 for n in (w,h)):fail('宽高请用 16–8192 之间的偶数')
    if type(fps)!=int or not 1<=fps<=120:fail('fps 请用 1–120 间的整数')
    shots=spec['shots']
    if not shots or len(shots)>100:fail('一次处理 1–100 段')
    output=target(output)
    cmd=FF.copy()
    filters=[]
    total=0
    for i,shot in enumerate(shots):
        raw=Path(shot['src'])
        if raw.is_absolute() or '..' in raw.parts:fail('源文件须在剪辑表所在目录或其子目录')
        path=local(plan.parent/raw)
        if plan.parent not in path.parents:fail('请把源文件放入项目目录内')
        start,end,speed=map(float,[shot['start'],shot['end'],shot.get('speed',1)])
        if not (0<=start<end<=duration(path,'v')+.002 and .1<=speed<=8):fail('第 %d 段时间范围或速度错误'%(i+1))
        sec=(end-start)/speed
        if sec*fps<1:fail('第 %d 段不足一帧'%(i+1))
        cmd+=inp(path)
        filters.append(f'[{i}:v:0]setpts=PTS-STARTPTS,trim=start={start}:end={end},setpts=(PTS-STARTPTS)/{speed},fps={fps}:start_time=0,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={round(sec*fps)},setpts=N/({fps}*TB),scale={w}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p[v{i}]')
        print(i+1,path.name,'源',start,end,'计划成片',round(total,3),round(total+sec,3))
        total+=sec
    filters.append(''.join(f'[v{i}]' for i in range(len(shots)))+f'concat=n={len(shots)}:v=1:a=0[out]')
    run(cmd+['-filter_complex',';'.join(filters),'-map','[out]','-an','-map_metadata','-1','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart',output])
    print('静音粗剪（保留原片原音），实际时长',duration(output,'v'),'秒。用实际画面复核切点。')

def mux(video,sound,output):
    video=local(video)
    sound=local(sound)
    output=target(output)
    v=duration(video,'v')
    a=duration(sound,'a')
    if abs(a-v)>.060:fail('音画时长相差 %.3f 秒，先核实版本与起点，脚本不会强行变速或截去尾段'%abs(a-v))
    run(FF+inp(video)+inp(sound)+['-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c:v','copy','-af',f'apad,atrim=duration={v},asetpts=PTS-STARTPTS','-c:a','aac','-ar','48000','-b:a','256k','-movflags','+faststart',output])
    run([sys.executable,ROOT/'scripts/media_check.py',output,'--compare-video',video,'--decode'])

def demo(p):
    prepare(p,False)
    for name in ('bb','px','tf','vx','a1','a2'):
        shutil.copyfile(ROOT/'lab/footage'/(name+'.mp4'),p/'video'/(name+'.mp4'))
    shutil.copyfile(ROOT/'lab/practice.json',p/'cut.json')
    out=p/'deliverables'
    cut(p/'cut.json',out/'review.mp4')
    run([sys.executable,ROOT/'scripts/media_check.py',out/'review.mp4','--decode'])
    mux(p/'video/a1.mp4',p/'video/a2.mp4',out/'listen-v2.mp4')
    print('两项练习完成。review 为四例静音串看，listen-v2 为另一次同画面换声。')

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    subs=ap.add_subparsers(dest='cmd',required=True)
    subs.add_parser('doctor',help='核对包完整性、列出工具可用性')
    for n,desc in [('init','建立新项目'),('demo','复制示例，试剪、换声并核查')]:
        a=subs.add_parser(n,help=desc)
        a.add_argument('output',type=Path)
        if n=='init':a.add_argument('--studio',action='store_true',help='连同完整动效工程一起复制')
    a=subs.add_parser('cut',help='按 JSON 生成静音粗剪')
    a.add_argument('plan',type=Path)
    a.add_argument('output',type=Path)
    a=subs.add_parser('mux',help='同长度成品混音替换所有旧音轨，复制第一条视频流')
    for f in ('video','sound','output'):a.add_argument(f,type=Path)
    a=ap.parse_args()
    if a.cmd=='doctor':check()
    if a.cmd=='init':prepare(a.output,a.studio)
    if a.cmd=='demo':demo(a.output.expanduser().resolve())
    if a.cmd=='cut':cut(a.plan,a.output)
    if a.cmd=='mux':mux(a.video,a.sound,a.output)

if __name__=='__main__':
    try:main()
    except (ValueError,TypeError,KeyError,OSError,subprocess.CalledProcessError) as exc:
        print('未完成，请核对文件和环境。',exc,file=sys.stderr)
        sys.exit(2)
