/* ================= DEV-EFFEKT: Pixelblüte – ein kleines Stück Spielwelt wächst =================
   Die Blüte wächst ausschließlich innerhalb der abgerundeten LCD-Glasfläche.
   Ein sanfter Lichtschein am Displayrahmen lässt das Gehäuse auf das Geschehen reagieren.
   Scrollfest, ohne Eingriff in den Spielstand. */
let _devGarden = null, _devGardenCd = null;
function devGardenStart(immediate = false) {
  if (!S.dev) return toast('Nur im Entwicklermodus.');
  const p=S.pet; if(!p||p.dead||p.stage===0)return toast('Dafür braucht es ein geschlüpftes Pixelmonster.');
  if (devAnyAnimationActive()) return toast('Es läuft schon eine Dev-Animation.');
  if (!_devPixelMenuLaunching) { closeModal(); devLiveEnsure(); }if(immediate)return devGardenRun();let n=5;const el=document.createElement('div');el.id='devgardencd';
  el.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 56px);left:50%;transform:translateX(-50%);z-index:95;background:#123326;color:#c8ffb5;border:3px solid #000;box-shadow:3px 3px 0 #000;padding:8px 12px;font-family:var(--pf);font-size:9px;text-align:center';
  const upd=()=>el.textContent='🌱 DEV · Pixelblüte in '+n+' … (tippen = abbrechen)';upd();document.body.appendChild(el);
  const stop=()=>{clearInterval(_devGardenCd);_devGardenCd=null;el.remove();};el.onclick=()=>{stop();toast('Abgebrochen.');};
  _devGardenCd=setInterval(()=>{if(--n>0){upd();return;}stop();devGardenRun();},1000);
}
function devGardenRun(){
  const box=document.querySelector('#lcdslot'),dv=document.querySelector('#view .device'),p=S.pet;
  if(!box||!dv||!p||p.dead||p.stage===0)return toast('Display gerade nicht sichtbar – im Pixel-Reiter starten.');
  const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:95;image-rendering:pixelated';document.body.appendChild(cv);
  const st={box,dv,cv,t0:performance.now(),raf:0,lastRect:devLcdInnerRect(box),pollen:Array.from({length:18},()=>({x:.58+Math.random()*.34,y:.22+Math.random()*.48,a:Math.random()*6.28,s:1+Math.random()*2}))};
  _devGarden=st;sfx('evolve');if(!p.sleeping)anim={type:'sparkle',t0:now(),idle:true};st.raf=requestAnimationFrame(devGardenLoop);
}
function devGardenLoop(ts){
  const st=_devGarden;if(!st)return;
  if(!st.box.isConnected)st.box=document.querySelector('#lcdslot');
  if(!st.box||!st.dv.isConnected||S.ui.tab!=='pet'||!S.dev||!S.pet||S.pet.dead)return devGardenEnd();
  if(st.cv.width!==innerWidth||st.cv.height!==innerHeight){st.cv.width=innerWidth;st.cv.height=innerHeight;}
  const r=devLcdInnerRect(st.box),t=(ts-st.t0)/1000,dt=Math.min(2,(ts-(st.last||ts))/16.67);st.last=ts;st.lastRect=r;
  const x=st.cv.getContext('2d');x.clearRect(0,0,st.cv.width,st.cv.height);x.save();devLcdClip(x,st.box);
  const unit=Math.min(r.width,r.height),ground=r.top+r.height*.82,plantX=r.left+r.width*.76,stemH=unit*.30*Math.max(0,Math.min(1,(t-2.3)/2.2)),headY=ground-stemH;
  // Der Spielbildschirm bekommt eine sanfte Abendstimmung – die eigentliche Spielwelt bleibt sichtbar.
  x.fillStyle=`rgba(24,55,39,${Math.max(0,Math.min(.15,(t-1)*.035))})`;x.fillRect(r.left,r.top,r.width,r.height);
  // Pixelboden: klar innerhalb der LCD-Fläche.
  x.fillStyle='rgba(35,77,42,.24)';x.fillRect(r.left,ground,r.width,r.bottom-ground);
  for(let i=0;i<Math.floor(r.width/8);i++){const gx=r.left+i*8+(i%3)*2;x.fillStyle=i%2?'rgba(147,206,111,.7)':'rgba(87,153,83,.75)';x.fillRect(gx,ground-2-(i%3),2,2);}
  // Ein kleiner Samen fällt aus der Spielwelt und landet auf dem Pixelboden.
  if(t<2.6){const fall=Math.min(1,t/1.7),sy=r.top-unit*.08+(ground-r.top+unit*.08)*fall;x.fillStyle='#5b3827';x.fillRect(plantX-3,sy-2,7,5);x.fillStyle='#c78a45';x.fillRect(plantX-1,sy-3,3,2);x.fillStyle='rgba(255,221,139,.65)';x.fillRect(plantX+4,sy-5,2,2);}
  // Stängel wächst stufenweise nach oben, mit Pixelblättern.
  if(t>2.3){x.fillStyle='#347d43';x.fillRect(plantX-2,ground-stemH,4,stemH);x.fillStyle='#6fbd58';x.fillRect(plantX-1,ground-stemH,1,stemH);
    const leafP=Math.max(0,Math.min(1,(t-3.2)/1.5));if(leafP>0){x.fillStyle='#65bd55';x.fillRect(plantX-2-unit*.09*leafP,ground-stemH*.56,Math.max(2,unit*.09*leafP),4);x.fillRect(plantX+2,ground-stemH*.73,Math.max(2,unit*.08*leafP),4);x.fillStyle='#b1e978';x.fillRect(plantX-unit*.09*leafP,ground-stemH*.56-2,unit*.05*leafP,2);}}
  // Blüte entfaltet sich erst nach dem Wachstum – sie sitzt auf dem Stängel.
  const bloom=Math.max(0,Math.min(1,(t-5.0)/1.25)),petalR=unit*.075*bloom,colors=['#ff83bd','#ffd66b','#b69bff','#ff9c9c'];
  if(bloom>0){for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.12,px=plantX+Math.cos(a)*petalR*.72,py=headY+Math.sin(a)*petalR*.72;x.fillStyle=colors[i%colors.length];x.fillRect(Math.round(px-petalR*.32),Math.round(py-petalR*.32),Math.max(2,Math.ceil(petalR*.65)),Math.max(2,Math.ceil(petalR*.65)));}x.fillStyle='#ffe78a';x.fillRect(plantX-3,headY-3,6,6);x.fillStyle='rgba(255,238,160,.22)';x.beginPath();x.arc(plantX,headY,petalR*2.1,0,Math.PI*2);x.fill();}
  // Pollen bleibt hinter dem Glas und innerhalb der runden Displaykante.
  st.pollen.forEach((p,i)=>{p.a+=.012*dt;const px=r.left+p.x*r.width+Math.sin(p.a)*5,py=r.top+p.y*r.height-Math.max(0,t-5)*2+(i%4)*2;x.globalAlpha=Math.max(0,Math.min(.8,(t-4)*.18))* (.55+.45*Math.sin(t*3+i));x.fillStyle=i%2?'#d7ff9a':'#fff0a8';x.fillRect(Math.round(px),Math.round(py),p.s,p.s);});x.globalAlpha=1;
  x.restore();
  // Der Rahmen reflektiert das Blütenlicht nur leicht; keine Partikel auf dem Gehäuse.
  st.dv.classList.toggle('devgarden-glow',t>5.2&&t<8.3);
  if(t>=9)return devGardenEnd(true);st.raf=requestAnimationFrame(devGardenLoop);
}
function devGardenEnd(ok){const st=_devGarden;if(!st)return;_devGarden=null;cancelAnimationFrame(st.raf);st.cv.remove();if(st.dv)st.dv.classList.remove('devgarden-glow');if(ok&&S.pet&&!S.pet.dead){anim={type:'happy',t0:now()};petSay(['Oh, sie ist für uns gewachsen! 🌸',null],true);}}
