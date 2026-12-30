#!/usr/bin/env python3
"""Optional RunningHub connector. Plan locally. One explicitly authorised submission, then read-only polling."""
import argparse, json, mimetypes, os, re, secrets, socket, subprocess, sys, time, ipaddress
from pathlib import Path
from urllib.parse import urlsplit
import urllib.request as http
from urllib.error import HTTPError
HOST='https://www.runninghub.cn/openapi/v2/'
ROUTES={
    'seedance':'bytedance/seedance-2.5-token/image-to-video',
    'happywan':'alibaba/happywan-standard/image-to-video',
    'voice':'bytedance/doubao-seed-audio-1.5/video-voice-over'}
EXT={'image':('png','jpg','jpeg','webp'),'video':('mp4','mov','mkv','avi'),'audio':('wav','mp3','m4a','flac','aac')}
class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None
client=http.build_opener(NoRedirect())
def check(ok,msg):
    if not ok: raise ValueError(msg)
def probe(f,kind):
    check(f.is_file() and f.stat().st_size>0 and f.suffix[1:].lower() in EXT[kind],'请检查原件类型与大小')
    argv=['ffprobe','-v','error','-protocol_whitelist','file,pipe','-show_entries','stream=codec_type,width,duration','-of','json',str(f)]
    streams=json.loads(subprocess.check_output(argv,stderr=subprocess.DEVNULL,timeout=30))['streams']
    found=next((x for x in streams if x['codec_type']==('audio' if kind=='audio' else 'video')),None)
    check(found,'媒体轨道与要求不符')
    if kind=='video':check(float(found.get('duration') or 0)>0,'视频缺少时长')
    return found
def request(route,key,body,mime='application/json'):
    if isinstance(body,dict):body=json.dumps(body,ensure_ascii=False).encode()
    req=http.Request(HOST+route,data=body,method='POST',headers={'Authorization':'Bearer '+key,'Content-Type':mime})
    with client.open(req,timeout=120) as r:res=json.loads(r.read(4*1024*1024))
    check(isinstance(res,dict),'响应不可解析，核查任务记录')
    return res
def upload(f,key):
    tag=secrets.token_hex(20)
    head=('--'+tag+'\r\nContent-Disposition: form-data; name="file"; filename="asset'+f.suffix.lower()+'"\r\nContent-Type: '+(mimetypes.guess_type(f.name)[0] or 'application/octet-stream')+'\r\n\r\n').encode()
    body=head+f.read_bytes()+('\r\n--'+tag+'--\r\n').encode()
    r=request('media/upload/binary',key,body,'multipart/form-data; boundary='+tag)
    url=(r.get('data') or {}).get('download_url','')
    check(r.get('code') in (0,'0') and url.startswith('https://'),'上传未成功，本轮未生成')
    return url
def spec(file):
    cfg=json.loads(file.read_text('utf-8-sig'))
    kind=cfg['model']
    check(kind in [*ROUTES,'image'],'无法识别任务类型')
    for flag in ('draft','audio'):
        check(flag not in cfg or type(cfg[flag]) is bool,'请使用 JSON 布尔值 true 或 false')
    check('last' not in cfg or kind=='seedance','当前任务不接收尾帧字段')
    check(not cfg.get('draft') or kind=='seedance','此适配只为 Seedance 启用样片字段')
    body={'prompt':cfg['prompt'].strip()}
    check(bool(body['prompt']),'缺提示词')
    files={}
    def asset(name,what):
        rel=Path(cfg[name])
        f=(file.parent/rel).resolve()
        check(not rel.is_absolute() and file.parent in f.parents,'原件必须在本项目内')
        check(f.stat().st_size<=256*1024*1024,'请在本地准备轻量原件')
        probe(f,what)
        return f
    if kind=='image':
        route=cfg['route'].removeprefix('/openapi/v2/')
        check(re.fullmatch(r'[\w-]+(?:/[\w-]+){0,3}/(?:text-to-image|image-to-image)',route,re.ASCII),'只可使用当次核实的 RH 标准图片路径')
        check(cfg.get('label') and cfg.get('ratioField') in ('aspectRatio','ratio'),'从当前官方示例核实模型名、路径和画幅字段')
        body[cfg['ratioField']]=cfg['ratio']
        check(not (route.endswith('/text-to-image') and cfg.get('file')),'带参考图时请核对图生图入口')
        if route.endswith('/image-to-image'):
            check(cfg.get('inputField') in ('imageUrl','imageUrls'),'核实图片输入字段')
            files[cfg['inputField']]=asset('file','image')
        if cfg.get('resolution'):body['resolution']=str(cfg['resolution'])
    elif kind=='voice':
        route=ROUTES[kind];files['videoUrl']=asset('file','video')
        body.update(outputFormat='wav',sampleRate='44100',speechRate=0,loudnessRate=0,pitchRate=0)
    else:
        route=ROUTES[kind];files['firstFrameUrl']=asset('file','image')
        if cfg.get('last'):
            check(kind=='seedance','本适配只对 Seedance 启用可选尾帧')
            files['lastFrameUrl']=asset('last','image')
        duration=int(cfg['seconds'])
        check(0<duration<= (30 if kind=='seedance' else 45),'核实模型时长限制')
        body.update(duration=str(duration),resolution=str(cfg['resolution']),outputFormat='mp4')
        if kind=='seedance':
            check(duration>=4,'检查最短时长')
            check(not cfg.get('draft') or body['resolution']=='480p','样片须选 480p')
            body.update(ratio=cfg.get('ratio','adaptive'),generateAudio=bool(cfg.get('audio')),draft=bool(cfg.get('draft')))
        else: body.update(aspectRatio=cfg.get('ratio','adaptive'),audio=bool(cfg.get('audio')))
    return kind,route,body,files
