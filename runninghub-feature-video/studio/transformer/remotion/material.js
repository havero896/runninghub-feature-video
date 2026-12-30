// CSS pixels on the 1920 × 1080 reference stage. density adds to each alpha stop.
export function glass(key, {blur, density=0, saturation}={}) {
 const card=key==='card'
 const a=(n)=>Math.min(1,Math.max(0,n+density))
 const background=card
   ? `linear-gradient(115deg,rgba(21,19,19,${a(.74)}),rgba(17,18,18,${a(.51)}) 65%,rgba(20,20,21,${a(.68)}))`
   : `linear-gradient(108deg,rgba(17,18,19,${a(.76)}),rgba(20,21,22,${a(.54)}) 58%,rgba(19,20,21,${a(.72)}))`
 const filter=`blur(${blur??(card?29:27)}px) saturate(${saturation??(card?116:119)}%)`
 return {background, WebkitBackdropFilter:filter, backdropFilter:filter}
}
// Conservative one-line width. Film copy uses the original 39 / 49 px.
export function fit(text, space, max){
 const units=Array.from(text).reduce((n,c)=>n+(/[ -~]/.test(c)?(/[MW@]/.test(c)?.97:.66):1),0)
 return Math.min(max, Math.floor(space/Math.max(1,units)*10)/10)
}
