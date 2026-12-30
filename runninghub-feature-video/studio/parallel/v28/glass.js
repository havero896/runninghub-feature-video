/** Glass motion adapted from the supplied 24fps VibeX pane timing.
 * Both picture apertures are 16:9. Their lower edges at rest share y=880.
 */
export function pane(f,old) {
 const ease=(a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 // 24 fps units relative to F1172. The reveal settles before the paw
 // crosses center. Give the face a full half second before the meow.
 const full=[0,0,1920],shrink=ease(1.2,10.8),arrive=ease(3.6,10.8),leave=ease(31.6,34.4),expand=ease(34.4,44)
 const [x,y,w]=old?mix(full,mix([56,610,480],[64,619,464],leave),shrink)
                      :mix(mix([648,196,1216],[568,151,1296],arrive),full,expand)
 const p=old?shrink:1-expand,r=(old?15:20)*p,b=3*p
 return {
 group:{position:'absolute',left:x,top:y,width:w,height:w*9/16,opacity:old?1-leave:arrive,zIndex:old?2:1},
 plate:{position:'absolute',left:-b,right:-b,top:-b,bottom:-b,borderRadius:r+b,overflow:'hidden',opacity:p,
 background:'linear-gradient(135deg,#ffffff33,#ffffff0d,#ffffff24)',
 boxShadow:'0 10px 28px #0004, inset 0 0 0 1px #ffffff32'},
 lip:{display:'none'},
 clip:{position:'absolute',inset:0,overflow:'hidden',borderRadius:r},
 rim:{position:'absolute',inset:0,borderRadius:r,pointerEvents:'none',boxShadow:'inset 0 0 0 1px rgba(255,255,255,'+.12*p+')'}
 }
}
