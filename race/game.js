import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
const find=s=>document.querySelector(s);
const panel=find('section'),start=find('#start'),pause=find('#pause'),note=find('#note');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.1,155);
scene.background=new T.Color(0x92ddff);
scene.fog=new T.Fog(0xade7ff,40,110);
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
document.body.append(renderer.domElement);
function resize(){
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
}
resize();window.onresize=resize;
scene.add(new T.HemisphereLight(0xfffaff,0xffdec9,1.7));
const sun=new T.DirectionalLight(0xfff4da,2.3);
sun.position.set(5,9,5);scene.add(sun);
function piece(parent,geometry,color,x,y,z){
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color}));
 mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
const driver=new T.Scene();
driver.add(new T.HemisphereLight(0xffffff,0xffe2cd,2));
const keyLight=sun.clone();
keyLight.position.set(4,7,-6);
driver.add(keyLight,sun.clone());
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10);
function box(parent,color,x,y,z,w,h,d){
 piece(parent,cube,color,x,y,z).scale.set(w,h,d);
}
box(scene,0x86d65a,0,-.18,-50,300,.25,300);
const lap=250,radius=lap/(2*Math.PI);
const road=new T.RingGeometry(radius-5,radius+5,192);
road.rotateX(-Math.PI/2);
piece(scene,road,0x535779,radius,0,0);
function place(group,z,x=0){
 const angle=z/radius;
 group.position.z=(radius-x)*Math.sin(angle);
 group.position.x=radius-(radius-x)*Math.cos(angle);
 group.rotation.y=angle;
}
let view='follow',orbit=0,drag=null;
const surface=renderer.domElement;
function setView(next){
 view=next;drag=null;
 orbit=next==='front'?Math.PI:0;
 document.querySelectorAll('[data-view]').forEach(button=>{
  button.setAttribute('aria-pressed',button.dataset.view===view);
 });
}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>setView(button.dataset.view));
surface.onpointerdown=e=>{
 if(view!=='orbit')return;
 surface.setPointerCapture(e.pointerId);
 drag={x:e.clientX,angle:orbit};
};
surface.onpointermove=e=>{
 if(drag)orbit=drag.angle+(drag.x-e.clientX)*Math.PI*2/innerWidth;
};
surface.onpointerup=surface.onpointercancel=()=>{drag=null};
setView('follow');
const racers=[];
const wheel=new T.CylinderGeometry(.29,.29,.24,12);
for(const [index,color] of [0x8e48ed,0xff7939,0x00bed1].entries()){
 const kart=new T.Group();
 box(kart,color,0,.49,0,1.32,.5,1.65);
 box(kart,0xffeb95,0,.73,.75,1.62,.12,.28);
 piece(kart,ball,color,0,1.09,0).scale.set(.49,.49,.49);
 piece(kart,ball,0xffed90,0,1.12,0).scale.set(.5,.075,.5);
 for(const side of [-1,1]){
  for(const end of [-1,1])piece(kart,wheel,0x242137,side*.68,.31,end*.53).rotation.z=Math.PI/2;
  piece(kart,ball,0xff3950,side*.43,.5,.83).scale.set(.16,.09,.05);
 }
 scene.add(kart);
 racers.push({kart,index,meters:0});
}
const levels=[11,18,25];
let level=1,boost=0,energy=0,rank=4,speed=0;
const turbo=find('#turbo');
function setSpeed(value){
 level=Math.max(0,Math.min(2,value));
 find('#pace').textContent=['느리게','보통','빠르게'][level];
}
find('#minus').onclick=()=>setSpeed(level-1);
find('#plus').onclick=()=>setSpeed(level+1);
function fire(){
 if(mode==='go'&&energy>=3){
  boost=2.6;slow=0;energy=0;message=1;note.textContent='⚡ 부스터!';
 }
}
turbo.onclick=fire;
function updateRace(dt){
 speed=levels[level]*(boost>0?1.65:slow>0?.48:1);
 distance=Math.min(500,distance+dt*speed);
 rank=1;
 for(const racer of racers){
  const i=racer.index;
  racer.meters+=dt*(15.6+i*1.85+Math.sin(elapsed+i));
  if(racer.meters>distance)rank++;
 }
}
const sections=[];
for(let i=0;i<42;i++){
 const group=new T.Group();sections.push(group);scene.add(group);
 for(const sign of [-1,1]){
  box(group,0xfffbe6,sign*1.5,.012,0,.12,.02,3);
  box(group,0xff6554,sign*5,.07,0,.5,.15,6);
  box(group,0xfff6dc,sign*5,.08,1.5,.51,.16,3);
    if(i%4===0){
   box(group,0xffffff,sign*5.65,2,0,.09,4,.09);
   box(group,sign>0?0xff4868:0x824bea,sign*6.32,3.55,0,1.35,.88,.09);
   piece(group,ball,0xffeb58,sign*6.32,3.55,.08).scale.set(.26,.26,.04);
  }
  const x=sign*(7+i%4);
  box(group,0x975637,x,1,0,.55,2,.55);
  piece(group,ball,[0x36a76e,0x82be37,0x1f9878][i%3],x,3,0).scale.set(1.65,2+i%3,1.65);
  if(i%3===0)piece(group,ball,0x55b794,x*3,0,0).scale.set(10,8+i%8,9);
 }
}
const shape=new T.Shape();
for(let i=0;i<10;i++){
 const a=i*Math.PI/5,r=i%2?.39:.8;
 shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
}
shape.closePath();
const star=new T.ExtrudeGeometry(shape,{depth:.2,bevelThickness:.06,bevelSize:.06,bevelSegments:2});
const items=[];
for(let i=0;i<24;i++){
 const group=new T.Group(),safe=i%3!==2;
 if(safe)piece(group,star,0xffc600,0,1.15,0);
 else{
  piece(group,new T.ConeGeometry(.78,1.75,24),0xff480c,0,.875,0);
  piece(group,new T.CylinderGeometry(.32,.44,.26,24),0xffffff,0,.91,0);
  box(group,0xff550a,0,.09,0,1.6,.18,1.6);
 }
 scene.add(group);items.push({group,safe,at:15+20*i});
}
const finish=new T.Group();scene.add(finish);
for(let i=0;i<20;i++)for(let j=0;j<3;j++)box(finish,(i+j)%2?0xffffff:0x222336,i*.5-4.75,.026,j*.5,.5,.04,.5);
let car,mode='ready',distance=0,lane=0,score=0,elapsed=0,slow=0,message=0,last=0;
function steer(dir){if(mode==='go')lane=T.MathUtils.clamp(lane+dir,-1,1)}
document.querySelectorAll('footer button').forEach((button,i)=>button.onpointerdown=()=>steer(i?1:-1));
window.onkeydown=e=>{
  if(e.repeat)return;
 if(e.key==='ArrowUp')setSpeed(level+1);
 if(e.key==='ArrowDown')setSpeed(level-1);
 if(e.code==='Space'){e.preventDefault();fire()}
 if(e.key==='ArrowLeft')steer(-1);
 if(e.key==='ArrowRight')steer(1);
 if(e.key==='Escape')pause.click();
};
function stop(){
 if(mode!=='go')return;find('p').textContent='별 3개를 모아 부스터를 써요!';
 mode='paused';panel.hidden=false;note.textContent='';
 find('h1').textContent='잠깐 쉬어요';start.textContent='계속 달리기';
}
pause.onclick=stop;
document.onvisibilitychange=()=>{if(document.hidden)stop()};
start.onclick=()=>{
 if(mode!=='paused'){
  racers.forEach(r=>r.meters=6+r.index*3);boost=energy=0;distance=lane=score=elapsed=slow=message=0;car.position.x=0;
  find('strong').textContent='⭐ 0';
  for(const item of items){
   item.group.visible=true;
   item.track=3*(Math.floor(Math.random()*3)-1);
  }
 }
 mode='go';panel.hidden=true;last=performance.now();
};
function frame(now){
 const dt=Math.min(.08,(now-last)/1000);last=now;
 const preview=mode==='ready';
 if(mode==='go'){
  elapsed+=dt;slow-=dt;message-=dt;
  if(message<=0)note.textContent='';
  boost-=dt;updateRace(dt);
  car.position.x+=(lane*3-car.position.x)*(1-Math.exp(-12*dt));
  for(const {group,safe,at,track} of items){
   if(!group.visible||distance<at)continue;
   group.visible=false;
   if(Math.abs(track-car.position.x)>1.48)continue;
   if(safe){energy=Math.min(3,energy+1);score++;find('strong').textContent='⭐ '+score;note.textContent='⭐ +1'}
   else if(boost<=0){slow=1.4;note.textContent='천천히!'}
   message=.7;
  }
  find('progress').value=distance;
  if(distance>=500){
   mode='done';panel.hidden=false;note.textContent='';
   find('h1').textContent='🏁 두 바퀴 완주!';
   find('p').textContent=rank+'등 · ⭐ '+score+' / 16 · '+elapsed.toFixed(1)+'초';
   start.textContent='한 번 더!';
  }
 }
  place(finish,distance-500);
 for(const racer of racers){
  const z=distance-racer.meters;
  racer.kart.visible=!preview&&Math.abs(z)<115&&!(Math.abs(z)<2.6&&Math.abs((racer.index-1)*3-car.position.x)<1.6);
  place(racer.kart,z,(racer.index-1)*3);
  racer.kart.scale.setScalar(.85);
 }
 find('#rank').textContent=preview?'2바퀴 · 500 m':Math.min(2,1+Math.floor(distance/lap))+'/2 · '+rank+'등 · '+Math.round(speed*3.6)+' km/h';
 turbo.disabled=mode!=='go'||energy<3;
 turbo.textContent=boost>0&&mode==='go'?'⚡ 가속 중':'⚡ 부스터 '+energy+'/3';
 sections.forEach((part,i)=>place(part,distance+i*lap/42));
 for(const item of items){
  place(item.group,distance-item.at,item.track||0);item.group.visible=!preview&&item.at>distance&&item.at-distance<lap;
  if(item.safe)item.group.rotation.y=.55*Math.sin(now*.004);
 }
 car.rotation.y=preview?(view==="follow"?-.58:0):Math.PI+(car.position.x-lane*3)*.065;
 car.scale.setScalar(preview?1:.68);
 const extra=Math.max(0,1/camera.aspect-1);
  if(view==='orbit'&&!drag)orbit+=dt*.65;
 if(view!=='follow'){
  const angle=orbit+(preview?Math.PI:0);
  const range=(preview?7:5.6)+extra*2.5;
  camera.position.set(car.position.x+Math.sin(angle)*range,preview?3.7:2.9,Math.cos(angle)*range);
  camera.lookAt(car.position.x,preview?2.35:1.55,0);
 }else{
 camera.position.set(preview?0:car.position.x*.45,preview?3.3:5.6,preview?8+extra*2:8+extra*3);
 camera.lookAt(preview?0:car.position.x*.77,preview?2.65:.25,preview?0:-5);}
 camera.zoom=boost>0&&mode==="go"?.9:1;camera.updateProjectionMatrix();renderer.render(scene,camera);renderer.autoClear=false;renderer.clearDepth();renderer.render(driver,camera);renderer.autoClear=true;
 requestAnimationFrame(frame);
}
new GLTFLoader().load('./car.glb',asset=>{
 car=asset.scene;driver.add(car);start.disabled=false;start.textContent='출발!';requestAnimationFrame(frame);
},undefined,()=>{start.textContent='다시 불러오기';start.disabled=false;start.onclick=()=>location.reload()});
