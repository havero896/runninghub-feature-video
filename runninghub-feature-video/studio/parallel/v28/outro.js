// All positions are in the 1920 x 1080 composition at 60 fps.
export const pullStart=1284
const unit=(f,a,b)=>Math.min(1,Math.max(0,(f-a)/(b-a)))
const ease=(f,a,b)=>{const u=unit(f,a,b);return u*u*(3-2*u)}

// Continuous position and velocity. Width is measured on screen, and the
// tangent is in pixels per frame. The last few pixels continue into the fold.
const lens=[
 [1284,1920,0], [1293,1750,-37], [1305,1100,-60], [1315,625,-33],
 [1326,380,-14], [1348,242,-3.2], [1359,219,-1.15], [1368,214,-.33], [1380,212,0],
 [1398,215,0]
]
function widthAt(f){
 for(let i=1;i<lens.length;i++){
  const [a,x,s]=lens[i-1],[b,y,t]=lens[i]
  if(f>b)continue
  const u=unit(f,a,b),v=1-u
  return x*v*v*(1+2*u)+y*u*u*(1+2*v)+(b-a)*u*v*(v*s-u*t)
 }
 return 215
}

export function cameraAt(f){
 const width=widthAt(f)
 const pull=1-unit(width,219,1920)
 // The rear cards move through a shorter distance than the front card.
 // At F1359 both planes meet and continue to drift inward together.
 const dz=Math.max(0,width-219)
 const side=width-dz+.072*dz+.928*dz/(1+dz/5)
 const gap=13*side/215+12*ease(f,1296,1315)*(1-ease(f,1340,1363))
 const x=960+114*pull*pull+(Math.min(219,width)-215)*114/215*pull
 // Start the original film fold at 22.80s. Reach its original clock AND
 // speed at F1399, ahead of the shutter and the first brand highlight.
 const fold=f+13*(1-unit(f,1368,1399))**1.5
 return {f,width,side,gap,x,pull,fold,lock:ease(fold,1381,1402)}
}

export function cardAt(camera,i){
 const {f,x,pull,width,side,gap,fold}=camera
 const d=Math.abs(i-4),hero=d===0,dir=i%2?1:-1
 const delay=Math.max(0,d-1)*4.2+(i>4?.7:0)
 const arrive=hero?1:ease(f,1297+delay,1325+delay)
 const reveal=hero?1:ease(f,1297+delay,1310+delay)
 const spread=width/2+gap+side/2+(d-1)*(side+gap)
 const leftCenter=hero?x:x+Math.sign(i-4)*(spread+115*(1-arrive))
 const baseline=Math.sin(i*.96-.8)*31
 const topCenter=540+baseline*pull+dir*(1-arrive)*(64+13*d)
 const lag=Math.abs(Math.floor(i/2)-1.5)*2*ease(f,1368,1399)
 const closed=ease(fold,1381+lag,1401)
 const w=hero?width:side
 return {leftCenter,topCenter,width:w,height:w*9/16+.0625*ease(f,1380,1398),closed,
  rotation:dir*.073*(1-arrive),opacity:reveal}
}

// Continue running each clip while the slanted windows spread. The mouth
// opens on the existing sound. There is no close-up after source frame 256.
// Play its last poses back to a closed mouth, then carry the gaze forward.
export function catSample(f){
 if(f<1315)return 222+29*unit(f,1239,1314)
 if(f<1327)return 252+4*(1-(1-unit(f,1315,1327))**1.55)
 if(f<1342)return 256-6*ease(f,1327,1342)
 if(f<1362)return 250-9*ease(f,1342,1362)
 return 241+10*ease(f,1362,1407)
}
export function liveFrames(f){
 const elapsed=Math.max(0,Math.min(f-1297,110))
 return {
  night:208+Math.round(elapsed*.33),vinyl:200+Math.round(elapsed*.33),
  road:102+Math.round(elapsed*.32),prompt:95+Math.round(elapsed*.4),
  light:66+Math.round(elapsed*.39),angle:Math.round(elapsed*.285),
  race:136+Math.round(elapsed*.35),'高清':Math.floor(catSample(f))
 }
}