def submit(file,state,key):
    kind,route,body,files=spec(file)
    check(not state.exists(),'任务记录已存在，请 query 或先核查平台历史，不得重提')
    with state.open('x',encoding='utf8') as f:
        json.dump({'model':kind,'status':'UNCERTAIN'},f)
    for field,path in files.items():
        url=upload(path,key);body[field]=[url] if field=='imageUrls' else url
    r=request(route,key,body)
    task=r.get('taskId')
    check(task and re.fullmatch(r'[\w-]{1,128}',str(task)),'提交未返回任务号，请核对平台任务，不自动重试')
    state.write_text(json.dumps({'model':kind,'taskId':str(task)}),'utf8')
    print('已记录任务。用 query 查询，不重复提交。')
def download(url,path,kind):
    u=urlsplit(url)
    check(u.scheme=='https' and u.hostname and not u.username and not u.password and u.port in (None,443),'返回链接无效')
    check(all(ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(u.hostname,443)),'请通过平台检查下载地址')
    check(not path.exists(),'输出已存在，请换名')
    tmp=path.with_name('partial-'+secrets.token_hex(6)+path.suffix)
    try:
        with client.open(http.Request(url),timeout=120) as src,tmp.open('xb') as dst:
            while True:
                block=src.read(1024*1024)
                if not block:break
                dst.write(block)
                check(dst.tell()<=512*1024*1024,'返回文件过大，请从平台查看')
        probe(tmp,kind)
        check(not path.exists(),'输出已存在，请换名')
        tmp.rename(path)
    finally:
        if tmp.exists():tmp.unlink()
def query(state,out,key,wait):
    row=json.loads(state.read_text('utf8'))
    check(row.get('taskId'),'缺任务号，先查平台历史，不重复提交')
    kind={'image':'image','voice':'audio','happywan':'video','seedance':'video'}[row['model']]
    check(out.suffix[1:].lower() in EXT[kind] and not out.exists(),'检查目标后缀及文件是否已存在')
    end=time.monotonic()+wait
    while True:
        r=request('query',key,{'taskId':row['taskId']})
        status=r.get('status')
        if status=='SUCCESS':
            urls=[v['url'] for v in r.get('results') or [] if isinstance(v,dict) and v.get('url')]
            selected=[u for u in urls if urlsplit(u).path.lower().endswith(tuple('.'+e for e in EXT[kind]))]
            check(selected or len(urls)==1,'无法自动判断主结果，请从平台确认原件')
            download((selected or urls)[0],out,kind)
            print('已保存首个主结果并检查轨道，仍须实际看听。返回链接数',len(urls));return 0
        check(status in ('RUNNING','QUEUED'),'任务失败或状态异常，核查平台，不自动重提')
        if time.monotonic()>=end:print('尚在处理，保留任务记录，稍后再 query。');return 3
        time.sleep(min(8,max(0,end-time.monotonic())))
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('action',choices=['plan','submit','query'])
    ap.add_argument('file',type=Path,help='项目中的配置 JSON。查询时改传任务记录')
    ap.add_argument('--state',type=Path)
    ap.add_argument('--out',type=Path)
    ap.add_argument('--wait',type=int,default=0)
    ap.add_argument('--authorized-upload-and-charge',action='store_true')
    a=ap.parse_args();file=a.file.resolve()
    if a.action=='plan':
        k,r,b,fs=spec(file)
        print('仅本地检查，无上传，无扣费。',k,r,'参数字段',list(b),'原件数',len(fs))
        return 0
    key=os.getenv('RUNNINGHUB_API_KEY','').strip()
    check(key,'没有本次环境提供的密钥，请接入授权账户或使用画布')
    if a.action=='submit':
        check(a.authorized_upload_and_charge and a.state,'需有本轮上传及计费授权并指定新记录 --state')
        submit(file,a.state.resolve(),key);return 0
    check(a.out and 0<=a.wait<=3600,'查询需指定 --out，单轮等待范围 0 到 3600 秒')
    return query(file,a.out.resolve(),key,a.wait)
if __name__=='__main__':
    try:sys.exit(main())
    except HTTPError as e:print('HTTP',e.code,'核对平台记录后再继续。',file=sys.stderr);sys.exit(2)
    except ValueError as e:print('未完成。',str(e)[:120],file=sys.stderr);sys.exit(2)
    except Exception as e:print('未完成。',type(e).__name__,'请核查本地文件和平台记录，不自动重提。',file=sys.stderr);sys.exit(2)
