/* DEV-EFFEKTE: verrückte Mini-Ereignisse. Alle Zeichnungen bleiben im gerundeten LCD-Glas. */
let _devCrazy = null, _devCrazyCd = null;
const DEV_CRAZY = {
  flood: ['🌊 Bildschirm-Flut', 'flood']
};
function devCrazyStart(mode, immediate = false) {
  if (!S.dev) return toast('Nur im Entwicklermodus.');
  const p=S.pet; if(!p||p.dead||p.stage===0)return toast('Dafür braucht es ein geschlüpftes Pixelmonster.');
  if (S.walk) return toast('🌀 Während des Spaziergangs ruhen die DEV-Animationen.');
  if (devAnyAnimationActive()) return toast('Es läuft schon eine Dev-Animation.');
  if (!_devPixelMenuLaunching) { closeModal(); devLiveEnsure(); }if(immediate)return devCrazyRun(mode);let n=5;const el=document.createElement('div');el.id='devcrazycd';
  el.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 56px);left:50%;transform:translateX(-50%);z-index:95;background:#17172c;color:#fff0a6;border:3px solid #000;box-shadow:3px 3px 0 #000;padding:8px 12px;font-family:var(--pf);font-size:9px;text-align:center';
  const label=DEV_CRAZY[mode][0],upd=()=>el.textContent=label+' in '+n+' … (tippen = abbrechen)';upd();document.body.appendChild(el);
  const stop=()=>{clearInterval(_devCrazyCd);_devCrazyCd=null;el.remove();};el.onclick=()=>{stop();toast('Abgebrochen.');};
  _devCrazyCd=setInterval(()=>{if(--n>0){upd();return;}stop();devCrazyRun(mode);},1000);
}
function devCrazyRun(mode){
  const box=document.querySelector('#lcdslot'),dv=document.querySelector('#view .device'),p=S.pet;
  if(!box||!dv||!p||p.dead||p.stage===0)return toast('Display gerade nicht sichtbar – im Pixel-Reiter starten.');
  const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:95;image-rendering:pixelated';document.body.appendChild(cv);
  const st={mode,box,dv,cv,t0:performance.now(),raf:0};_devCrazy=st;sfx('happy');if(!p.sleeping)anim={type:'look',t0:now(),idle:true};st.raf=requestAnimationFrame(devCrazyLoop);
}
function devCrazyLoop(ts){
  const st=_devCrazy;if(!st)return;if(!st.box.isConnected)st.box=document.querySelector('#lcdslot');
  if(!st.box||!st.dv.isConnected||S.ui.tab!=='pet'||!S.dev||!S.pet||S.pet.dead)return devCrazyEnd(false);
  if(st.cv.width!==innerWidth||st.cv.height!==innerHeight){st.cv.width=innerWidth;st.cv.height=innerHeight;}
  const r=devLcdInnerRect(st.box),t=(ts-st.t0)/1000,x=st.cv.getContext('2d'),u=Math.max(2,Math.min(r.width,r.height)*.018),px=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  x.clearRect(0,0,st.cv.width,st.cv.height);x.save();devLcdClip(x,st.box);
  const colors=['#ffdf78','#ff8dc7','#8cf5ff','#a8f58a','#b9a0ff'];
  if(st.mode==='flood'){
    const level=r.top+r.height*(.94-.62*Math.min(1,t/5));x.globalAlpha=.72;x.fillStyle='#319ed0';x.beginPath();x.moveTo(r.left,level);for(let xx=0;xx<=r.width;xx+=u*2)x.lineTo(r.left+xx,level+Math.sin(xx/(u*3)+t*4)*u*.7);x.lineTo(r.right,r.bottom);x.lineTo(r.left,r.bottom);x.closePath();x.fill();x.globalAlpha=1;
    for(let i=0;i<18;i++){const bx=r.left+(i*47+t*13)%r.width,by=r.top+r.height-((i*23+t*35)%(r.height*.65));x.strokeStyle='#d8faff';x.lineWidth=u*.4;x.beginPath();x.arc(bx,by,u*(.35+i%3*.25),0,Math.PI*2);x.stroke();}
    for(let i=0;i<3;i++){const fx=r.left+((i*91+t*22)%r.width),fy=level+u*(2+i*2);px(fx,fy,u*2,u,'#ffb7d6');px(fx+u,fy-u,u,u,'#fff0a6');}
  }
  x.restore();if(t>=8.8)return devCrazyEnd(true);st.raf=requestAnimationFrame(devCrazyLoop);
}
function devCrazyEnd(ok){const st=_devCrazy;if(!st)return;_devCrazy=null;cancelAnimationFrame(st.raf);st.cv.remove();if(ok&&S.pet&&!S.pet.dead){anim={type:'happy',t0:now()};petSay(['Was war DAS denn?! 🤯',null],true);}}
function devCrazyFloodStart(){devCrazyStart('flood');}
