// Both waveforms and the soundtrack use these same, unnormalised PCM samples.
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const dir=path.resolve(__dirname,'..','public');
function make(){
 const file=path.resolve(process.argv[2]||'ab.json');
 const spec=JSON.parse(fs.readFileSync(file,'utf8')),fps=30;
 if(!/^[A-Za-z0-9_-]{1,40}$/.test(spec.id)||!spec.title||spec.pair?.length!==2||!/^#[a-f0-9]{6}$/i.test(spec.accent))throw Error('请提供 id、title、accent 和两段 pair');
 const dest=path.join(dir,spec.id),layout=path.join(__dirname,'listen.json');
 if(fs.existsSync(layout)||fs.existsSync(dest))throw Error('已存在音频练习，请换 id 并另存旧的 listen.json');
 const sources=spec.pair.map(x=>{const f=path.resolve(path.dirname(file),x.src);
 if(!fs.statSync(f).isFile()||!x.label)throw Error('请核对成对的声音和标签');return f});
 fs.mkdirSync(dest,{recursive:true});
 let next=16;
 const clips=sources.map((f,i)=>{
 const wav=path.join(dest,i+'.wav');
 execFileSync('ffmpeg',['-loglevel','error','-nostdin','-n','-protocol_whitelist','file,pipe','-i',f,'-map','0:a:0','-t','120.01','-ar','48000','-ac','2','-c:a','pcm_s16le',wav]);
 const pcm=execFileSync('ffmpeg',['-v','error','-i',wav,'-f','s16le','-'],{maxBuffer:30000000});
 const seconds=pcm.length/192000,n=Math.ceil(seconds*fps);
 if(seconds>120||n<3)throw Error('请提供 0.1 至 120 秒的一对片段');
 let peaks=[];
 for(let j=0;j<pcm.length;j+=3200){
 let max=0;for(let k=j;k<Math.min(pcm.length,j+3200);k+=2)max=Math.max(max,Math.abs(pcm.readInt16LE(k)));
 peaks.push(max/32768);
 }
 const start=next; next+=n+15;
 return {file:spec.id+'/'+i+'.wav',name:spec.pair[i].label,seconds,peaks,start,n}
 });
 const length=Math.max(...clips.map(x=>x.seconds)),top=clips.reduce((m,c)=>c.peaks.reduce((n,v)=>Math.max(n,v),m),0);
 if(top<.0001)throw Error('两个样本均接近静音，先核对素材');
 for(const c of clips){
 const count=Math.max(1,Math.round(170*c.seconds/length));
 c.peaks=Array.from({length:count},(_,j)=>{
 const a=Math.floor(j*c.peaks.length/count),b=Math.ceil((j+1)*c.peaks.length/count);
 return Math.round(1000*Math.max(...c.peaks.slice(a,b))/top)/1000;
 })
 }
 fs.writeFileSync(layout,JSON.stringify({title:spec.title,sub:spec.sub||'',accent:spec.accent,clips,fps,total:next+15},null,2)+'\n',{flag:'wx'});
 console.log('试听样本秒数',clips.map(x=>x.seconds),'总帧数',next+15);
}
try{make()}catch(e){console.error(e.message);process.exitCode=2}
