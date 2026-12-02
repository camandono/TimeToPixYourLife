/* DEV: gemeinsame LCD-Geometrie (innere Glasfläche + Rundungen) für die noch nicht umgebauten Overlay-Effekte.
   Die Aurora selbst ist Pixel-FX `aurora` in 99-dev-pixel-vfx.js. */
// Innere Glasfläche mit echten Display-Ecken; nie auf den Konsolenrand zeichnen.
function devLcdInnerRect(box) {
  const r=box.getBoundingClientRect(),cs=getComputedStyle(box),left=r.left+box.clientLeft,top=r.top+box.clientTop,width=box.clientWidth,height=box.clientHeight;
  const px=v=>{const n=parseFloat(v)||0;return v&&v.includes('%')?n*Math.min(width,height)/100:n;};
  const inset=v=>Math.max(0,px(v)-Math.max(box.clientLeft,box.clientTop));
  return {left,top,right:left+width,bottom:top+height,width,height,radii:[cs.borderTopLeftRadius,cs.borderTopRightRadius,cs.borderBottomRightRadius,cs.borderBottomLeftRadius].map(v=>Math.min(inset(v),width/2,height/2))};
}
function devLcdClip(ctx,box,scale=1) {
  const r=devLcdInnerRect(box),[tl,tr,br,bl]=r.radii.map(v=>v/scale),l=r.left/scale,t=r.top/scale,w=r.width/scale,h=r.height/scale,rt=l+w,bt=t+h;ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(l,t,w,h,[tl,tr,br,bl]);
  else {ctx.moveTo(l+tl,t);ctx.lineTo(rt-tr,t);ctx.quadraticCurveTo(rt,t,rt,t+tr);ctx.lineTo(rt,bt-br);ctx.quadraticCurveTo(rt,bt,rt-br,bt);ctx.lineTo(l+bl,bt);ctx.quadraticCurveTo(l,bt,l,bt-bl);ctx.lineTo(l,t+tl);ctx.quadraticCurveTo(l,t,l+tl,t);}
  ctx.clip();return r;
}
