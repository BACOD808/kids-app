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
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10);
function box(parent,color,x,y,z,w,h,d){
 piece(parent,cube,color,x,y,z).scale.set(w,h,d);
}
box(scene,0x86d65a,0,-.18,-50,220,.25,150);
box(scene,0x536483,0,-.05,-50,10,.1,150);
const sections=[];
for(let i=0;i<18;i++){
 const group=new T.Group();sections.push(group);scene.add(group);
 for(const sign of [-1,1]){
  box(group,0xfffbe6,sign*1.5,.012,0,.12,.02,3);
  box(group,0xff6554,sign*5,.07,0,.5,.15,6);
  box(group,0xfff6dc,sign*5,.08,1.5,.51,.16,3);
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
 scene.add(group);items.push({group,safe,at:30+19*i});
}
const finish=new T.Group();scene.add(finish);
for(let i=0;i<20;i++)for(let j=0;j<3;j++)box(finish,(i+j)%2?0xffffff:0x222336,i*.5-4.75,.026,j*.5,.5,.04,.5);
let car,mode='ready',distance=0,lane=0,score=0,elapsed=0,slow=0,message=0,last=0;
function steer(dir){if(mode==='go')lane=T.MathUtils.clamp(lane+dir,-1,1)}
document.querySelectorAll('footer button').forEach((button,i)=>button.onpointerdown=()=>steer(i?1:-1));
window.onkeydown=e=>{
 if(e.repeat)return;
 if(e.key==='ArrowLeft')steer(-1);
 if(e.key==='ArrowRight')steer(1);
 if(e.key==='Escape')pause.click();
};
function stop(){
 if(mode!=='go')return;find('p').textContent='별을 모으고 고깔을 피해요!';
 mode='paused';panel.hidden=false;note.textContent='';
 find('h1').textContent='잠깐 쉬어요';start.textContent='계속 달리기';
}
pause.onclick=stop;
document.onvisibilitychange=()=>{if(document.hidden)stop()};
start.onclick=()=>{
 if(mode!=='paused'){
  distance=lane=score=elapsed=slow=message=0;car.position.x=0;
  find('strong').textContent='⭐ 0';
  for(const item of items){
   item.group.visible=true;
   item.group.position.x=3*(Math.floor(Math.random()*3)-1);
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
  distance=Math.min(500,distance+dt*(slow>0?7:15+distance/65));
  car.position.x+=(lane*3-car.position.x)*(1-Math.exp(-12*dt));
  for(const {group,safe,at} of items){
   if(!group.visible||distance<at)continue;
   group.visible=false;
   if(Math.abs(group.position.x-car.position.x)>1.48)continue;
   if(safe){score++;find('strong').textContent='⭐ '+score;note.textContent='⭐ +1'}
   else{slow=1.4;note.textContent='천천히!'}
   message=.7;
  }
  find('progress').value=distance;
  if(distance>=500){
   mode='done';panel.hidden=false;note.textContent='';
   find('h1').textContent='🏁 500m 완주!';
   find('p').textContent='⭐ '+score+' / 16 · '+elapsed.toFixed(1)+'초';
   start.textContent='한 번 더!';
  }
 }
 finish.position.z=distance-500;
 sections.forEach((part,i)=>part.position.z=(distance+i*6)%108-96);
 for(const item of items){
  item.group.position.z=distance-item.at;
  if(item.safe)item.group.rotation.y=.55*Math.sin(now*.004);
 }
 car.rotation.y=preview?-.58:Math.PI+(car.position.x-lane*3)*.065;
 car.scale.setScalar(preview?1:.68);
 const extra=Math.max(0,1/camera.aspect-1);
 camera.position.set(preview?0:car.position.x*.45,preview?3.3:5.6,preview?8+extra*2:8+extra*3);
 camera.lookAt(preview?0:car.position.x*.77,preview?2.65:.25,preview?0:-5);
 renderer.render(scene,camera);
 requestAnimationFrame(frame);
}
new GLTFLoader().load('./car.glb',asset=>{
 car=asset.scene;scene.add(car);start.disabled=false;start.textContent='출발!';requestAnimationFrame(frame);
},undefined,()=>{start.textContent='다시 불러오기';start.disabled=false;start.onclick=()=>location.reload()});
