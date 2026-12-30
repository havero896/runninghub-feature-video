// Optional CSS geometry samples for already visible, public product UI.
// This function is serialized by Playwright. Keep it free of Node dependencies.
function collectStyles(groups) {
  const props = [
    'display','box-sizing','position','flex-direction','align-items','justify-content',
    'gap','row-gap','column-gap','width','height','min-width','min-height','max-width','max-height',
    'padding-top','padding-right','padding-bottom','padding-left',
    'margin-top','margin-right','margin-bottom','margin-left',
    'font-family','font-size','font-weight','font-style','line-height','letter-spacing',
    'text-align','white-space','text-overflow','color','background-color','opacity',
    'border-top','border-right','border-bottom','border-left',
    'border-top-left-radius','border-top-right-radius','border-bottom-right-radius','border-bottom-left-radius',
    'outline','box-shadow','backdrop-filter','filter','overflow','transform','transform-origin',
    'pointer-events','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin'
  ];
  const round=n=>Math.round(n*100)/100;
  function visible(el) {
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;
    if(typeof el.checkVisibility==='function')return el.checkVisibility({opacityProperty:true,visibilityProperty:true});
    const css=getComputedStyle(el);
    return css.visibility==='visible' && css.display!=='none' && Number(css.opacity)>0;
  }
  const items=groups.map(([key,selector])=>{
    let nodes;
    try { nodes=Array.from(document.querySelectorAll(selector)).filter(visible); }
    catch { return {key,status:'invalid-selector'}; }
    if(nodes.length!==1)return {key,status:nodes.length?'ambiguous':'not-visible',count:nodes.length};
    const el=nodes[0], r=el.getBoundingClientRect(), css=getComputedStyle(el);
    const style={};
    for(const prop of props) {
      const value=css.getPropertyValue(prop);
      if(value&&!/url\s*\(/i.test(value))style[prop]=value;
    }
    const state={disabled:el.matches(':disabled'),focus:el.matches(':focus'),hover:el.matches(':hover'),checked:el.matches(':checked')};
    for(const name of ['aria-selected','aria-pressed','aria-checked','aria-expanded','aria-disabled','aria-busy']){
      const value=el.getAttribute(name);
      if(['true','false','mixed'].includes(value))state[name]=value;
    }
    const rect=[r.x,r.y,r.width,r.height].map(round);
    const cx=r.left+r.width/2, cy=r.top+r.height/2;
    const centerHit=el.contains(document.elementFromPoint(cx,cy));
    return {key,status:'measured',rect,centerHit,state,style};
  });
  return {viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,scroll:[scrollX,scrollY],items};
}
module.exports=collectStyles;
