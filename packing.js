// Every moving piece keeps its cells: ten cubes become a rod; ten rods a board.
let packingBusy = false;
function packingGeometry(unit, width) {
  return Array.from({length:10},(_,i)=>({
    fromX:width/2-108+(i%5)*48,
    fromY:unit===1?84+Math.floor(i/5)*55:24+Math.floor(i/5)*112,
    toX:unit===1?width/2-11:width/2-90+i*18,
    toY:unit===1?28+i*22:48,
    scale:unit===1?1:.55
  }));
}
function finishPack(p, replay=false) {
  p.bundled=true;place();
  if(!p.rewarded&&!replay){p.rewarded=true;win()}
}
async function animatePack(p, replay=false) {
  if(packingBusy||p.count!==10||(!replay&&p.bundled))return;
  // A nonvisual environment can still verify the quantity and reward rules.
  if(!document.body){finishPack(p,replay);return}
  packingBusy=true;
  const panel=document.createElement('dialog');
  panel.className='fusion-dialog';
  panel.setAttribute('aria-label','積木打包變身');
  panel.innerHTML=`<div class="fusion-top"><span>🦉 魔法打包工廠</span><button class="fusion-close" aria-label="停止動畫">✕</button></div><div class="fusion-steps"><span>① 數一數</span><span>② 合起來</span><span>③ 搬新家</span></div><h2 class="fusion-caption" aria-live="polite"></h2><div class="fusion-stage"></div><p class="fusion-equation">${p.unit===1?'10 顆小方塊':'10 根十條'} · 共 ${p.unit*10}</p><div class="fusion-controls"><button class="fusion-next primary">準備好了，開始！</button></div>`;
  document.body.append(panel);panel.showModal();
  const stage=panel.querySelector('.fusion-stage'),caption=panel.querySelector('.fusion-caption'),next=panel.querySelector('.fusion-next');
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let stopped=false, animations=[],release;
  const pause=ms=>new Promise(resolve=>{release=resolve;setTimeout(resolve,ms)});
  const clean=()=>{if(stopped)return;stopped=true;animations.forEach(a=>a.cancel());IslandVoice.stop();release?.();panel.close();panel.remove();packingBusy=false;$('#pack')?.focus();};
  panel.querySelector('.fusion-close').onclick=clean;
  panel.addEventListener('cancel',e=>{e.preventDefault();clean()});
  const shapes=packingGeometry(p.unit,stage.clientWidth);
  const pieces=shapes.map((g,i)=>{const e=document.createElement('div');e.className='fusion-piece '+(p.unit===1?'single-piece':'rod-piece');e.innerHTML=p.unit===1?'<i></i>':'<i></i>'.repeat(10);e.setAttribute('aria-label',`${i+1} ${p.unit===1?'顆':'條'}`);e.style.transform=`translate(${g.fromX}px,${g.fromY}px) scale(${g.scale})`;stage.append(e);return e});
  caption.textContent=p.unit===1?'十顆小方塊，準備排隊！':'每根有十顆，這裡有十根！';
  let running=false;
  next.onclick=async()=>{
    if(running||stopped)return;running=true;next.disabled=true;
    try {
      panel.querySelectorAll('.fusion-steps span')[0].classList.add('current');
      await IslandVoice.guide(p.unit===1?'數一數，十顆小方塊都到齊了。':'數一數，十根十條，每根都有十顆。');if(stopped)return;
      for(let i=0;i<10;i++){pieces[i].classList.add('counted-piece');caption.textContent=`${i+1} ${p.unit===1?'顆小方塊':'根十條'}，共 ${(i+1)*p.unit}`;await pause(reduced?60:160);if(stopped)return}
      caption.textContent=p.unit===1?'靠在一起，排成一根十條！':'十根十條並排，拼成一片百板！';
      panel.querySelectorAll('.fusion-steps span')[1].classList.add('current');
      const moving=pieces.map((e,i)=>{const g=shapes[i];const a=e.animate([{transform:`translate(${g.fromX}px,${g.fromY}px) scale(${g.scale})`},{transform:`translate(${g.toX}px,${g.toY}px) scale(1)`}],{duration:reduced?1:1500,delay:reduced?0:i*50,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});animations.push(a);return a.finished});
      await Promise.all(moving);if(stopped)return;
      stage.classList.add('assembled');
      await IslandVoice.guide(p.unit===1?'看！十顆合成一根十條。十個一，就是一個十。':'看！十根拼成一片百板。十個十，就是一百。');if(stopped)return;
      panel.querySelector('.fusion-equation').textContent=p.unit===1?'10 個一 ＝ 1 個十 ＝ 10':'10 個十 ＝ 1 個百 ＝ 100';
      next.textContent=p.unit===1?'🏠 送進十位屋':'🏠 送進百位屋';next.disabled=false;
      caption.textContent='合好了！點一下，送進新房間。';
      next.onclick=async()=>{if(next.disabled||stopped)return;next.disabled=true;panel.querySelectorAll('.fusion-steps span')[2].classList.add('current');caption.textContent='出發！數量沒有變，只是換了房間。';await IslandVoice.guide(p.unit===1?'送進十位屋！總共還是十顆，沒有變多，也沒有變少。':'送進百位屋！總共還是一百顆，沒有變多，也沒有變少。');if(stopped)return;const a=stage.animate([{transform:'translateY(0) scale(1)',opacity:1},{transform:'translateY(-45px) scale(.7)',opacity:0}],{duration:reduced?1:800,fill:'forwards'});animations.push(a);await a.finished;if(stopped)return;clean();finishPack(p,replay);};
    }catch(error){console.warn('Packing playback failed',error);if(!stopped){clean();tip('我們再試一次打包，積木都還在喔！')}}
  };
}
