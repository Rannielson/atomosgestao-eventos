
// Render the supplied office artwork and its original seat anchors in the local simulator.
function createFirm(){
 let ctx=document.getElementById("overlay").getContext("2d")
 const {officeStations:seats,frames}=roomLayout
 const place=[2,1,0,3,4,5]
 const pictures={},sprites=new Map(),paths=new Map()
 function art(name){
  if(!pictures[name]){
   const pic=pictures[name]=new Image()
   pic.onload=()=>{if(office&&get('unified')?.hidden)draw()}
   pic.src='cena/arte/'+name+'.png'
  }
  return pictures[name]
 }
 const room=art('office-monitors-fixed')
 for(const hair of ['long','short','curly','crop']){art('walk-'+hair);art('sit-'+hair)}
 const hairstyles={Atendimento:'long',Staff:'short',Regulador:'crop',Jurídico:'short',Analista:'curly',Controladoria:'long',Ouvidoria:'curly',Diretoria:'crop',Financeiro:'short',Comprador:'curly',Oficina:'short',Sindicante:'crop',Coordenador:'long'}

 function sprite(role,walking,row,frame){
  const hair=hairstyles[role]||'short',name=(walking?'walk-':'sit-')+hair
  const sheet=art(name)
  if(!sheet.complete||!sheet.naturalWidth)return null
  const key=[name,role,row,frame].join('/')
  if(sprites.has(key))return sprites.get(key)
  const pose=(walking?frames.walk[hair]:frames.sit[hair].rows)[row][frame]
  const [x,y,w,h]=pose.rect
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(sheet,x,y,w,h,0,0,w,h)
  const swatch=eventMap.roleStyle(role).slice(8,14)
  const rgb=[0,2,4].map(i=>parseInt(swatch.slice(i,i+2),16))
  const img=g.getImageData(0,0,w,h),a=img.data
  const legal=role==='Jurídico'||role==='Diretoria'
  for(let i=0;i<a.length;i+=4){
   const v=i/4/w/h
   if(v<(!walking&&row===0?.42:.34)||v>.83||a[i+3]<40)continue
   if(a[i]>100&&a[i+1]>a[i]*.72&&a[i+2]>a[i]*.58){
    const light=a[i]/255
    for(let k=0;k<3;k++)a[i+k]=light*(legal?[35,42,69][k]:rgb[k])
   }
  }
  g.putImageData(img,0,0)
  if(!walking){
   g.scale(w/100,h/100)
   if(role==='Atendimento'||role==='Ouvidoria'){
    g.strokeStyle='#202534';g.lineWidth=3.2;g.beginPath()
    g.moveTo(21,35);g.bezierCurveTo(13,4,59,-1,67,10);g.stroke()
    g.fillStyle='#17232e';g.beginPath();g.ellipse(22,34,8,6,0,0,7);g.fill()
    g.fillStyle='#4bdbe6';g.fillRect(19,31,5,5)
    g.lineWidth=1.5;g.beginPath();g.moveTo(25,36);g.lineTo(46,44);g.lineTo(54,44);g.stroke()
   }
   if(legal&&row!==0){
    g.fillStyle='#f7f5dc';g.beginPath();g.moveTo(32,48);g.lineTo(64,48);g.lineTo(59,55);g.lineTo(31,52);g.fill()
    g.fillStyle='#e3b44b';g.fillRect(18,65,8,2);g.fillRect(18,69,8,2)
   }
   if(role==='Regulador'||role==='Oficina'){
    g.fillStyle='#faf1b1';g.fillRect(19,61,39,2)
    g.fillStyle='#1c2233';g.fillRect(28,54,21,6)
    g.fillStyle='#f8f8f8';g.fillRect(31,56,14,1)
   }
  }
  const item={c,anchor:pose.anchor,scale:155/(walking?280:frames.sit[hair].height)}
  if(!walking&&role==='Analista'){
   g.save();g.resetTransform();g.strokeStyle='#312839';g.lineWidth=5
   const eye=(u,v)=>{g.beginPath();g.roundRect(u*w,v*h,w*.115,h*.067,6);g.stroke()}
   if(row===0){eye(.31,.299);eye(.60,.299);g.beginPath();g.moveTo(w*.425,h*.32);g.lineTo(w*.60,h*.32);g.stroke()}
   else{eye(.79,.294);g.beginPath();g.moveTo(.64*w,h*.30);g.lineTo(.8*w,h*.32);g.stroke()}
   g.restore()
  }
  if(!walking&&row===0){
   // The desk conceals the lap and both resting hands.
   g.resetTransform()
   g.clearRect(0,Math.floor(h*.635),w,h)
   g.clearRect(0,Math.floor(h*.53),w*.23,h)
   g.clearRect(w*.77,Math.floor(h*.53),w*.23,h)
  }
  if(!walking&&row===1){
   // Replace the resting hand on the lap with the trouser fabric below it.
   const [ex,ey,wx,wy,fx,fy]={
    long:[127,222,175,214,213,242],crop:[105,215,157,208,197,241],
    short:[119,230,161,216,202,246],curly:[120,242,166,231,204,260]
   }[hair]
   g.resetTransform()
   g.clearRect(wx,wy-6,w-wx,fy-wy+5)
   g.fillStyle='#53372e';g.beginPath();g.moveTo(ex+2,ey+15);g.lineTo(wx-1,fy-3)
   g.lineTo(fx-4,fy-2);g.lineTo(fx-4,fy+6);g.lineTo(ex+7,fy+18);g.fill()
   item.elbow=[(ex+11-pose.anchor[0])*item.scale,(ey+1-pose.anchor[1])*item.scale]
  }
  sprites.set(key,item);return item
 }
 function person(role,x,y,flip,walking,row,frame){
  const sp=sprite(role,walking,row,frame)
  if(!sp)return
  ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*sp.scale,sp.scale)
  ctx.translate(-sp.anchor[0],-sp.anchor[1])
  ctx.drawImage(sp.c,0,0)
  ctx.restore()
 }
 // Keyboard, mouse and desk edge in the original floor-plan coordinates.
 const inputs=[[615,344,638,356],[768,246,763,231],[796,433,803,458],[1180,445,1197,470],[1102,614,1132,634],[955,646,970,666]]
 // Put the mouse within reach on the front-facing desks.
 function desktop(){
  // The north workstation faces the viewer. Its stand sits behind the display.
  ctx.save()
  ctx.transform(1,-.46,0,1,704,204)
  ctx.fillStyle='#171820';ctx.fillRect(0,0,53,43)
  const glass=ctx.createLinearGradient(0,0,53,41)
  glass.addColorStop(0,'#4389d6');glass.addColorStop(1,'#69bffb')
  ctx.fillStyle=glass;ctx.fillRect(3,3,47,37)
  ctx.beginPath();ctx.moveTo(4,3);ctx.lineTo(23,3);ctx.lineTo(50,30);ctx.lineTo(50,40);ctx.lineTo(41,40);ctx.closePath()
  ctx.fillStyle='#ffffff26';ctx.fill()
  ctx.restore()
  for(const [i,x,y] of [[0,652,356],[2,844,459],[3,1224,468],[5,995,668]]){
   const [,,mx,my]=inputs[i]
   ctx.save()
   const wood=ctx.createLinearGradient(x,y-10,x,y+10)
   wood.addColorStop(0,'#dc8032');wood.addColorStop(1,'#e58b39')
   ctx.fillStyle=wood;ctx.beginPath();ctx.ellipse(x,y+1,13,10,-.28,0,Math.PI*2);ctx.fill()
   ctx.beginPath()
   for(const [u,v] of [[-10,0],[1,-7],[6,-7],[10,-4],[10,1],[-1,8],[-9,6]])ctx.lineTo(mx+u,my+v)
   ctx.closePath();ctx.clip()
   ctx.drawImage(room,mx-x,my-y,1586,922)
   ctx.restore()
  }
 }
 // Free areas of each worktop. The handoff ends where the file rests.
 const fileSpots=[[658,365,.53],[681,229,.52],[843,462,.77],[1228,472,.69],[1124,650,.5],[1015,682,.62]]
 function equipment(i,role,active){
  const [x,y,size]=fileSpots[i]
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(size,size)
  ctx.transform(.88,.44,-.72,.48,0,0)
  if(active){
   ctx.fillStyle='#20323c';ctx.fillRect(-25,-19,50,38)
   ctx.fillStyle=window.tour?.color||'#3673d4';ctx.fillRect(-23,-17,46,34)
   ctx.fillStyle='#fff';ctx.fillRect(-20,-8,40,15)
   ctx.fillStyle='#16272d';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('EVT-0042',0,3,38)
  }else{
   ctx.fillStyle='#17262e';ctx.fillRect(-11,-15,22,30)
   ctx.fillStyle='#d2e6f1';ctx.fillRect(-9,-12,18,23)
   if(role==='Financeiro'){
    ctx.fillStyle='#22484d';ctx.fillRect(-8,-11,16,6)
    for(let k=0;k<9;k++)ctx.fillRect(-7+k%3*5,-3+Math.floor(k/3)*5,4,4)
   }else if(role==='Oficina'){
    ctx.fillStyle='#ac5623';ctx.fillRect(-9,-12,18,23)
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-5,8);ctx.lineTo(3,-5);ctx.stroke();ctx.beginPath();ctx.arc(4,-6,3,0,5);ctx.stroke()
   }else if(role==='Comprador'||role==='Regulador'){
    ctx.fillStyle='#35849c';ctx.fillRect(-8,-10,16,17);ctx.fillStyle='#fff';ctx.fillRect(-6,-7,10,3);ctx.fillRect(-2,9,4,2)
   }else{
    ctx.fillStyle=eventMap.roleStyle(role).slice(7,14);ctx.fillRect(-8,-11,16,5)
    ctx.fillStyle='#335363';for(let y=-3;y<10;y+=4)ctx.fillRect(-6,y,12,1.5)
   }
  }
  ctx.restore()
 }
 function workAt(i,role,x,y,flip,phase){
  const row=i===4?0:1
  const sp=sprite(role,false,row,3)
  if(!sp)return
  const [kx,ky,mx,my]=inputs[i],sign=flip?-1:1
  const moving=phase!=null,cycle=moving?(phase*2.7+i*.27)%1:0
  const mouse=cycle>.62
  const tap=offset=>moving?Math.max(0,Math.sin(phase*128+offset))*2.6:0
  const ink='#2e1716',skin='#ec9254',light='#ffc283'
  function line(points,color,width){
   ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width
   ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.stroke()
  }
  function reach(ex,ey,tx,ty){
   // Keep the wrist inside a fixed reach even at the peak of a click.
   const dx=tx-ex,dy=ty-ey
   const fraction=Math.min(1,38/(Math.hypot(dx,dy)||1))
   tx=ex+dx*fraction;ty=ey+dy*fraction
   const path=[[ex,ey],[ex+(tx-ex)*.24,ey+1],[tx-4*sign,ty],[tx,ty]]
   line(path,ink,14);line(path,skin,10)
   line(path.map(([x,y])=>[x,y-2]),light,5)
   for(let j=0;j<3;j++){
    const finger=[[tx,ty+j*2-3],[tx+sign*(6-j),ty+j*2-2]]
    line(finger,'#7f422b',3.5);line(finger,light,2.4)
   }
  }
  ctx.save()
  if(i===0)x-=5
  if(i===5)x-=3
  if(i===2)x+=8
  if(flip)x+=10
  y-=7
  if(row===0){
   const suit=role==='Diretoria'||role==='Jurídico'
   const cloth=suit?'#283956':eventMap.roleStyle(role).slice(7,14)
   const shade=suit?'#15233a':'#122d47'
   const stroke='#271a21'
   x+=3;y-=3
   const blend=Math.max(0,Math.min(1,(cycle-.54)*8,(1-cycle)*8))
   const ease=blend*blend*(3-2*blend)
   // Keep the collar and shoulder caps from the seated character. The
   // far sleeve belongs behind the chest, the near forearm in front.
   person(role,x,y,true,false,row,3)
   function shape(points,fill,edge){
    ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.closePath()
    ctx.fillStyle=fill;ctx.fill()
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=1.3;ctx.stroke()}
   }
   shape([[x-15,y-51],[x+13,y-51],[x+15,y-26],[x-17,y-26]],cloth)
   line([[x-14,y-49],[x+12,y-49]],cloth,5)
   line([[x-13,y-48],[x-13,y-29]],shade,1.3)
   if(suit)shape([[x-5,y-61],[x-1,y-61],[x-2,y-57],[x,y-43],[x-3,y-40],[x-6,y-43],[x-4,y-57]],'#c7944e')
   else{
    line([[x-4,y-55],[x-4,y-29]],shade,1)
    ctx.fillStyle='#e2edf2'
    for(let n=0;n<3;n++)ctx.fillRect(x-5,y-53+n*7,1.8,1.8)
   }
   for(const poly of seats[place[i]].seating.foregrounds)mask(poly)
   function arm(sx,sy,ex,ey,hx,hy){
    const wx=hx+5,wy=hy-2
    const outer=[[sx,sy],[ex,ey],[wx,wy]]
    line(outer,stroke,13)
    line(outer,suit?shade:'#ad542d',10.5)
    line([[sx-1,sy],[ex-1,ey-1],[wx,wy-1]],suit?cloth:skin,8.5)
    const c=[sx+(ex-sx)*.48,sy+(ey-sy)*.48]
    line([[sx,sy],c],stroke,15)
    line([[sx,sy],c],shade,12.5)
    line([[sx-1,sy-1],[c[0]-1,c[1]-1]],cloth,11)
    line([[sx,sy-4],[sx-1,sy+4]],cloth,10)
    line([[sx-3,sy-2],[c[0]-3,c[1]-3]],'#ffffff26',2)
    if(suit)line([[wx-1,wy-3],[wx+2,wy+3]],'#fff1dd',2.4)
    else line([[ex-1,ey-3],[wx,wy-3]],light,3.2)
    ctx.save();ctx.translate(hx,hy);ctx.rotate(-.28)
    shape([[-8,0],[-5,-4],[1,-5],[6,-3],[6,2],[1,5],[-6,4]],skin,ink)
    line([[-4,-1],[0,-3],[4,-2]],light,2.4)
    for(const v of [0,2])line([[-6,v],[-3,v]],'#bb6438',.9)
    ctx.restore()
   }
   arm(x-16,y-53,x-20,y-34,1101,607-tap(1)*.5)
   arm(x+17,y-53,x+19+ease*3,y-25+ease*3,1118+14*ease,616+16*ease-tap(3)*.5)
   mask([[1033,530],[1039,527],[1095,558],[1095,605],[1089,609],[1033,577]])
   ctx.restore()
   return
  }
  const leftX=kx-10*sign,leftY=ky-6*sign-3
  reach(x+4*sign,y-68,leftX,leftY-(mouse?0:tap(0)))
  person(role,x,y,flip,false,1,3)
  for(const poly of seats[place[i]].seating.foregrounds)mask(poly)
  const [dx,dy]=sp.elbow
  const blend=Math.max(0,Math.min(1,(cycle-.57)*10,(1-cycle)*10))
  const tx=(mx-sign*5+Math.sin(cycle*20)*2)*blend+(kx+sign*9)*(1-blend)
  const ty=(my-3+Math.cos(cycle*24))*blend+(ky+sign*5-3-tap(3))*(1-blend)-20*blend*(1-blend)
  reach(x+sign*Math.max(9,dx),y+dy,tx,ty)
  ctx.restore()
 }
 function mask(poly){
  ctx.save();ctx.beginPath()
  for(const p of poly)ctx.lineTo(...p)
  ctx.closePath();ctx.clip();ctx.drawImage(room,0,0,1586,922);ctx.restore()
 }
 function path(a,b){
  const key=a+':'+b
  if(paths.has(key))return paths.get(key)
  // Aisle centre lines leave clearance for the full width of a walking sprite.
  const stops=[[510,456],[842,333],[739,588],[1096,589],[1230,642],[818,740],
   [814,625],[1031,542],[1031,439],[415,422],[1430,539]]
  const edges=[[0,2],[2,6],[5,6],[6,7],[1,8],[8,7],[7,3],[3,4],[0,9],[4,10]]
  const queue=[[a]],seen=new Set([a])
  while(queue.length){
   const via=queue.shift(),last=via.at(-1)
   if(last===b){
    const line=[stops[a]]
    for(const k of via.slice(1)){
     const [x,y]=line.at(-1),[tx,ty]=stops[k]
     const steps=Math.ceil(Math.hypot(tx-x,ty-y)/26)
     for(let j=1;j<=steps;j++)line.push([x+(tx-x)*j/steps,y+(ty-y)*j/steps])
    }
    for(let n=0;n<3;n++)for(let i=1;i<line.length-1;i++)
     line[i]=line[i].map((v,k)=>(line[i-1][k]+v*2+line[i+1][k])/4)
    paths.set(key,line);paths.set(b+':'+a,line.slice().reverse());return line
   }
   for(const pair of edges)if(pair.includes(last)){
    const next=pair[0]===last?pair[1]:pair[0]
    if(!seen.has(next)){seen.add(next);queue.push([...via,next])}
   }
  }
  return []
 }
 function travel(data,t,back=false,job=null){
  const {from,to,source}=data
  const entering=data.cross&&t>=.5
  const start=from===6?9:from,end=to===6?9:to
  const route=data.cross?(entering?path(9,end):path(start,10)):back?path(end,start):path(start,end)
  if(data.cross)t=entering?(t-.5)*2:t*1.72
  if(route.length===1)return {x:415,y:422,from,to,source,back,job,entering,cross:data.cross,flip:true,row:1,frame:0,give:Math.min(1,t)}
  if(!route.length)return null
  const u=Math.max(0,Math.min(1,t)),p=Math.min(1,u/(back?1:.86))*(route.length-1)
  const idx=Math.min(route.length-2,Math.floor(p)),a=route[idx],b=route[idx+1]
  const [x,y]=a.map((v,k)=>v+(b[k]-v)*(p-idx))
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const row=Math.abs(dx)>Math.abs(dy)*2?2:dy<0?3:1
  return {x,y,from,to,source,back,job,entering,cross:data.cross,flip:row===3?dx<0:dx>0,row,frame:p===route.length-1?0:1+Math.floor(p*1.65)%4,
   give:back||data.cross&&!entering?0:Math.max(0,(u-.86)/.14)}
 }
 function courier(m){
  const {x,y,source,flip,row,frame,back,give,to,job}=m
  ctx.save()
  ctx.fillStyle='#40200d44';ctx.beginPath();ctx.ellipse(x,y,32,10,0,0,7);ctx.fill()
  person(source,x,y,flip,true,row,frame)
  if(!back){
   const [tx,ty]=fileSpots[to]||[415,356],px=x+((row===3?!flip:flip)?-18:18),py=y-60
   ctx.save();ctx.translate(px+(tx-px)*give,py+(ty-py)*give-16*Math.sin(give*Math.PI))
   const shrink=1-give*(1-(fileSpots[to]?.[2]||.7))
   ctx.scale(shrink,shrink)
   ctx.rotate((flip?-.13:.13)*(1-give)+give*.46)
   ctx.fillStyle='#402819';ctx.fillRect(-21,-16,42,32)
   ctx.fillStyle='#ffbf4e';ctx.fillRect(-19,-14,38,28)
   ctx.fillStyle='#fffbe4';ctx.fillRect(-17,-17,34,12)
   ctx.fillStyle=window.tour?.color||'#ed9e36';ctx.fillRect(-19,-9,38,22)
   ctx.fillStyle='#fff';ctx.fillRect(-17,-5,34,11);ctx.fillStyle='#172733';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText('EVT-0042',0,4,32)
   ctx.restore()
  }
  ctx.restore()
 }
 let pan=[0,0]
 function decorate(suite){
   // The floor and wall finishes identify the current room.
   ctx.save()
   ctx.globalCompositeOperation='source-atop'
   ctx.fillStyle=suite.color+'36'
   ctx.beginPath()
   for(const p of [[149,343],[856,5],[1522,366],[1522,542],[856,209],[149,567]])ctx.lineTo(...p)
   ctx.closePath();ctx.fill()
   ctx.restore()
   ctx.save()
   ctx.translate(558,608);ctx.transform(1,.52,-1,.48,0,0)
   ctx.fillStyle=suite.color;ctx.strokeStyle='#362a25';ctx.lineWidth=4
   ctx.fillRect(-90,-42,180,84);ctx.strokeRect(-90,-42,180,84)
   ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.strokeRect(-83,-35,166,70)
   ctx.font='bold 30px system-ui';ctx.fillStyle='#fff';ctx.textAlign='center'
   ctx.fillText('SALA 0'+(suite.id+1),0,11)
   ctx.restore()
 }
 function floorPlan(){
  const dialog=document.createElement('dialog')
  dialog.id='officePlan'
  dialog.innerHTML='<header><strong>Salas por fluxo</strong><button type="button" aria-label="Fechar">×</button></header><div></div>'
  document.body.append(dialog)
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  const screen=ctx
  try{
   for(const suite of officeSuites()){
    const b=document.createElement('button')
    const tile=document.createElement('canvas')
    tile.width=480;tile.height=280
    ctx=tile.getContext('2d')
    ctx.scale(480/1586,480/1586)
    ctx.drawImage(room,0,0,1586,922);desktop();decorate(suite)
    for(const [i,role] of suite.desks.entries()){
     if(!role)continue
     const {anchor:[x,y],lift,facing}=seatAt(i).seating
     if(i===6)person(role,x,y,true,true,1,0)
     else workAt(i,role,x,y-lift,facing===5,0)
    }
    const name=document.createElement('strong'),group=document.createElement('span')
    name.textContent='0'+(suite.id+1)+' · '+suite.name
    group.textContent=suite.roles.map(roleName).join(' · ')
    b.style.setProperty('--suite',suite.color)
    b.append(tile,name,group)
    b.onclick=()=>{dialog.close();shiftBoard.start(suite.codes[0])}
    dialog.lastChild.append(b)
   }
  }finally{ctx=screen}
  dialog.showModal()
 }
 const grid=[[1,0],[0,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2]]
 const position=r=>[grid[r.id][0]*1810,grid[r.id][1]*1150]
 const stills=new Map()
 let overview=false
 function miniature(r){
  if(stills.has(r.id))return stills.get(r.id)
  const image=document.createElement('canvas'),screen=ctx
  image.width=793;image.height=461
  try{
   ctx=image.getContext('2d');ctx.scale(.5,.5);ctx.drawImage(room,0,0,1586,922);desktop();decorate(r)
   for(const [i,role] of r.desks.entries()){
    if(!role)continue
    const {anchor:[x,y],lift,facing}=seatAt(i).seating
    if(i===6)person(role,x,y,true,true,1,0)
    else workAt(i,role,x,y-lift,facing===5,.1)
   }
  }finally{ctx=screen}
  if(Object.values(pictures).every(p=>p.complete))stills.set(r.id,image)
  return image
 }
 function bridge(t,info){
  const [ax,ay]=position(info.origin),[bx,by]=position(info.targetRoom)
  const line=[[ax+1430,ay+539],[ax+1698,ay+495]]
  if(bx!==ax+1810||ay!==by)line.push([ax+1698,ay+1036],[bx-112,ay+1036])
  line.push([bx-112,by+495],[bx+415,by+422])
  const lengths=line.slice(1).map(([x,y],i)=>Math.hypot(x-line[i][0],y-line[i][1]))
  let d=t*lengths.reduce((a,b)=>a+b,0),n=0
  while(n<lengths.length-1&&d>lengths[n])d-=lengths[n++]
  const [x,y]=line[n],dx=line[n+1][0]-x,dy=line[n+1][1]-y,k=d/(lengths[n]||1)
  return {x:x+dx*k,y:y+dy*k,row:dy< -100?4:dy>100?0:2,flip:dx>0,frame:1+Math.floor(t*20)%4,source:info.source,give:0,to:info.to}
 }
 function drawCampus(active,w,h,scale,baseX,baseY,wide,flight,info){
  ctx.save();ctx.translate(baseX,baseY);ctx.scale(scale,scale)
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.beginPath()
  for(let row=0;row<3;row++){
   const y=row*1150
   ctx.moveTo(-112,y+1036);ctx.lineTo(5318,y+1036)
   for(let k=0;k<4;k++){
    const x=k*1810-112
    ctx.moveTo(x,495);ctx.lineTo(x,3336)
    if(k<3){ctx.moveTo(x,y+495);ctx.lineTo(x+1810,y+495)}
   }
  }
  for(const [color,size] of [['#253f3a',134],['#96ae99',122],['#c8d1b2',94],['#a6b198',6]]){
   ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke()
  }
  for(const r of officeSuites()){
   const [x,y]=position(r)
   if(x*scale+baseX>w||y*scale+baseY>h||(x+1586)*scale+baseX<0||(y+922)*scale+baseY<0)continue
   if(r!==active||wide){
    ctx.fillStyle='#192f2c';ctx.fillRect(x,y,1586,922)
    ctx.globalAlpha=r===active?1:.61
    ctx.drawImage(miniature(r),x,y,1586,922);ctx.globalAlpha=1
   }
   if(wide){
    ctx.lineWidth=18;ctx.strokeStyle=r===active?'#beee73':'#42645d'
    ctx.strokeRect(x,y,1586,922)
    const fs=Math.min(92,Math.max(60,12/scale))
    ctx.fillStyle=r===active?'#c4ef82':'#15332f';ctx.fillRect(x+14,y+764,1558,144)
    ctx.font='bold '+fs+'px system-ui';ctx.textAlign='center';ctx.fillStyle=r===active?'#163b2c':'#fff'
    ctx.fillText('0'+(r.id+1)+'  '+r.name,x+793,y+863,1490)
   }
  }
  if(flight){
   ctx.save();ctx.translate(flight.x,flight.y);ctx.scale(1.9,1.9);courier({...flight,x:0,y:0});ctx.restore()
  }
  ctx.restore()
 }
 function render(w,h,jobs){
  const inside=selected>=0,small=w<=760
  const width=inside&&!small?w-390:!inside&&w>980?w-315:w,height=inside&&small?panel.offsetTop:h
  const top=inside?0:w<=1150?110:90,bottom=inside?0:w<=980?148:85
  const time=elapsed/duration
  const step=inside?current:jobs[0]?.step
  if(!step)return
  const transferInfo=inside?trip:jobs[0]?.delivery
  const crossing=transferInfo?.cross
  const transferTime=inside?time:((jobs[0]?.part||0)-.54)/.46
  const suite=crossing&&transferTime>=.5?transferInfo.targetRoom:suiteOf(step)
  if(!suite)return
  const focus=inside?deskFor(current):-1
  if(!inside){
   const title='0'+(suite.id+1)+' · '+suite.name
   if(get('title').textContent!==title){
    get('title').textContent=title
    get('subtitle').textContent=suite.roles.map(roleName).join('  ·  ')
   }
   Array.from(get('corridor').querySelectorAll("button[data-room]")).forEach((b,i)=>b.classList.toggle('chosen',i===suite.id))
  }
  const focusTime=crossing?(transferTime<.5?Math.min(.499,transferTime*1.7):Math.max(.5,1-(1-transferTime)*1.7)):transferTime
  const handoff=transferInfo?travel({...transferInfo,from:trip?trip.deskFrom:transferInfo.from,to:trip?trip.deskTo:transferInfo.to},focusTime,false,jobs[0]):null
  const moving=handoff?[handoff]:!inside&&jobs[0]?.back?[travel(jobs[0].back,jobs[0].part/.37,true,jobs[0])].filter(Boolean):[]
  let center=inside?(handoff?[handoff.x,handoff.y]:seatAt(focus).seating.anchor):[794,442]
  if(inside&&handoff){
   const target=seatAt(time<.5?handoff.from:handoff.to).seating.anchor
   const a=Math.max(0,1-Math.min(time,1-time)/.17)
   center=center.map((v,k)=>v+(target[k]-v)*a*a*(3-2*a))
  }
  if(!room.complete||!room.naturalWidth)return
  const mapOnly=overview&&!inside
  const fly=crossing&&transferTime>=.29&&transferTime<=.71
  const flight=fly?bridge((transferTime-.29)/.42,transferInfo):null
  const blend=mapOnly?1:crossing?Math.min(1,Math.max(0,(.37-Math.abs(transferTime-.5))/.16)):0
  const easing=blend*blend*(3-2*blend)
  const [rx,ry]=position(suite)
  const vh=Math.max(120,height-top-bottom)
  const localScale=zoom*(inside?Math.min(width/530,height/390,2.25):Math.min(width/1586,vh/922))
  const fullScale=Math.min(width/5610,vh/3560)
  const scale=localScale*(1-easing)+fullScale*easing
  const baseX=width/2-((rx+center[0])*(1-easing)+2603*easing)*scale+pan[0]*(1-easing)
  const baseY=top+vh/2-((ry+center[1]-(inside?75:0))*(1-easing)+1620*easing)*scale+pan[1]*(1-easing)
  const ox=baseX+rx*scale,oy=baseY+ry*scale
  const project=(x,y)=>[ox+x*scale,oy+y*scale]
  ctx.fillStyle='#36564d';ctx.fillRect(0,0,w,h)
  if(mapOnly||crossing||zoom<.93||pan.some(Boolean))drawCampus(suite,width,height,scale,baseX,baseY,mapOnly||fly,flight,transferInfo)
  if(mapOnly||fly){
   if(!flight&&handoff){
    ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);courier(handoff);ctx.restore()
   }
   actors=[];points=officeSuites().map(r=>{
    const [x,y]=position(r)
    return {suite:r,contains:(u,v)=>u>=baseX+x*scale&&u<baseX+(x+1586)*scale&&v>=baseY+y*scale&&v<baseY+(y+922)*scale}
   })
   shiftBoard.paint([],width,height,[])
   return
  }
  ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale)
  ctx.drawImage(room,0,0,1586,922);desktop();decorate(suite)
  const anchors=[]
  const occupied=new Set(moving.filter(m=>!m.entering).map(m=>m.from))
  const walkers=moving.sort((a,b)=>a.y-b.y)
  for(const m of walkers){
   courier(m)
   if(!m.back){
    const received=m.give>.05
    const [x,y]=received?seatAt(m.to).seating.anchor:[m.x,m.y]
    anchors.push([...project(x,y-160),inside?(received?trip.destination:m.source):m.job.i])
   }
  }
  const desks=suite.desks.map((role,i)=>({role,i,seat:seatAt(i)})).filter(Boolean)
   .sort((a,b)=>a.seat.center[1]-b.seat.center[1])
  points=[];actors=[]
  for(const {seat,i,role} of desks){
   const assignment=!transferInfo&&jobs.find(j=>j.room===i)
   const {anchor:[x,y],lift,facing}=seat.seating
   const active=inside&&i===focus&&!trip
   const part=active?time:assignment?.part??(inside?time:jobs[0]?.part)

   const [cx,cy]=project(x,y-111)
   if(!occupied.has(i)){
    if(i===6)person(role,x,y,true,true,1,0)
    else {
     const placeFile=()=>{if(!moving.some(m=>!m.back&&m.to===i))equipment(i,role,Boolean(assignment||active))}
     if(i!==4)placeFile()
     workAt(i,role,x,y-lift,facing===5,part)
     if(i===4)placeFile()
    }
    if(!inside&&scale>.31){
     ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='center'
     const label=colleagues[role][0]+' · '+roleName(role),size=ctx.measureText(label).width+20
      ctx.translate(x+(i===3?70:0),y+(i===3?-15:12));ctx.scale(1/scale,1/scale)
     ctx.fillStyle='#172532';ctx.beginPath();ctx.roundRect(-size/2,-10,size,20,6);ctx.fill()
     ctx.fillStyle=eventMap.roleStyle(role).slice(7,14);ctx.fillRect(-size/2+4,-5,4,10)
     ctx.fillStyle='white';ctx.fillText(label,2,4);ctx.restore()
    }
    actors.push({px:cx,py:cy,role,r:scale*43,height:scale*83})
    if(active||(!inside&&assignment))anchors.push([...project(x,y-151),active?role:assignment.i])
   }
   const [l,t,a,b]=seat.hit
   points.push({i,role,x:cx,y:cy,r:0,contains:(mx,my)=>mx>=ox+l*scale&&mx<=ox+(l+a)*scale&&my>=oy+t*scale&&my<=oy+(t+b)*scale})
  }
  ctx.restore()
  shiftBoard.paint(jobs,width,height,anchors)
  if(crossing&&Math.abs(transferTime-.5)<.07){
   ctx.save();ctx.globalAlpha=1-Math.abs(transferTime-.5)/.07
   ctx.fillStyle='#243e37';ctx.fillRect(0,0,width,height);ctx.restore()
  }
  get('percent').textContent=Math.round(zoom*100)+'%'
  get('progress').style.width=(100*time)+'%'
 }
 function seatAt(i){
  return i===6?{center:[415,422],hit:[360,263,109,160],seating:{anchor:[415,422],lift:0}}:seats[place[i]]
 }
 return {floorPlan,render,pan,isOverview:()=>overview,overview(v){overview=v;draw()},reset(){overview=false;if(get("campus"))get("campus").textContent="Planta geral";pan[0]=pan[1]=0}}
}
