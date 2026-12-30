// Use from a copied studio. Anonymous, fresh browser context. No generation or login automation.
const {chromium}=require('playwright-core');
const collectStyles=require('./style-probes.cjs');
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..');
const die=m=>{throw Error(m)};
async function capture(){
 const planFile=path.resolve(process.argv[2]||'capture.json');
 const a=JSON.parse(fs.readFileSync(planFile,'utf8'));
 const local=!/^https?:/i.test(a.source);
 const url=local?pathToFileURL(path.resolve(path.dirname(planFile),a.source)).href:new URL(a.source).href;
 if(!local&&(new URL(url).username||new URL(url).password))die('不要在链接中写账号密码');
 const [w,h]=a.viewport||[1440,810];
 const steps=a.steps||[];
 const probes=a.probes??{};
 if(typeof probes!=='object'||Array.isArray(probes)||Object.keys(probes).length>32)
   die('probes 需为最多 32 个组件名到 CSS 选择器的映射');
 const groups=Object.entries(probes);
 for(const [key,selector] of groups){
   if(!/^[a-zA-Z0-9_一-龥-]{1,48}$/.test(key)||typeof selector!=='string'||!selector.trim()||selector.length>300)
     die('请核对取样名称和 CSS 选择器，只填写公开页面组件');
 }
 if(!/^[a-zA-Z0-9_-]{1,48}$/.test(a.id||''))die('本轮 id 需要短英文或数字');
 if(steps.length&&!process.argv.includes('--reviewed'))die('先用空 steps 看页面。确认本轮均为许可范围内的可逆展示动作，才加 --reviewed');
 if(steps.length>25)die('拆开长流程，先试一镜');
 const dir=path.join(root,'public',a.id);
 if(fs.existsSync(dir))die('本轮目录已经存在，换一个 id，保留原始结果');
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 try{
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:a.dpr||1.5,locale:a.locale||'zh-CN',acceptDownloads:false,serviceWorkers:'block'});
 if(local)await ctx.route('**/*',r=>/^(file:|data:|blob:)/.test(r.request().url())?r.continue():r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(7000);
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 if(a.ready)await p.locator(a.ready).first().waitFor();
 fs.mkdirSync(dir,{recursive:true});
 const log=[],screens=[],samples=[];
 const snap=async(i,delay)=>{
 await p.waitForTimeout(delay??600);
 await p.evaluate(()=>document.fonts.ready);
 const file=String(i).padStart(2,'0')+'.png';
 await p.screenshot({path:path.join(dir,file),animations:'disabled'});
 const controls=await p.locator('button,[role=button],[role=tab],select,h1,h2,label').evaluateAll(els=>els.filter(x=>x.offsetWidth&&x.offsetHeight).slice(0,70).map(el=>{
 const s=getComputedStyle(el),r=el.getBoundingClientRect();
 return {label:(el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,80),color:s.color,bg:s.backgroundColor,radius:s.borderRadius,size:s.fontSize,weight:s.fontWeight,rect:[r.x,r.y,r.width,r.height].map(Math.round)};
 }));
 if(groups.length)samples.push({file,...await p.evaluate(collectStyles,groups)});
 log.push({file,controls});return a.id+'/'+file;
 };
 let first=await snap(0,a.wait);
 for(const [i,step] of steps.entries()){
 const n=step.selector?p.locator(step.selector):p.getByText(step.text,{exact:true});
 if(await n.count()!==1)die('第 '+(i+1)+' 个目标不唯一或不存在，请用经检查的选择器');
 await n.waitFor({state:'visible'});
 const r=await n.boundingBox();
 if(!r||r.x<0||r.y<0||r.x+r.width>w||r.y+r.height>h)die('目标超出已采样的视口。先调整视口或单独取样');
 // Large text buttons stay readable. Hit-test an inset point against the actual element.
 const anchor=step.anchor||(r.width>=64&&r.height>=24?[.84,.72]:[.5,.5]);
 if(!Array.isArray(anchor)||anchor.length!==2||!anchor.every(z=>Number.isFinite(z)&&z>.02&&z<.98))die('anchor 需在控件内部');
 let target=[r.x+r.width*anchor[0],r.y+r.height*anchor[1]];
 const valid=xy=>n.evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),xy);
 if(!await valid(target))target=[r.x+r.width/2,r.y+r.height/2];
 if(!await valid(target))die('目标被遮挡，需重新取样');
 const hitBox=[r.x,r.y,r.width,r.height];
 const label=await n.evaluate(el=>[el.innerText,el.getAttribute('aria-label'),el.title].join(' '));
 if(/购买|生成|提交|删除|上传|授权|支付|充值|发布|发送|退出|注销|delete|submit|pay\b|purchase|upload|publish|generate/i.test(label))die('涉及提交或改变数据的动作请单独核实，用已获授权的录屏或截图代替');
 await n.click({trial:true,timeout:6500});
 if(!await valid(target))die('控件已移动，请稳定画面后再取样');
 await p.mouse.click(target[0],target[1]);
 if(step.expect)await p.getByText(step.expect,{exact:true}).first().waitFor({state:'visible'});
 const after=await snap(i+1,step.wait);
 if(fs.readFileSync(path.join(root,'public',first)).equals(fs.readFileSync(path.join(root,'public',after))))die('前后画面未变化，请检查控件、等待条件或素材');
 screens.push({file:first,after,viewport:[w,h],target,hitBox,focus:step.focus||[w/2,h/2],zoom:step.zoom||[1,1],tap:step.tap??1,seconds:step.seconds??2.5,
 ...(step.hover!==undefined?{hover:step.hover}:{}),...(step.feedbackDelay!==undefined?{feedbackDelay:step.feedbackDelay}:{}),...(step.result?{result:step.result}:{}),...(step.keep?{keep:step.keep}:{})});
 first=after;
 }
 const write=(ext,v)=>fs.writeFileSync(path.join(root,'feature',a.id+ext),JSON.stringify(v,null,2)+'\n',{flag:'wx'});
 write('.controls.json',log);
 if(groups.length)write('.styles.json',samples);
 if(screens.length)write('.scene.json',{fps:a.fps||30,accent:a.accent||'#ffffff',screens});
 console.log('已保存',log.length,'个状态，',screens.length,'个操作。请先检查截图和文字，再选择需要的段落。');
 }finally{await b.close()}
}
capture().catch(e=>{console.error(String(e.message).split('\n')[0]);process.exitCode=2})
