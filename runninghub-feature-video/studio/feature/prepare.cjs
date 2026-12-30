// Validate first. Render never defaults to the previous product.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),pub=path.join(root,'public');
const fail=m=>{throw Error(m)};
const timings=require('./timing.cjs');
const num=x=>Number.isFinite(x),pair=a=>Array.isArray(a)&&a.length===2&&a.every(num);
function check(){
 const infile=process.argv[2]; if(!infile)fail('指定本项目的 JSON');
 const data=JSON.parse(fs.readFileSync(infile,'utf8'));
 const {fps,screens=[],clip,end,logo,accent}=data;
 const safe=f=>{
 if(typeof f!=='string'||!f||f.includes('..')||/[:\\?#]/.test(f)||f.startsWith('/'))fail('资源须为 public 子目录内的相对路径');
 const file=fs.realpathSync(path.join(pub,f));
 if(!file.startsWith(fs.realpathSync(pub)+path.sep)||!fs.statSync(file).isFile())fail('请检查本地资源');
 return file;
 };
 if(!Number.isInteger(fps)||fps<1||fps>120||!Array.isArray(screens)||!/^#[0-9a-f]{6}$/i.test(accent))fail('检查 fps、screens 和实际产品强调色 #RRGGBB');
 if(!clip&&!screens.length)fail('需要本次产品的实际画面');
 let frames=0;const marks=new Set();
 function time(s){if(!num(s)||s*fps<1)fail('每一段都要有可用时长');return Math.round(s*fps)}
 for(let i=0;i<screens.length;i++){
 const s=screens[i],dur=time(s.seconds);safe(s.file);if(s.after)safe(s.after);
 if(![s.viewport,s.focus,s.target,s.zoom].every(pair)||Math.min(...s.viewport)<=0||Math.min(...s.zoom)<1||s.result&&!pair(s.result))fail('检查第 '+(i+1)+' 段视口、放大和坐标');
 if(!num(s.tap)||s.tap<.1||s.tap>s.seconds-1/fps)fail('检查触发时间和反馈停留');
 if([s.hover,s.feedbackDelay].some(v=>v!==undefined&&(!num(v)||v<0)))fail('hover 和 feedbackDelay 需为非负秒数');
 const event=timings(s,fps);
 if(event.arrive<1||event.start<0||event.feedback>=dur)fail('第 '+(i+1)+' 段要留出靠近和反馈时间，核对 hover、tap、feedbackDelay 与总时长');
 if(s.feedbackDelay>0&&!s.after)fail('延迟反馈需要真实后态图 after');
 if((s.hover>0&&event.arrive===event.down)||(s.feedbackDelay>0&&event.down===event.feedback))fail('设置的停留或延迟不足一帧，请按实际帧率调整');
 if(s.hitBox){
  const b=s.hitBox;
  if(!Array.isArray(b)||b.length!==4||!b.every(num)||!s.target.every((z,j)=>z>=b[j]&&z<b[j]+b[j+2]))fail('第 '+(i+1)+' 段点击点已越出实际控件区域');
 }
 const [w,h]=s.viewport,scale=Math.max(1920/w,1080/h)*(s.zoom[0]+(s.zoom[1]-s.zoom[0])*(1-(1-event.down/fps/s.seconds)**4));
 const visible=s.target.every((v,j)=>{const side=[1920,1080][j],off=Math.min(0,Math.max(side-s.viewport[j]*scale,side/2-s.focus[j]*scale)),at=v*scale+off;return at>=0&&at<side});
 if(!visible)fail('第 '+(i+1)+' 段在点击时目标已出画，修改 focus 或 zoom');
 if(s.keep){
 const box=s.keep;
 if(!Array.isArray(box)||box.length!==4||!box.every(num)||Math.min(box[2],box[3])<=0)fail('keep 格式为 x,y,w,h');
 for(let q=0;q<dur;q++){
 const sec=q/fps,delta=(q-event.feedback)/fps;
 const mag=Math.max(1920/w,1080/h)*(s.zoom[0]+(s.zoom[1]-s.zoom[0])*(1-(1-sec/s.seconds)**4));
 const follow=s.result?1-(1-Math.min(1,Math.max(0,(delta-.22)/Math.max(.28,(s.seconds-event.feedback/fps-.24)*.82))))**4:0;
 const fits=s.focus.every((v,j)=>{
 const center=v+(((s.result||s.focus)[j])-v)*follow;
 const side=[1920,1080][j],off=Math.min(0,Math.max(side-s.viewport[j]*mag,side/2-center*mag));
 return off+box[j]*mag>=-.1&&off+(box[j]+box[j+2])*mag<=side+.1;
 });
 if(!fits)fail('第 '+(i+1)+' 段第 '+q+' 帧将裁掉关键范围，请降低 zoom 或重新取景');
 }
 }
 const {start,arrive,down,feedback,leave}=event;
 for(const v of [0,start,arrive,down-1,down,down+1,feedback-1,feedback,feedback+3,leave,dur-1])if(v>=0&&v<dur)marks.add(frames+v);
 frames+=dur;
 }
 if(clip){
 const file=safe(clip.file),dur=time(clip.seconds);
 const length=Number(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',file],{encoding:'utf8'}).trim());
 if(!num(length)||clip.seconds>length+.001)fail('视频长度不足，先核对源片或转为有视频轨的 MP4');
 const p=clip.panel;
 if(p){
 if(p.shift!==undefined&&(!num(p.shift)||p.shift<0||p.shift>960))fail('请核对主体让位幅度');
 if(![p.in,p.tap,p.out,p.x,p.y].every(num)||!(p.in>=0&&p.tap>p.in&&p.tap<p.out&&p.out<=clip.seconds)||p.x<0||p.y<0||p.x+676>1920||p.y+428>1080)fail('面板时序或范围无效');
 if(!Array.isArray(p.rows)||p.rows.length!==2||p.rows.some(r=>!Array.isArray(r)||r.length!==2))fail('这个可选示意控件需两行数据，其余情况删除 panel 或改组件');
 if(p.icon)safe(p.icon);
 [p.in+.16,p.tap-.09,p.tap,p.tap+.09,p.out].forEach(x=>marks.add(frames+Math.min(dur-1,Math.max(0,Math.round(fps*x)))));
 }
 marks.add(frames);frames+=dur;marks.add(frames-1)
 }
 if(end){
 if(logo)safe(logo);
 if(!(end.text||logo)||!Array.isArray(end.cards)||!num(end.transition)||end.transition<0||end.transition>=end.seconds)fail('片尾必须有内容，也可以整个略去');
 end.cards.forEach(safe);frames+=time(end.seconds);marks.add(frames-1)
 }
 data.screens=screens;
 const target=path.join(__dirname,'scene.json');
 if(fs.existsSync(target))fail('当前已有 scene.json，请先另存为带版本的文件名，再准备新版');
 fs.writeFileSync(target,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
 console.log('已准备',frames,'帧。建议抽查帧',Array.from(marks).sort((a,b)=>a-b).join(','));
}
try{check()}catch(e){console.error(e.message);process.exitCode=2}
