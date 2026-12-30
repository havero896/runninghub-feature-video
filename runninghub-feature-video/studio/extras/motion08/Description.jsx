import React from 'react';
import {Surface,Smile,brand,mid,pos,subdued} from './Surface';
import {k,tween} from './design';

// The label is from the product. The editable sentence is this spot's prompt,
// not an extra set of character-type presets. No generated product output is implied.
const first='左边换耳廓狐头',second='右边换东北虎脸';
const entry=[12,14,17,19,20,21,23,25,29,31,34,36,37,38,40];
export function Description({n}){
 const open=tween(n,0,14),out=tween(n,104,120),amount=open*(1-out);
 const w=108+778*amount, x=1201-21*amount;
 const y=k(n,[0,4,9,14,104,113,120],[105,91,115,110,110,103,105]);
 const alpha=tween(n,6,12)*(1-tween(n,101,107));
 const count=entry.filter(v=>n>=v).length;
 const a=tween(n,62,66)*(1-tween(n,73,78));
 const b=tween(n,74,78)*(1-tween(n,89,99));
 const firstText=first.slice(0,count),secondText=second.slice(0,Math.max(0,count-8));
 const caret=n<46||n>=55&&n<63;
 return <Surface fold={1} r={54} style={{...pos(x-w/2,y-54,w,108),overflow:'hidden'}}>
  <div style={{...mid,...pos(26+2*amount,0,56,108),rotate:k(n,[0,6,12,112,120],[5,-8,0,0,5])+'deg',scale:1+.065*(a+b)}}>
   <Smile size={60-4*amount}/>
  </div>
  <div style={{...mid,...pos(110,0,760,108),justifyContent:'flex-start',opacity:alpha}}>
   <span style={{fontSize:32,color:subdued}}>角色描述</span>
   <span style={{width:2,height:36,margin:'0 26px',background:'#ffffff42'}}/>
   <div style={{...mid,fontSize:36,whiteSpace:'pre',fontWeight:500}}>
    <span style={{opacity:1-.38*b}}>{firstText.slice(0,3)}<span style={{color:a>.1?brand:'white'}}>{firstText.slice(3)}</span></span>
    {count>7?'，':''}
    <span style={{opacity:1-.38*a}}>{secondText.slice(0,3)}<span style={{color:b>.1?brand:'white'}}>{secondText.slice(3)}</span></span>
    <span style={{marginLeft:5,width:3,height:40,background:brand,opacity:caret?1:0}}/>
   </div>
  </div>
 </Surface>
}
