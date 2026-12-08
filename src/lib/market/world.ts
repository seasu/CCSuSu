import * as T from 'three';
import { siteUrl } from '../readingTime';
import { drawProjectSeal } from './projectSeal';

const TAU = Math.PI * 2;
const clamp = T.MathUtils.clamp;
const STOP = [
  { x:-2.6, z:5.45, y:1.72, mark:'璽', badge:'host', plate:'#213635', name:'SEASU WANG', color:'#ffbe84' },
  { x:-3.84,z:-3.28,y:1.75, mark:'潮', badge:'ocean', plate:'#163738', name:'OCEAN FLOW', color:'#90e4c9' },
  { x:-1.92,z:-3.28,y:1.75, mark:'衡', badge:'dre', plate:'#1d2b46', name:'DRE', color:'#abd0ff' },
  { x:0,    z:-3.28,y:1.75, mark:'算', badge:'cocoa', plate:'#442822', name:'COCOA MATH', color:'#ffbd75' },
  { x:1.92, z:-3.28,y:1.75, mark:'衣', badge:'lumi', plate:'#392c47', name:'LUMI', color:'#e8aff6' },
  { x:3.84, z:-3.28,y:1.75, mark:'覺', badge:'lazy', plate:'#2f3927', name:'LAZYOS', color:'#dbe98c' },
] as const;
type Hooks = { nearby: (i: number) => void; select: (i: number) => void; arrival: (i: number) => void; lost: () => void; };
export type MarketWorld = ReturnType<typeof createMarketWorld>;

