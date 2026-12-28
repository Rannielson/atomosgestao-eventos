import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

window.buildOffice=function(surface){
 const renderer=new T.WebGLRenderer({canvas:surface,antialias:false,alpha:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.BasicShadowMap
 renderer.setPixelRatio(.8)
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 scene.add(new T.HemisphereLight(0xffffff,0xdce2f3,1.87))
 const sun=new T.DirectionalLight(0xfff6e9,2.25)
 sun.position.set(-6,15,9)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:45})
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.normalBias=.012
 sun.shadow.bias=-.0002
 sun.shadow.radius=3
 scene.add(sun)
 const root=new T.Group()
 scene.add(root)
 const white=0xf9f9f7,black=0x22262a,metal=0x656c70,teal=0x188789,gray=0xaeb4b7
 const mats=new Map()
 function material(color){
  if(color.isMaterial)return color
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.73}))
  return mats.get(color)
 }
 function texture(draw){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
 }
 const wood=new T.MeshStandardMaterial({map:texture(g=>{
  g.fillStyle='#b18761';g.fillRect(0,0,512,256)
  for(let i=0;i<2600;i++){
   const y=Math.random()*256,x=Math.random()*650-200
   g.strokeStyle=Math.random()>.55?'#46260f38':'#efc29326'
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+80,y+Math.sin(y*.11)*6,x+170,y-3,x+Math.random()*490,y+2);g.stroke()
  }
 })})
 const glass=new T.MeshStandardMaterial({color:0x77dbe3,transparent:true,opacity:.19,depthWrite:false})
 const screen=new T.MeshBasicMaterial({map:texture(g=>{
  g.fillStyle='#edf8fa';g.fillRect(0,0,512,256)
  g.fillStyle='#153849';g.fillRect(0,0,85,256)
  for(let i=0;i<7;i++){
   g.fillStyle='#08aec1';g.fillRect(117+i*30,200-(i*41)%144,20,25+(i*41)%144)
   g.fillStyle='#9eacb8';g.fillRect(355,37+i*30,115,10)
  }
 })})
 const shade=new T.MeshBasicMaterial({map:texture(g=>{
  g.scale(2,1)
  const gradient=g.createRadialGradient(128,128,0,128,128,128)
  gradient.addColorStop(0,'#15142099');gradient.addColorStop(1,'#15142000')
  g.fillStyle=gradient;g.fillRect(0,0,256,256)
 }),transparent:true,depthWrite:false})
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,6,5),rod=new T.CylinderGeometry(.5,.5,1,8)
 function mesh(parent,geo,color,x,y,z,w,h,d){
  const obj=new T.Mesh(geo,material(color))
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  obj.castShadow=!obj.material.transparent
  obj.receiveShadow=true
  parent.add(obj)
  return obj
 }
 function group(parent,x=0,y=0,z=0){
  const obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function box(p,color,x,y,z,w,h,d,r=0){
  return mesh(p,cube,color,x,y,z,w,h,d)
 }
 function oval(p,color,x,y,z,w,h,d){return mesh(p,ball,color,x,y,z,w,h,d)}
 function cylinder(p,color,x,y,z,w,h){return mesh(p,rod,color,x,y,z,w,h,w)}
 function shadow(p,x,z,w,d){
  const o=mesh(p,new T.PlaneGeometry(w,d),shade,x,.012,z,1,1,1)
  o.rotation.x=-Math.PI/2
 }
 function plant(p,x,z){
  shadow(p,x,z,1.1,1.1)
  cylinder(p,white,x,.23,z,.43,.46)
  cylinder(p,0x432e25,x,.465,z,.39,.02)
  for(let i=0;i<17;i++){
   const leaf=group(p,x,.42,z)
   leaf.rotation.y=i*2.4
   oval(leaf,[0x29714c,0x669744,0x89b653][i%3],.14,.29+i%4*.07,0,.16,.79,.115).rotation.z=-.3-i%4*.15
  }
 }
 function chair(p,x,z,angle=0,color=black){
  const base=group(p,x,0,z);base.rotation.y=angle
  shadow(base,0,0,1.25,1.25)
  cylinder(base,metal,0,.25,0,.078,.42)
  for(let i=0;i<5;i++){
   const foot=group(base);foot.rotation.y=i*1.257
   box(foot,black,.16,.11,0,.34,.05,.055)
   oval(foot,black,.315,.06,0,.11,.11,.08)
  }
  box(base,color,0,.48,0,.6,.13,.54,.06)
  box(base,color,0,.81,-.25,.55,.68,.115,.052).rotation.x=-.12
  for(const side of [-1,1]){
   box(base,black,side*.31,.59,0,.04,.29,.04)
   box(base,black,side*.31,.73,0,.064,.055,.34)
  }
 }
 function desk(p,x,z){
  const unit=group(p,x,0,z)
  shadow(unit,0,0,2.8,1.8)
  box(unit,wood,0,.765,0,1.94,.09,.87,.018)
  for(const side of [-1,1])box(unit,black,side*.86,.36,0,.065,.72,.74)
  box(unit,black,0,.835,.14,.38,.04,.22)
  box(unit,metal,0,1,.14,.08,.32,.05)
  box(unit,black,0,1.19,.14,.84,.52,.055,.02)
  box(unit,screen,0,1.19,.171,.78,.45,.009)
  box(unit,screen,0,1.19,.109,.78,.45,.009)
  box(unit,black,0,.824,-.25,.56,.03,.19)
  for(let i=0;i<4;i++)box(unit,gray,0,.842,-.32+i*.043,.52,.006,.014)
  oval(unit,black,.39,.84,-.24,.091,.055,.135)
  box(unit,teal,-.64,.83,.04,.36,.042,.42)
  box(unit,white,-.63,.86,.04,.33,.024,.39)
  cylinder(unit,white,.71,.9,.12,.14,.18)
  cylinder(unit,0x412413,.71,.994,.12,.12,.012)
 }
 function shelves(p,x){
  const rack=group(p,x,0,-1.82)
  shadow(rack,0,.08,2.3,1.05)
  box(rack,black,0,.92,-.21,1.47,1.84,.05)
  for(const side of [-1,1])box(rack,metal,side*.73,.92,0,.05,1.84,.46)
  for(let j=0;j<5;j++)box(rack,metal,0,.46*j+.025,0,1.5,.05,.47)
  for(let j=0;j<4;j++){
   for(let k=0;k<5+j%2*4;k++){
    const x=-.61+k*.125
    box(rack,[white,teal,black,gray][(j+k)%4],x,.236+.46*j,0,.115,.34,.32)
    box(rack,white,x,.27+.46*j,.165,.069,.11,.01)
   }
  }
 }
 function sofa(p,x,z){
  shadow(p,x,z,2.7,1.25)
  box(p,0x12655d,x,.32,z,2,.46,.74,.09)
  box(p,teal,x,.68,z-.31,2,.68,.19,.07)
  for(const side of [-1,1]){
   box(p,0x47a99e,x+side*.44,.56,z+.05,.86,.16,.62,.05)
   box(p,teal,x+side*.94,.55,z,.16,.42,.78,.055)
  }
 }
 function person(p,i,k){
  const body=group(p)
  const skin=[0xf1ad7b,0x975139,0xd38b60,0x79412b][(i*2+k)%4]
  const shirt=k?0x25334c:[0x028c99,0x587581,0x108779,0xa87650,0x536a9c,0x227c86][i]
  const hair=[0x33231d,0x201c1b,0x7b4129][(i+k)%3]
  shadow(body,0,0,.94,.75)
  const legs=[],arms=[]
  for(const dir of [-1,1]){
   const leg=group(body,dir*.109,.79,0)
   legs.push(leg)
   box(leg,0x323337,0,-.36,0,.18,.75,.195,.068)
   box(leg,0x181718,0,-.718,.045,.187,.136,.31,.056)
   const arm=group(body,dir*.245,1.26,0)
   arms.push(arm)
   box(arm,shirt,0,-.15,0,.17,.42,.21)
   box(arm,skin,0,-.446,0,.149,.22,.18)
  }
  box(body,shirt,0,1.07,0,.46,.66,.345)
  box(body,black,0,.77,0,.47,.074,.35)
  box(body,skin,0,1.42,0,.21,.2,.19)
  const head=group(body,0,1.69,0)
  box(head,skin,0,0,0,.515,.51,.495)
  box(head,skin,0,-.25,0,.4,.077,.44)
  box(head,hair,0,.244,0,.57,.18,.55)
  box(head,hair,0,.34,-.038,.46,.075,.43)
  box(head,hair,0,.095,-.19,.54,.37,.16)
  for(const side of [-1,1]){
   box(head,hair,side*.245,.106,-.046,.078,.209,.398)
   box(head,skin,side*.27,-.025,-.018,.059,.125,.09)
   box(head,black,side*.12,-.04,.251,.045,.077,.022)
   box(head,hair,side*.12,.054,.25,.104,.026,.017)
  }
  box(head,hair,-.133,.14,.244,.265,.09,.067)
  if((i+k)%3===0)box(head,hair,0,.19,-.33,.28,.28,.22)
  if((i+k)%3===1)box(head,hair,-.206,.024,.156,.099,.22,.139)
  const mouth=box(head,0x843e38,0,-.161,.252,.107,.022,.014)
  const phone=box(body,black,.295,1.626,.057,.05,.3,.14)
  const paper=box(body,white,0,1.14,.48,.41,.4,.036)
  paper.rotation.x=-.44
  const glasses=group(head)
  for(const side of [-1,1]){
   for(const sign of [-1,1]){
    box(glasses,black,side*.12,-.04+sign*.073,.274,.2,.023,.026)
    box(glasses,black,side*.12+sign*.091,-.04,.274,.024,.15,.026)
   }
  }
  box(glasses,black,0,-.027,.269,.08,.034,.032)
  const headset=group(head)
  box(headset,black,0,.391,0,.622,.049,.069)
  for(const dir of [-1,1]){
   box(headset,black,dir*.305,.2,0,.045,.38,.07)
   box(headset,black,dir*.306,-.007,0,.099,.205,.19)
   box(headset,teal,dir*.36,0,0,.022,.14,.14)
  }
  box(headset,black,-.33,-.091,.15,.034,.04,.35)
  box(headset,black,-.233,-.1,.315,.214,.037,.042)
  box(headset,black,-.126,-.1,.315,.078,.066,.07)
  const badge=group(body)
  for(const side of [-1,1])box(badge,black,side*.056,1.22,.182,.023,.344,.02).rotation.z=-side*.3
  box(badge,white,0,1.004,.19,.154,.151,.026)
  box(badge,teal,0,1.038,.206,.121,.035,.012)
  const suit=group(body)
  box(suit,white,0,1.21,.186,.17,.36,.018)
  box(suit,0xd62641,0,1.185,.201,.061,.32,.018)
  for(const dir of [-1,1])box(suit,0x363b52,dir*.105,1.185,.191,.077,.41,.023).rotation.z=-dir*.26
  box(suit,white,.16,1.175,.217,.085,.04,.022)
  const vest=group(body)
  for(const dir of [-1,1]){
   box(vest,0xb88aed,dir*.142,1.198,.18,.059,.399,.034)
   box(vest,0x4e1977,dir*.132,.949,.196,.15,.159,.042)
  }
  box(vest,white,0,1.106,.198,.48,.055,.02)
  const overalls=group(body)
  box(overalls,0x263955,0,.979,.18,.376,.43,.032)
  for(const dir of [-1,1])box(overalls,0x263955,dir*.142,1.277,.18,.074,.243,.032)
  box(overalls,0xe28c42,0,1.057,.207,.209,.1,.019)
  const cap=group(head)
  box(cap,0x83402c,0,.314,0,.61,.197,.605)
  box(cap,0x572b21,0,.219,.279,.633,.054,.295)
  const tablet=group(paper)
  box(tablet,black,0,0,0,.44,.43,.047)
  box(tablet,0x80e3de,0,0,-.025,.38,.358,.01)
  box(tablet,0x8535b8,0,0,.026,.137,.09,.01)
  const file=group(paper)
  box(file,0x8b3526,0,-.04,.028,.465,.348,.052)
  box(file,0xffdf96,0,.035,.065,.266,.069,.01)
  const gear={glasses,headset,badge,suit,vest,overalls,cap,tablet,file}
  for(const item of Object.values(gear))item.visible=false
  const shirtPieces=[]
  body.traverse(piece=>{if(piece.material===material(shirt))shirtPieces.push(piece)})
  return {body,legs,arms,phone,paper,shirtPieces,gear,head,mouth}
 }
 function combine(parent){
  const groups=new Map()
  parent.updateWorldMatrix(true,true)
  const inverse=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
   if(!o.isMesh)return
   if(!groups.has(o.material))groups.set(o.material,[])
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   groups.get(o.material).push(geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
  })
  parent.clear()
  groups.forEach((geos,mat)=>mesh(parent,mergeGeometries(geos),mat,0,0,0,1,1,1))
 }
 const rooms=Array.from({length:6},(_,i)=>{
  const room=group(root)
  const people=[person(room,i,0),person(room,i,1)]
  const folder=box(room,0xe3a63c,0,1.12,0,.42,.055,.33)
  return {room,people,folder}
 })
 const path=group(root)

 // The six teams share a single workspace, with two meeting islands and a lounge.
 const floor=box(scene,0xeee9df,0,-.39,0,100,.04,100)
 const coordinates=[[-7,-5.15],[0,-5.15],[7,-5.15],[7,5.15],[0,5.15],[-7,5.15]]
 function roomCenter(i){
  const [x,z]=coordinates[i]
  return new T.Vector3(x,0,z)
 }
 const ivory=0xfffbdf,trim=0x536669,oak=0xc1986b,sage=0x588268
 box(path,0xb5b9b8,0,-.2,0,21.4,.34,15.95)
 box(path,ivory,0,-.087,0,21.34,.14,15.91)
 for(let j=-10;j<=10;j++)for(let k=-7;k<=7;k++)
  box(path,(j+k)%3?0xdec6a4:0xeedabf,j,-.016,k*1.04,.98,.029,1.02)
 function glazing(p,length,height,full){
  const sill=full?.56:.16
  box(p,ivory,0,sill/2,0,length,sill,.16)
  box(p,glass,0,(height+sill)/2,0,length,height-sill,.055)
  box(p,full?ivory:trim,0,height,0,length,full?.18:.055,.14)
  const n=Math.ceil(length/1.55)
  for(let i=0;i<=n;i++)box(p,i===0||i===n?ivory:trim,length*(i/n-.5),height/2,0,i===0||i===n?.145:.046,height,.12)
 }
 for(const x of [-7,0,7]){
  glazing(group(path,x,0,-7.83),6.98,2.62,true)
  glazing(group(path,x,0,7.83),6.98,1.15,true)
 }
 for(const dir of [-1,1]){
  const side=group(path,dir*10.56,0,0)
  side.rotation.y=Math.PI/2
  glazing(side,15.75,2.48,true)
  for(const sign of [-1,1]){
   const x=dir*3.5,z=sign*5.26
   box(path,ivory,x,1.17,z+sign*1.28,.18,2.34,2.56)
   const divider=group(path,x,0,z-sign*1.28)
   divider.rotation.y=Math.PI/2
   glazing(divider,2.56,1.96,false)
   const wing=group(path,dir*7,0,sign*2.69)
   for(const k of [-1,1]){
    const mid=k*2.12
    glazing(group(wing,mid,0,0),2.73,sign===1?1.56:1.27,false)
    box(wing,ivory,k*.79,.99,0,.12,1.98,.15)
   }
   box(wing,ivory,0,2,0,1.7,.1,.14)
  }
 }
 for(let i=0;i<6;i++){
  const {x,z}=roomCenter(i)
  const p=group(path,x,0,z)
  const open=i===1||i===4
  box(p,open?0xa1ccb6:0xa2bcc8,0,.002,0,6.82,.008,4.96)
  for(const side of [-1,1]){
   desk(p,side*1.37,.92)
   chair(p,side*1.7,-.55,-side*.25,open?0x32655b:black)
  }
  if(z<0){
   shelves(p,i===0?-2.45:2.45)
   if(i===0)sofa(p,1.74,-1.87)
   else{
    box(p,oak,-1.79,.41,-1.98,2.4,.82,.66)
    for(const j of [-1,0,1])box(p,ivory,-1.79+j*.79,.42,-1.64,.765,.73,.04)
   }
  }else{
   for(const side of [-1,1]){
    box(p,oak,side*1.89,.37,2.05,2.36,.74,.51)
    box(p,white,side*1.89,.39,1.78,2.29,.6,.045)
   }
  }
  plant(p,-2.89,1.67)
  plant(p,2.91,-1.24)
 }
 // One end of the common area is a meeting nook, the opposite end a lounge.
 const meeting=group(path,-8.52,0,0)
 box(meeting,0x98b8b0,0,.006,0,3.51,.01,4.48,.005)
 cylinder(meeting,trim,0,.39,0,.58,.78)
 const table=cylinder(meeting,oak,0,.81,0,1.92,.105)
 table.scale.z=2.86
 for(const side of [-1,1]){
  for(const z of [-.66,.66])chair(meeting,side*1.28,z,-side*Math.PI/2,0x235e59)
  chair(meeting,0,side*1.74,side>0?Math.PI:0,0x235e59)
  box(meeting,white,side*.52,.88,.28,.42,.02,.32)
 }
 const lounge=group(path,8.66,0,0)
 box(lounge,0xc4ceaf,0,.006,0,3.35,.01,4.4)
 for(const dir of [-1,1]){
  const bench=group(lounge,0,0,dir*1.26)
  if(dir>0)bench.rotation.y=Math.PI
  sofa(bench,0,0)
 }
 cylinder(lounge,trim,0,.21,0,.54,.4)
 cylinder(lounge,wood,0,.45,0,1.23,.09)
 plant(lounge,1.35,0)
 for(const side of [-1,1]){
  const island=group(path,side*3.48,0,0)
  for(const dir of [-1,1]){
   const bank=group(island,0,0,dir*.46)
   if(dir>0)bank.rotation.y=Math.PI
   for(const col of [-1,1]){
    desk(bank,col,0)
    chair(bank,col,-.81,0,0x314b52)
   }
  }
  box(island,sage,0,1.01,0,3.95,.44,.054)
  for(const x of [-2.34,2.34])plant(island,x,0)
 }
 combine(path)
 function outfit(person,role){
  if(person.role===role)return
  person.role=role
  const gear=person.gear
  const legal=role==='Jurídico'||role==='Eventos / Jurídico'
  gear.headset.visible=['Atendimento','Ouvidoria'].includes(role)
  gear.suit.visible=legal||role==='Diretoria'
  gear.vest.visible=gear.tablet.visible=role==='Regulador'
  gear.overalls.visible=gear.cap.visible=role==='Oficina'
  gear.file.visible=legal
  gear.glasses.visible=legal||['Analista','Financeiro','Controladoria'].includes(role)
  gear.badge.visible=!gear.vest.visible&&!gear.suit.visible&&!gear.overalls.visible
  const tone={'Atendimento':0x19c7db,Staff:0x1254d9,Regulador:0x8123c9,Comprador:0xaed729,Oficina:0x88431e,Analista:0xff9220,Sindicante:0xc11179,Jurídico:0x8d1634,Diretoria:0x20263b,Financeiro:0x008244,Controladoria:0xffda35,Ouvidoria:0xff98bb,Coordenador:0x596878}
  const top=material(tone[role]||0x973246)
  for(const piece of person.shirtPieces)piece.material=top
 }
 const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 function journey(trip,t){
  const from=roomCenter(trip.from),to=roomCenter(trip.to)
  const start=from.clone().add(new T.Vector3(trip.sender*1.16,0,.093))
  const end=to.clone().add(new T.Vector3(0,0,.093))
  const receiver=end.clone().add(new T.Vector3(trip.receiver*1.16,0,0))
  const route=new T.CurvePath()
  // Cross the shared work area only in the gaps between islands.
  const lane=z=>Math.sign(z)*2.14
  const waypoints=[start,new T.Vector3(from.x,0,start.z),new T.Vector3(from.x,0,lane(from.z))]
  if(from.x!==to.x)waypoints.push(new T.Vector3(to.x,0,lane(from.z)))
  if(from.z!==to.z&&to.x!==0){
   const gap=to.x*.87
   waypoints.push(new T.Vector3(gap,0,lane(from.z)*.64),new T.Vector3(gap,0,-lane(from.z)*.64),new T.Vector3(to.x,0,lane(to.z)))
  }
  waypoints.push(end)
  let prev=start
  for(let j=1;j<waypoints.length-1;j++){
   const corner=waypoints[j]
   const before=corner.clone().lerp(prev,Math.min(.4,.32/corner.distanceTo(prev)))
   const after=corner.clone().lerp(waypoints[j+1],Math.min(.4,.32/corner.distanceTo(waypoints[j+1])))
   route.add(new T.LineCurve3(prev,before))
   route.add(new T.QuadraticBezierCurve3(before,corner,after))
   prev=after
  }
  route.add(new T.LineCurve3(prev,end))
  const u=T.MathUtils.clamp((t-.075)/.68,0,1)
  const pos=route.getPoint(u)
  const tangent=route.getPoint(Math.min(1,u+.006)).sub(route.getPoint(Math.max(0,u-.006)))
  const facing=Math.atan2(tangent.x,tangent.z)
  const turn=trip.receiver*Math.PI/2
  const yaw=facing+Math.atan2(Math.sin(turn-facing),Math.cos(turn-facing))*smooth(t,.75,.81)
  const step=Math.sin(u*route.getLength()*6.7)*smooth(u,0,.04)*(1-smooth(u,.95,1))
  const focus=from.clone().lerp(pos,smooth(t,0,.18)).lerp(to,smooth(t,.77,1))
  const handoff=smooth(t,.81,.93)
  const packet=pos.clone().add(new T.Vector3(Math.sin(yaw)*.51,1.15+.035*Math.abs(step),Math.cos(yaw)*.51))
  packet.lerp(receiver.clone().add(new T.Vector3(-trip.receiver*.46,1.12,0)),handoff)
  return {route,pos,yaw,step,focus,packet,handoff,receiver,wide:smooth(t,0,.19)*(1-smooth(t,.66,.89))}
 }
 const client=person(root,3,0)
 for(const piece of client.shirtPieces)piece.material=material(0xf5a220)
 client.paper.visible=false;client.phone.visible=false
 const labels=[]
 let lastSize=''
 return function render({w,h,width,height,top,bottom,selected,action,t,angle,tilt,zoom,tall,scenes,trip,offset,cast,roster,associate,jobs=[]}){
  const inside=selected>=0
  
  const moving=trip?journey(trip,t):null
  const focus=moving?moving.focus:inside?roomCenter(selected):new T.Vector3()
  if(moving){
   tilt=T.MathUtils.lerp(tilt,.84,moving.wide)
   zoom*=1-.52*moving.wide
  }
  const a=inside?8.1:21.65,d=inside?6.1:16.15
  const c=Math.cos(angle),s=Math.sin(angle),lift=Math.sqrt(1-tilt*tilt)
  const scale=zoom*Math.min(width*.95/(a*c+d*Math.abs(s)),(height-top-bottom)/(tilt*(a*Math.abs(s)+d*c)+lift*3.15))
  const cx=width/2,cy=top+(height-top-bottom)/2
  camera.position.set(-s*lift*30,tilt*30+1,c*lift*30)
  camera.position.add(focus)
  camera.lookAt(focus.x,1,focus.z)
  Object.assign(camera,{left:-cx/scale,right:(w-cx)/scale,top:cy/scale,bottom:(cy-h)/scale})
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(lastSize!==w+'x'+h){renderer.setSize(w,h,false);lastSize=w+'x'+h}


  labels.length=0
  const walk=!trip&&inside&&action===1?Math.min(1,t*2.8,(1-t)*2.8):0
  const wave=Math.sin(t*39)
  function project(x,y,z){
   const v=new T.Vector3(x,y,z).project(camera)
   return [(v.x+1)*w/2,(1-v.y)*h/2]
  }
  rooms.forEach(({room,people,folder},i)=>{
   const {x,z}=roomCenter(i)
   const focused=i===selected&&inside&&!trip
   room.position.set(x,0,z)
   folder.visible=trip?i===trip.from:focused&&action===1
   folder.position.set((t<.5?-1:1)*(1-walk)*.81,1.12,.195)
   if(trip&&folder.visible){
    folder.position.copy(moving.packet).sub(room.position)
    folder.rotation.y=moving.yaw
   }else folder.rotation.y=0
   const tags=[],actors=[]
   people.forEach(({body,arms,legs,phone,paper},k)=>{
    const dir=k?1:-1
    const job=jobs.find(job=>job.room===i&&job.seat===k)
    const role=job?.step.role||cast[i][k]
    outfit(people[k],role)
    const active=focused&&(action===1||action===k*2)
    const part=job?.part??t
    const working=!!job||active
    const wave=Math.sin(part*39)
    const pose=!working?'idle':part>.65?'type':people[k].gear.headset.visible?'call':people[k].gear.file.visible||role==='Regulador'?'read':job?.step.motion||scenes[i][k?8:7]
    const {head,mouth}=people[k]
    mouth.scale.y=working&&Math.sin(part*79)>0?.06:.022
    head.rotation.x=working?.09+.09*wave:0
    head.rotation.y=.22+(working?.14*Math.sin(part*12):0)

    const walking=walk>0&&walk<1
    body.position.set(dir*(1.16-.61*walk),walking?.028*Math.abs(wave):0,.093+walk*.055)
    body.rotation.y=-dir*(action===1&&inside&&!trip?1.48:.12)
    phone.visible=pose==='call'&&!people[k].gear.headset.visible;paper.visible=['read','pass'].includes(pose)
    if(phone.visible)body.rotation.y+=.17*Math.sin(t*9)
    for(let j=0;j<2;j++){
     const sign=j?1:-1
     legs[j].rotation.x=walking?sign*wave*.39:0
     arms[j].rotation.z=pose==='call'&&j?-.15:0
     arms[j].rotation.x=phone.visible&&j?-2.64:pose==='type'?-1.025+sign*wave*.111:
      paper.visible||active&&action===1?-1.27:-.18
    }
    if(trip){
     const courier=i===trip.from&&dir===trip.sender
     const receiving=i===trip.to&&dir===trip.receiver
     if(courier){
      body.position.copy(moving.pos).sub(room.position)
      body.position.y=.042*Math.abs(moving.step)
      body.rotation.y=moving.yaw
      for(let j=0;j<2;j++){
       legs[j].rotation.x=(j?1:-1)*moving.step*.56
       arms[j].rotation.x=-1.31+moving.handoff*1.09
      }
      if(t<.78)tags.push([...project(moving.pos.x,2.21,moving.pos.z),trip.source])
     }
     if(receiving){
      body.rotation.y=-dir*(.12+1.45*smooth(t,.68,.79))
      for(const arm of arms)arm.rotation.x=-.18-1.11*smooth(t,.73,.82)
      if(t>=.78)tags.push([...project(moving.receiver.x,2.2,moving.receiver.z),trip.destination])
     }
    }
    if(!trip)actors.push([...project(x+body.position.x,1.42,z+body.position.z),role])
    if(active||job)tags.push([...project(x+body.position.x,2.19,z+body.position.z),job?job.i:role])
   })
   labels.push({i,label:project(x,.36,z+2.0),center:project(x,.76,z),tags,actors})
  })
  client.body.visible=associate&&inside
  if(client.body.visible){
   const u=T.MathUtils.clamp((t-.18)/.71,0,1)
   const stride=moving?Math.sin(u*42)*Math.sin(u*Math.PI):0
   const visitor=moving?moving.route.getPoint(.09+.82*u):roomCenter(selected).add(new T.Vector3(0,0,1.75))
   const {x,z}=visitor
   client.body.position.set(x,.03*Math.abs(stride),z)
   client.body.rotation.y=moving?moving.yaw:Math.PI
   for(let k=0;k<2;k++){
    client.legs[k].rotation.x=(k?1:-1)*stride*.55
    client.arms[k].rotation.x=(k?-1:1)*stride*.38-.22
   }
   if(!moving||t<.72)labels[0].tags.push([...project(x,2.1,z),'Você'])
  }
  renderer.render(scene,camera)
  return {labels,scale}
 }
}
