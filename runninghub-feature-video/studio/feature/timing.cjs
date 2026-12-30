// Seconds in the shot specification, frame numbers in the composition.
// Quantize once so the preview, cursor, state switch and review marks agree.
function timings(item,fps){
  const frame=v=>Math.round(v*fps);
  const down=frame(item.tap);
  const arrive=down-frame(item.hover??0);
  const feedback=down+frame(item.feedbackDelay??0);
  const leave=feedback+Math.max(1,frame(.27));
  const travel=Math.max(1,Math.min(frame(.58),Math.round(arrive*.88)));
  return {start:arrive-travel,arrive,down,feedback,leave};
}
module.exports=timings;
