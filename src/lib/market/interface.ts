import type { MarketWorld } from './world';

const MOVE = new Set(['w','a','s','d','q','e','arrowup','arrowleft','arrowdown','arrowright']);
export function attachMarket(root: HTMLElement) {
  const get = <T extends HTMLElement>(s:string) => root.querySelector<T>(s)!;
  const btn = get<HTMLButtonElement>('[data-market-launch]');
  const dialog = get<HTMLDialogElement>('[data-market-dialog]');
  if (!dialog?.showModal) return;
  const exit=get<HTMLButtonElement>('[data-market-close]'), stage=get('[data-stage]'), hint=get('[data-hint]');
  const nearBtn=get<HTMLButtonElement>('[data-near]'), cross=get('[data-crosshair]'), controls=get('[data-controls]');
  const overlay=get('[data-overlay]'), progress=get('[data-progress]');
  const cards=[...root.querySelectorAll<HTMLElement>('[data-stop-card]')], stopBtns=[...root.querySelectorAll<HTMLButtonElement>('[data-stop]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch=()=>matchMedia('(pointer: coarse), (max-width: 720px)').matches;
  let world:MarketWorld|null=null, worldTask:Promise<void>|null=null, active=-1, near=-1, oldFocus:HTMLElement|null=null;
  let animated=false;
  const seen = new Set<number>();
  const params=new URLSearchParams(location.search);
  let autoHost=params.get('stop')==='host';
  const howTo=()=>isTouch()?'方向鍵走路，拖曳畫面轉頭；也可從下方地圖選一站。':'WASD 走路 · 拖曳或方向鍵轉頭 · F 揭榜，也可直接點告示。';
  function fallback(){
    animated=false;
    world?.stop();world=null;
    controls.hidden=cross.hidden=nearBtn.hidden=true;
    dialog.dataset.mode='map';
    hint.textContent='這個瀏覽器無法開啟 3D。你仍可用下方地圖揭榜。';
  }
  function announce(i:number) {
    near=i;
    nearBtn.hidden=i<0||active>=0||!animated;
    nearBtn.classList.toggle("fps-near-host",i===0);
    if(i>=0) nearBtn.textContent=(i===0?'認識 Seasu':`揭榜：${stopBtns[i].textContent?.trim().slice(2).trim()}`)+(isTouch()?'':'  [F]');
  }
  function reveal(i:number) {
    if(!dialog.open||!cards[i])return;
    if(active<0) oldFocus=document.activeElement as HTMLElement;
    cards.forEach((c,j)=>c.hidden=i!==j);
    stopBtns.forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
    seen.add(i);
    stopBtns[i].classList.add('is-visited');
    progress.textContent=`已揭榜 ${seen.size} / ${cards.length}`;
    active=i;overlay.hidden=false;nearBtn.hidden=controls.hidden=cross.hidden=true;
    world?.pause(true);
    cards[i].querySelector<HTMLElement>('[data-card-close]')?.focus({preventScroll:true});
  }
  function closeCard(restore=true) {
    if(active<0)return;
    cards[active].hidden=overlay.hidden=true;active=-1;
    world?.pause(false);
    controls.hidden=cross.hidden=!animated;
    announce(near);
    if(restore&&dialog.open){
      const focus=oldFocus?.isConnected&&!oldFocus.closest('[hidden]') ? oldFocus : (near>=0&&animated?nearBtn:exit);
      focus.focus({preventScroll:true});
    }
  }
  function select(i:number){
    if(active>=0)closeCard(false);
    if(animated&&world)world.go(i);
    else reveal(i);
  }
  async function enter() {
    if(dialog.open)return;
    dialog.showModal();exit.focus({preventScroll:true});
    if(world){
      animated=true;controls.hidden=cross.hidden=false;hint.textContent=howTo();world.start();return;
    }
    if(worldTask){await worldTask;if(dialog.open&&world){(world as MarketWorld).start();}return;}
    if(dialog.dataset.mode==='map')return;
    worldTask=(async()=>{
      try{
        const { createMarketWorld }=await import('./world');
        if(!dialog.open)return;
        world=createMarketWorld(stage,{nearby:announce,select:reveal,arrival:reveal,lost:fallback},reduced);
        animated=true;dialog.dataset.mode='3d';
        controls.hidden=cross.hidden=false;hint.textContent=howTo();world.start();
        if(autoHost){autoHost=false;world.go(0);}
      }catch{
        fallback();
        if(autoHost){autoHost=false;reveal(0);}
      }finally{ worldTask=null; }
    })();
    await worldTask;
  }
  btn.hidden=false;btn.addEventListener('click',enter);
  exit.addEventListener('click',()=>dialog.close());
  stopBtns.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  cards.forEach(c=>c.querySelector('[data-card-close]')?.addEventListener('click',()=>closeCard()));
  nearBtn.addEventListener('click',()=>{if(near>=0)reveal(near);});
  dialog.addEventListener('cancel',e=>{if(active>=0){e.preventDefault();closeCard();}});
  dialog.addEventListener('close',()=>{
    closeCard(false);world?.stop();
    btn.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown',(e:KeyboardEvent)=>{
    if(!world||active>=0||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(k==='f'&&near>=0){e.preventDefault();reveal(near);return;}
    if(!MOVE.has(k))return;
    e.preventDefault();world.keys.add(k);
  });
  window.addEventListener('keyup',e=>world?.keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>world?.keys.clear());
  document.addEventListener('visibilitychange',()=>{
    if(!dialog.open)return;
    if(document.hidden)world?.stop();
    else world?.start();
  });
  for(const b of controls.querySelectorAll<HTMLButtonElement>('[data-move]')){
    const k=b.dataset.move!;
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); b.setPointerCapture(e.pointerId);world?.keys.add(k); });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>world?.keys.delete(k));
  }
  if(params.get('market')==='3d')enter();
}
