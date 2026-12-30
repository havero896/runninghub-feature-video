// Each pair holds a 24 fps source landmark and the allocated duration in 24 fps units.
export const points=[[0,0],[32,32],[55,23],[119,64],[148,25],[192,42],[206,14],[222,14],[265,36],[282,17],[309,27],[319,10],[340,21],[355,14],[397,36],[420,20],[447,21],[508,47],[533,23],[572,35],[590,16],[626,28],[655,25],[672,15],[694,17],[713,18],[733,19],[751,17],[775,21],[810,28],[834,23]].map(([x,y])=>[2*x,2*y])
export const intro=120, end=292
export const timeline=[...Array(intro).fill(-1)],inAt={};
const slope=i=>(points[i][0]-points[i-1][0])/points[i][1];
for(let i=1;i<points.length;i++){
 const [b,n]=points[i],a=points[i-1][0],s=slope(i),next=i<points.length-1?slope(i+1):1,prev=i>1?slope(i-1):s;
 inAt[a]=timeline.length;
 for(let k=0;k<n;k++){
  let x=k/n;
  let f=Math.round(a+(b-a)*x*x*(3-2*x)+n*(x*(1-x)**2*(prev+s)/2-x**2*(1-x)*(s+next)/2));
  timeline.push(Math.min(b-n+k,Math.max(f,timeline[timeline.length-1]+1)))
 }
}
export const hit=timeline.length;
for(let j=0;j<end;j++)timeline.push(1668+Math.round(j<=32?j:32+18*(1-(1-Math.min(1,(j-32)/36))**2)));
export const frames=timeline.length;
if(timeline.slice(intro,intro+238).some((n,i)=>n!==i))throw Error('Skate timing must stay at real speed')

export const outputOf=f=>timeline.findIndex(x=>x>=f*2);