export function createMarketWorld(stage: HTMLElement, hooks: Hooks, reduced: boolean) {
  let seed = 36014;
  const rnd = () => ((seed = Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const scene = new T.Scene();
  scene.background = new T.Color('#142e3d');
  scene.fog = new T.FogExp2('#203d4c', .031);
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  const canvas = renderer.domElement;
  const camera = new T.PerspectiveCamera(58,1,.045,85);
  camera.rotation.order = 'YXZ';
  const eye = 1.69;
  camera.position.set(.5,eye,9.45);
  let yaw=.30, pitch=.055;
  const keys = new Set<string>();
  const boxGeo = new T.BoxGeometry(1,1,1);
  const cylinder = new T.CylinderGeometry(1,1,1,12);
  const sphere = new T.SphereGeometry(1,24,16);
  const torus = new T.TorusGeometry(1,.014,6,48);
  const mat = (c: string, r=.9) => new T.MeshStandardMaterial({color:c, roughness:r});
  const wood=mat('#5e3526'), dark=mat('#31221e'), cedar=mat('#8f4b31'), gold=mat('#a06d38',.45);
  const blue=mat('#2e6264'), tile=mat('#244753'), stone=mat('#4e645f'), basalt=mat('#304948');
  const goldGlow=new T.MeshBasicMaterial({color:'#ffc474'});
  const softRed=new T.MeshStandardMaterial({color:'#975445',emissive:'#a6321c',emissiveIntensity:.17});
  function box(group:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number) {
    const m1 = new T.Mesh(boxGeo,m);
    m1.position.set(x,y,z);m1.scale.set(w,h,d);group.add(m1);return m1;
  }
  function mesh(group:T.Object3D,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number) {
    const item=new T.Mesh(geo,m);item.position.set(x,y,z);group.add(item);return item;
  }
  function group(x:number,y:number,z:number,parent:T.Object3D=scene) {
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function texture(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void) {
    const a = document.createElement('canvas');a.width=w;a.height=h;
    draw(a.getContext('2d')!);
    const tex = new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const glow = texture(128,128,g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    for(const [f,a] of [[0,.9],[.13,.6],[.32,.2],[.6,.045],[1,0]]) grad.addColorStop(f,`rgba(255,255,255,${a})`);
    g.fillStyle=grad;g.fillRect(0,0,128,128);
  });
  function halo(x:number,y:number,z:number,size:number,color:string,opacity:number,parent:T.Object3D=scene) {
    const s=new T.Sprite(new T.SpriteMaterial({ map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,fog:false }));
    s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s;
  }
  scene.add(new T.HemisphereLight('#c0e9ff','#594137',1.85));
  const moonLight=new T.DirectionalLight('#93d9ff',1.8);moonLight.position.set(-7,10,-9);scene.add(moonLight);
  const fill=new T.DirectionalLight('#f8b586',.67);fill.position.set(3,5,12);scene.add(fill);
  const moon = mesh(scene,sphere,new T.MeshBasicMaterial({color:'#cdeafa',fog:false}),-12,14,-35);moon.scale.setScalar(1.05);
  halo(-12,14,-34.6,12,'#7dcbea',.61);
  const starsGeo=new T.BufferGeometry(),starCoords=[];
  for(let i=0;i<190;i++) starCoords.push((rnd()-.5)*78,4+rnd()*27,-31-rnd()*21);
  starsGeo.setAttribute('position',new T.Float32BufferAttribute(starCoords,3));
  scene.add(new T.Points(starsGeo,new T.PointsMaterial({size:.13,map:glow,transparent:true,opacity:.86,color:'#d1efff',depthWrite:false,fog:false})));

  const paving = texture(512,512,g=>{
    g.fillStyle='#192b31';g.fillRect(0,0,512,512);
    for(let row=-1;row<9;row++)for(let col=-1;col<9;col++){
      const x=col*65+(row%2)*32+2,y=row*64+2,w=60,h=59,l=22+rnd()*11;
      g.beginPath();g.roundRect(x,y,w,h,7);g.fillStyle=`hsl(${185+rnd()*21} 17% ${l}%)`;g.fill();
      g.strokeStyle='#7d9a931d';g.stroke();
      for(let i=0;i<28;i++){g.fillStyle=i%2?'#0c182135':'#d4edcb16';g.fillRect(x+rnd()*(w-6),y+rnd()*(h-7),2+rnd()*5,1+rnd()*3);}
    }
  });
  paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(7,11);
  const floor=mesh(scene,new T.PlaneGeometry(50,70),new T.MeshStandardMaterial({map:paving,color:'#8e9eac',roughness:.68}),0,-.034,-12);
  floor.rotation.x=-Math.PI/2;
  const lanterns:{g:T.Group,light:T.PointLight|null,halo:T.Sprite,phase:number}[]=[];
  function lantern(parent:T.Object3D,x:number,y:number,z:number,s:number,lit=false) {
    const g=group(x,y,z,parent);g.userData.animated=true;
    box(g,dark,0,.29*s,0,.022*s,.27*s,.022*s);
    const paper=mesh(g,sphere,new T.MeshStandardMaterial({ color:'#b92517',emissive:'#ea3910',emissiveIntensity:1.05,roughness:.66 }),0,0,0);
    paper.scale.set(.23*s,.29*s,.23*s);
    const hoops=new T.InstancedMesh(torus,gold,7);
    const ribs=new T.InstancedMesh(torus,softRed,6);
    const rib=new T.Object3D();
    for(let i=-3;i<=3;i++){
      rib.position.set(0,.071*i*s,0);rib.rotation.set(Math.PI/2,0,0);
      rib.scale.setScalar(.233*s*Math.sqrt(1-(.071*i/.303)**2));rib.updateMatrix();hoops.setMatrixAt(i+3,rib.matrix);
    }
    for(let i=0;i<6;i++){
      rib.position.set(0,0,0);rib.rotation.set(0,i*TAU/12,0);
      rib.scale.set(.231*s,.291*s,.231*s);rib.updateMatrix();ribs.setMatrixAt(i,rib.matrix);
    }
    g.add(hoops,ribs);
    box(g,dark,0,-.275*s,0,.26*s,.047*s,.26*s);
    box(g,goldGlow,0,-.34*s,0,.036*s,.13*s,.036*s);
    const glowSprite=halo(0,0,.045,1.8*s,'#ff8038',.69,g);
    const light=lit?new T.PointLight('#ffc278',12*s,8.4,2):null;
    if(light){light.position.set(0,-.15,.3);g.add(light);}
    lanterns.push({g,light,halo:glowSprite,phase:rnd()*TAU});
  }
  function roof(parent:T.Object3D,w:number,d:number,y:number,curvature=.54) {
    const g=group(0,y,0,parent);
    const ridge=mesh(g,cylinder,tile,0,curvature*.78,0);ridge.rotation.z=Math.PI/2;ridge.scale.set(.13,w+.6,.13);
    const stride=.255, count=Math.ceil(w/stride);
    const tiles=new T.InstancedMesh(boxGeo,tile,count*2*5);
    const ends=new T.InstancedMesh(cylinder,blue,count*2);
    const tmp=new T.Object3D();let idx=0,idx2=0;
    for(let zSide of [-1,1])for(let row=0;row<5;row++)for(let i=0;i<count;i++){
      const f=(row+.5)/5,z=zSide*f*d/2;
      tmp.position.set(-w/2+(i+.5)*w/count, (1-f)**1.55*curvature+Math.pow(Math.abs((i+.5)/count*2-1),7)*f*.22, z);
      tmp.rotation.set(zSide*(.65-.66*f)*curvature,0,0);
      tmp.scale.set(w/count+.012,.065,d/9.6);tmp.updateMatrix();tiles.setMatrixAt(idx++,tmp.matrix);
      if(row===4){tmp.position.z+=zSide*d/20;tmp.rotation.set(Math.PI/2,0,0);tmp.scale.set(.098,.14,.098);tmp.updateMatrix();ends.setMatrixAt(idx2++,tmp.matrix);}
    }
    g.add(tiles,ends);
    box(g,cedar,0,-.085,d/2-.07,w+.12,.12,.13);
    box(g,cedar,0,-.085,-d/2+.07,w+.12,.12,.13);
  }
  const board=group(0,0,-3.62);
  for(const x of [-5.24,5.24]){
    box(board,stone,x,.14,0,.55,.28,.66);box(board,wood,x,2.13,0,.24,4,.32);
    box(board,cedar,x,3.55,.05,.36,.19,.5);
  }
  box(board,dark,0,1.79,-.055,10.43,2.74,.33);
  for(let i=0;i<21;i++) box(board,i%3===0?dark:wood,-4.97+.497*i,1.83,.07,.485,2.45,.16);
  for(const h of [.52,3.08,3.56])box(board,cedar,0,h,.22,10.59,.19,.25);
  roof(board,11.05,2.43,3.77);
  lantern(board,-4.7,3.25,.82,1.06,true);lantern(board,4.7,3.25,.82,1.06,true);

  function signLabel(main:string,sub:string,w:number,h:number,parent:T.Object3D,x:number,y:number,z:number) {
    const map=texture(768,192,g=>{
      const gradient=g.createLinearGradient(0,0,0,192);gradient.addColorStop(0,'#331f1f');gradient.addColorStop(1,'#592a24');g.fillStyle=gradient;g.fillRect(0,0,768,192);
      g.strokeStyle='#f1bc7b';g.lineWidth=3;g.strokeRect(10,12,748,168);g.strokeRect(19,21,730,150);
      g.textAlign='center';g.fillStyle='#ffd9a1';g.font='bold 70px "Noto Serif CJK TC","Songti TC",serif';g.fillText(main,384,102);
      g.font='bold 23px monospace';g.fillText(sub,384,150);
    });
    box(parent,dark,x,y,z-.045,w+.13,h+.12,.16);
    return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z+.041);
  }
  signLabel('作品布告欄','CCSUSU  /  THE NOTICEBOARD',4.7,.66,board,0,3.29,.51);
  const host=group(STOP[0].x,0,5.05);
  for(const x of [-1.11,1.11]) {box(host,stone,x,.11,0,.45,.23,.51);box(host,wood,x,1.38,0,.18,2.71,.26);}
  box(host,dark,0,1.69,.06,2.42,1.9,.22);
  roof(host,2.87,1.27,2.83,.36);
  signLabel('認識我','MEET  THE  MAKER',1.9,.43,host,0,2.78,.86);
  lantern(host,-1.28,2.45,.45,.8,true);

  const papers: T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[];
  for(const [i,s] of STOP.entries()){
    const w=i===0?1.55:1.54, h=i===0?1.69:2.04;
    const isHost=s.badge==='host';
    // The mesh and its texture have different aspect ratios. Correct the
    // portrait mark in texture coordinates so its frame stays round in 3D.
    const roundY=(w/384)/(h/512);
    const map=texture(384,512,g=>{
      const gr=g.createRadialGradient(207,150,20,207,235,310);gr.addColorStop(0,'#ffeab8');gr.addColorStop(1,'#c99369');g.fillStyle=gr;g.fillRect(0,0,384,512);
      for(let n=0;n<2200;n++){g.fillStyle=n%2?'#733d2e14':'#fff6d937';g.fillRect(rnd()*384,rnd()*512,2+rnd()*10,.8+rnd());}
      g.strokeStyle='#733f31';g.lineWidth=4;g.strokeRect(16,17,352,477);
      g.lineWidth=1.5;g.strokeRect(23,24,338,463);
      g.fillStyle=s.plate;g.fillRect(41,96,302,258);
      const rg=g.createRadialGradient(191,222,12,191,224,166);rg.addColorStop(0,s.color+'66');rg.addColorStop(1,s.color+'00');g.fillStyle=rg;g.fillRect(41,96,302,258);
      if(s.badge==='host'){
        g.strokeStyle=s.color;g.lineWidth=1.4;
        g.setLineDash([2,8]);g.beginPath();g.ellipse(192,226,99,99*roundY,0,0,TAU);g.stroke();g.setLineDash([]);
      }else{
        drawProjectSeal(g,s.badge,s.mark,s.color,roundY);
      }
      g.textAlign='center';
      g.fillStyle='#642e23';g.font='bold 23px monospace';g.fillText('CCSUSU   /   '+String(i).padStart(2,'0'),192,68);
      g.font='bold 27px Georgia,serif';g.fillText(s.name,192,410,310);
      g.fillRect(161,438,62,3);
    });
    if(isHost){
      const seal=new Image();
      seal.onload=()=>{
        const ink=map.image.getContext('2d');
        const sealWidth=188,sealHeight=sealWidth*roundY;
        ink.drawImage(seal,192-sealWidth/2,226-sealHeight/2,sealWidth,sealHeight);
        map.needsUpdate=true;
      };
      seal.onerror=()=>{
        const ink=map.image.getContext('2d');
        ink.save();
        ink.fillStyle=s.color;ink.textAlign='center';ink.textBaseline='middle';
        ink.font='bold 100px "Noto Serif CJK TC","Songti TC",serif';
        ink.fillText(s.mark,192,226);ink.restore();
        map.needsUpdate=true;
      };
      seal.src=siteUrl('/seals/xi-market-round.svg');
    }
    const paper=mesh(scene,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),s.x,s.y,s.z+.04);
    paper.userData.stop=i;paper.rotation.z=i===0?-.015:(i%2===0?.019:-.017);papers.push(paper);
    const pin=mesh(scene,sphere,gold,s.x,s.y+h/2-.12,s.z+.09);pin.scale.setScalar(.033);
  }

  // Distinct rooflines and warm shop fronts frame the walkable street.
  for(const side of [-1,1])for(const [i,z] of [8.5,3.8,-1.1,-7,-12.7,-18.3].entries()){
    const g=group(side*(6.3+i*.18),0,z);g.rotation.y=side*-Math.PI/2;
    const w=4.0+rnd()*.8,h=2.85+rnd()*.9;
    box(g,basalt,0,.14,0,w,.28,2.7);box(g,i%2?wood:dark,0,1.87,-.24,w,h,2.25);
    for(const x of [-w*.43,w*.43])box(g,cedar,x,h/2,1.05,.18,h,.21);
    for(let j=0;j<3;j++){
      const x=(j-1)*.84;box(g,goldGlow,x,1.65,.92,.68,.79,.045);
      for(let k=0;k<5;k++) box(g,dark,x+(k-2)*.131,1.65,.98,.035,.82,.045);
      box(g,dark,x,1.66,1.011,.71,.045,.045);
    }
    roof(g,w+.55,3.15,h+.09,.64);
    lantern(g,-w*.36,h-.32,1.64,.74,i===0);
    if(i<3)for(let j=0;j<3;j++){
      const c=mesh(g,cylinder,j%2?cedar:blue,w*.39+j*.032,.23+j*.16,1.36);c.scale.set(.22-.035*j,.25,.22-.035*j);
    }
  }
  // Low lantern strings give visible depth cues as the visitor walks beneath them.
  for (const [line,z] of [2.15,-.8].entries()){
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(-5.4,4.66,z),new T.Vector3(0,3.38,z+.14),new T.Vector3(5.4,4.66,z+.1));
    mesh(scene,new T.TubeGeometry(curve,24,.018,4,false),dark,0,0,0);
    for(let i=1;i<6;i++){
      const v=curve.getPoint(i/6);
      lantern(scene,v.x,v.y-.36,v.z,line===0?.69:.48,false);
    }
  }
  // Light mirrored in the wet lane, and a mesh of drifting sparks.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const s=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glow,color:i%2?'#e18150':'#d65e2d',blending:T.AdditiveBlending,transparent:true,opacity:.31,depthWrite:false}),side*(3.6+rnd()),-.009,7.9-i*3.7);
    s.rotation.x=-Math.PI/2;s.scale.set(2.45,4.6,1);
  }
  const sparksGeo=new T.BufferGeometry(), sparks=new Float32Array(210), baseline=new Float32Array(210);
  for(let i=0;i<baseline.length;i+=3){baseline[i]=(rnd()-.5)*12;baseline[i+1]=.48+rnd()*4;baseline[i+2]=-12+rnd()*24;}
  sparks.set(baseline);sparksGeo.setAttribute('position',new T.BufferAttribute(sparks,3));
  scene.add(new T.Points(sparksGeo,new T.PointsMaterial({map:glow,transparent:true,opacity:.73,size:.16,color:'#ffc468',depthWrite:false,blending:T.AdditiveBlending})));

  // Batch fixed timber, walls, and window lattices. Roof tiles are already instanced.
  scene.updateMatrixWorld(true);
  const batches=new Map<T.Material,T.Mesh[]>();
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o.geometry!==boxGeo||Array.isArray(o.material)||o.parent?.userData.animated)return;
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material)!.push(o);
  });
  for(const [material,items] of batches){
    const instance=new T.InstancedMesh(boxGeo,material,items.length);
    items.forEach((item,i)=>{instance.setMatrixAt(i,item.matrixWorld);item.removeFromParent();});
    scene.add(instance);
  }

  let running=false, raf=0, prev=0, near=-1, flight:{i:number;time:number;duration:number;start:T.Vector3;target:T.Vector3;yaw:number;pitch:number}|null=null;
  let drag:{id:number;x:number;y:number;len:number}|null=null;
  let paused=false;
  const raycaster=new T.Raycaster(), ndc=new T.Vector2();
  function render(){camera.rotation.set(pitch,yaw,0,'YXZ');renderer.render(scene,camera);}
  function resize(){
    const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,w<680?1.25:1.55));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=w<h?69:55;camera.updateProjectionMatrix();
    if(running)render();
  }
  function updateNear(){
    const facingX=-Math.sin(yaw), facingZ=-Math.cos(yaw);
    let n=-1,min=3.28;
    for(const [i,s] of STOP.entries()){
      const dx=s.x-camera.position.x,dz=s.z-camera.position.z,d=Math.hypot(dx,dz);
      if(d<min && dx*facingX+dz*facingZ>d*.47){min=d;n=i;}
    }
    if(n!==near){near=n;hooks.nearby(n);}
  }
  function frame(now:number){
    if(!running)return;
    raf=requestAnimationFrame(frame);
    if(now-prev<16.5)return;
    const dt=Math.min(.09,Math.max(0,(now-prev)/1000));prev=now;
    if(flight){
      const f=flight;
      f.time+=dt;
      const s=Math.min(1,f.time/f.duration), e=s*s*(3-2*s);
      camera.position.lerpVectors(f.start,f.target,e);
      const off=(((-f.yaw+Math.PI)%TAU+TAU)%TAU)-Math.PI;
      yaw=f.yaw+off*e;pitch=f.pitch*(1-e);
      if(s===1){flight=null;updateNear();hooks.arrival(f.i);}
    } else if(!paused){
      const f=(+(keys.has('w')||keys.has('arrowup')))- (+(keys.has('s')||keys.has('arrowdown')));
      const strafe=+keys.has('d')- +keys.has('a');
      yaw+=(+(keys.has('arrowleft')||keys.has('q'))- +(keys.has('arrowright')||keys.has('e')))*1.5*dt;
      if(f||strafe){
        const delta=3.2*dt/(f&&strafe?Math.SQRT2:1);
        let x=clamp(camera.position.x+(-Math.sin(yaw)*f+Math.cos(yaw)*strafe)*delta,-4.88,4.88);
        let z=clamp(camera.position.z+(-Math.cos(yaw)*f-Math.sin(yaw)*strafe)*delta,-1.37,10.65);
        if(x>-3.91&&x<-1.34&&z>4.7&&z<5.83){
          if(camera.position.z>=5.83||camera.position.z<=4.7)z=camera.position.z;else x=camera.position.x;
        }
        camera.position.set(x,eye+(reduced?0:Math.sin(now*.012)*.026),z);
      } else camera.position.y+=(eye-camera.position.y)*.23;
    }
    if(!reduced) {
      for(const a of lanterns){
        const w=Math.sin(now*.0019+a.phase);
        a.g.rotation.z=w*.045;
        if(a.light)a.light.intensity=11.4+w*.95;
        a.halo.material.opacity=.63+w*.11;
      }
      for(let i=0;i<sparks.length;i+=3){
        sparks[i]=baseline[i]+Math.sin(now*.00046+i)*.38;
        sparks[i+1]=baseline[i+1]+Math.sin(now*.00058+i*2)*.25;
        sparks[i+2]=baseline[i+2]+Math.cos(now*.00053+i)*.23;
      }
      sparksGeo.attributes.position.needsUpdate=true;
    }
    updateNear();render();
  }
  function go(i:number){
    const s=STOP[i];if(!s)return;
    keys.clear();
    const pos=new T.Vector3(s.x,eye,s.z+(i===0?2.12:2.08));
    if(reduced){camera.position.copy(pos);yaw=0;pitch=0;updateNear();render();hooks.arrival(i);return;}
    const start=camera.position.clone();
    // Keep the animated shortcut on the pedestrian side of the entrance board.
    if(start.z>5.66 && start.x<-1.25 && i!==0)start.x=-1.25;
    yaw=((yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;
    flight={i,time:0,duration:clamp(start.distanceTo(pos)*.15,.46,1.62),start,target:pos,yaw,pitch};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(paused||e.button!==0)return;flight=null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,len:0};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.len+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
    yaw-=dx*.0042;pitch=clamp(pitch-dy*.0037,-.78,.71);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const tap=drag.len<9;drag=null;if(!tap)return;
    const rect=canvas.getBoundingClientRect();ndc.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
    raycaster.setFromCamera(ndc,camera);
    const hit=raycaster.intersectObjects(papers)[0];if(hit){const i=hit.object.userData.stop;if(hit.distance<3.45)hooks.select(i);else go(i);}
  });
  canvas.addEventListener('pointercancel',()=>drag=null);
  canvas.addEventListener('webglcontextlost',evt=>{evt.preventDefault();stop();canvas.remove();hooks.lost();});
  const observer=new ResizeObserver(resize);observer.observe(stage);
  stage.appendChild(canvas);
  function stop(){running=false;cancelAnimationFrame(raf);keys.clear();flight=null;drag=null;}
  return {
    go, keys,
    pause(value:boolean){paused=value;keys.clear();if(value)flight=null;},
    start(){if(running)return;running=true;resize();prev=performance.now();updateNear();raf=requestAnimationFrame(frame);},
    stop,
  };
}
