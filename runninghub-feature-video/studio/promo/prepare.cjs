// Validate local media before generating a shot. No product or sample file is preselected.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const base=fs.realpathSync(path.join(__dirname,'..','public'));
const assert=(ok,why)=>{if(!ok)throw new Error(why)};
const int=(v,min=0,max=1e6)=>Number.isInteger(v)&&v>=min&&v<=max;
function readAsset(file,video){
  assert(typeof file==='string' && file && !file.startsWith('/') &&
    !/[\\:?#%]/.test(file) && !file.split('/').some(x=>!x||x==='..'||x==='.'),
    '素材请用副本 public 下的相对路径');
  const p=fs.realpathSync(path.join(base,file));
  assert(p.startsWith(base+path.sep)&&fs.statSync(p).isFile(),'不是本项目的本地原件');
  assert(video?/\.(mp4|mov|webm)$/i.test(file):/\.(jpg|jpeg|webp|png)$/i.test(file),'请核对静态图和视频文件类型');
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-select_streams','V:0',
    '-show_entries','stream=width,height,duration:stream_side_data=rotation','-of','json','-i',p],{encoding:'utf8'})).streams[0];
  assert(info?.width&&info?.height,'缺少可见图像');
  assert(!info.side_data_list?.some(s=>s.rotation),'请先将旋转元数据烘焙到正常方向');
  return info;
}
function prepare(){
  assert(process.argv[2],'请传当前项目的镜头 JSON');
  const x=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''));
  const {mode,fps,accent}=x;
  assert(int(fps,12,120)&&/^#[0-9a-f]{6}$/i.test(accent),'核对 fps 与强调色 #RRGGBB');
  const words=(prop,max)=>assert(typeof x[prop]==='string'&&x[prop].trim()&&Array.from(x[prop]).length<=max,'请核对短文案 '+prop);
  words('app',24); words('heading',16); words('tag',16);
  let cues;
  if(mode==='match'){
    const a=readAsset(x.a,true),b=readAsset(x.b,true);
    readAsset(x.reference,false);
    for(const key of ['sourceLabel','referenceLabel','resultLabel'])words(key,8);
    const {intro,cut,offset=0,action,from,lead,duet,finish}=x;
    assert([intro,cut,action,from,lead,duet,finish].every(v=>int(v))&&int(offset,-1e5),'以输出帧率填写整数帧号');
    assert(0<cut&&cut<action&&lead>=fps&&duet>=fps&&finish>=fps/2,'核对开场切换、参考、同步与结果段长度');
    assert(Math.abs(a.width/a.height-16/9)<.01&&Math.abs(b.width/b.height-16/9)<.01,'双片默认 16:9，其他构图先为素材改版');
    const fits=(source,last)=>Number(source.duration)*fps>=last-.015;
    assert(int(intro+cut+offset)&&int(from+lead+offset)&&
      fits(a,Math.max(intro+cut,from+lead+duet))&&fits(b,Math.max(intro+action,from+lead+duet+finish)+offset),
      '动作偏移或回放超出原片，别定格末帧补时长');
    x.offset=offset;
    x.frames=action+lead+duet+finish;
    cues=[0,cut-1,cut,action-1,action,action+lead-1,action+lead,action+lead+duet-1,action+lead+duet,x.frames-1];
  }else if(mode==='loop'){
    readAsset(x.photo,false);
    const v=readAsset(x.movie,true);
    words('motion',22); words('caption',8);
    const {lead,cycle,peak,cycles=2}=x;
    assert(int(lead,fps)&&int(cycle,3)&&int(peak,0,cycle-1)&&int(cycles,2,6),'核对引入、单轮帧数、重音相对帧和轮数');
    assert(Math.abs(Number(v.duration)*fps-cycle)<.55,'请给未经倍速的单轮视频，核实实际一轮时长');
    assert(Math.abs(v.width/v.height-1)<.01,'动图预演的主窗为正方形，请先基于主体确认取景');
    x.frames=lead+cycle*cycles;
    x.cycles=cycles;
    cues=[0,lead-1,lead,lead+peak,lead+cycle-1,lead+cycle,lead+cycle+peak,x.frames-1];
  }else throw new Error('请选择 match 或 loop');
  const target=path.join(__dirname,'shot.json');
  assert(!fs.existsSync(target),'请先把副本中的 promo/shot.json 另存为上一版，防止覆盖');
  fs.writeFileSync(target,JSON.stringify(x,null,2)+'\n',{flag:'wx'});
  console.log('已准备',x.frames,'帧。建议检查',cues.join(', '),'。仍需查看真实动作和来源。');
}
try{prepare()}catch(err){console.error(err.message);process.exitCode=2}
