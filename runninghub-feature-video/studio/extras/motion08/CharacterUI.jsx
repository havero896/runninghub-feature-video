import React from 'react';
import {Surface,Smile,Artwork,mid,pos,subdued,activeInk,idleFill} from './Surface';

export const panelSize={width:780,height:544};
export function Action({tap=0,style}){
 const h=88,d=64,w=312,pad=(h-d)/2;
 return <div data-pill="action" style={{...mid,width:w,height:h,borderRadius:h/2,color:activeInk,backgroundColor:'white',boxShadow:'0 4px 9.41px #00000012',transform:'scale('+(1-.036*tap)+')',...style}}>
  <span data-label="action" style={{...pos(pad,0,w-2*pad-d,h),...mid,fontSize:36,fontWeight:600}}>生成定妆照</span>
  <span data-end="launch" style={{...mid,...pos(w-pad-d,pad,d,d),borderRadius:d/2,backgroundColor:activeInk,color:'white'}}><Artwork name="generate-arrow"/></span>
 </div>
}
function Option({label,width,selected=false,press=0}){
 return <div data-choice={label} data-on={selected} style={{...mid,position:'relative',width,height:76,borderRadius:38,
  backgroundColor:selected?'white':idleFill,color:selected?activeInk:subdued,transform:'scale('+(1-.038*press)+')',fontSize:32,fontWeight:selected?600:500}}>
  <span data-label="choice" style={{translate:"0 -1px"}}>{label}</span>
 </div>
}
const degree=['随机','微夸张','大胆','极致'];
const labelStyle={...mid,justifyContent:'flex-start',fontSize:32,width:168,height:74};
export function Face({part=true,level=true,tap=0,pick=0,set=0,logo=true}){
 const track={display:'flex',gap:12,position:'relative'};
 return <div data-face="" style={pos(0,0,780,544)}>
 {logo&&<div data-logo="" style={{...pos(48,46,60,44),...mid}}><Smile size={60}/></div>}
 <div data-title="" style={{...mid,...pos(132,0,168,136),fontSize:42,fontWeight:600}}>角色设计</div>
 <div data-recast="" style={{...mid,...pos(620,0,112,136),fontSize:28,color:subdued}}>视频复刻</div>
 {[136,378].map(y=><span data-rule={y} key={y} style={{...pos(48,y,684,2),backgroundColor:'currentColor',opacity:.24}}/>)}
 <div data-row="part" style={{...pos(48,170,684,76),display:'flex'}}>
  <div style={labelStyle}>夸张部位</div>
  <div style={track}><Option width={252} label="超大发量" selected={part} press={pick}/><Option width={252} label="招风耳"/></div>
 </div>
 <div data-row="level" style={{...pos(48,270,684,76),display:'flex'}}>
  <div style={labelStyle}>夸张程度</div>
  <div style={track}>{degree.map((txt,i)=><Option key={txt} width={i===1?144:112} label={txt} selected={level&&i===3} press={i===3?set:0}/>)}</div>
 </div>
 <div data-style="" style={{...mid,...pos(48,412,164,88),fontSize:32,gap:12}}><span style={{translate:"0 -1px"}}>写实夸张</span><Artwork name="down"/></div>
 <Action tap={tap} style={pos(420,412,312,88)}/>
 </div>
}
export function Panel({settings,...rest}){
 return <Surface settings={settings} style={panelSize}><Face {...rest}/></Surface>
}
export function ButtonFace({logo=true,text='超大发量',launch=false}){
 return <>
 {logo&&<div style={{...mid,...pos(28,0,56,108)}}><Smile size={56} launch={launch}/></div>}
 <div data-label="result" style={{...mid,...pos(112,0,launch?288:text.length*36+112,108),fontSize:36,color:'white',gap:16}}>
  <span>{launch?'用此角色复刻视频':text}</span>{!launch&&<><Artwork name="dot"/><span>极致</span></>}
 </div>
 {launch&&<span data-end="launch" style={{...mid,...pos(428,16,76,76),borderRadius:38,backgroundColor:'white',color:activeInk}}><Artwork name="recast-arrow"/></span>}
 </>
}
export function Result({text='超大发量',launch=false}){
 const width=launch?520:256+text.length*36;
 return <Surface r={54} fold={1} style={{width,height:108}}><ButtonFace text={text} launch={launch}/></Surface>
}
