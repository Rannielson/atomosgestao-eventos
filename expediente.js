// Each floor plan is populated from one section of the flowchart.
let suites
function officeSuites(){
 if(suites)return suites
 if(typeof eventMap==='undefined'||!officeSteps['1'])return []
 const palettes=['#008f95','#316bc6','#9955ce','#b36a23','#14835e','#a44772','#2873a2','#617629','#8a5c44']
 const layouts=[[0,3],[1,2,4,5,0,3],[2,1,4,3,0,5],[0,3,2,4,5,1],[4,0,2,3,1,5],[0,1,4,3,5,2,6],[0,2,1,4,3,5],[3,2,1,0,5],[2]]
 suites=eventMap.rooms.map(({name,codes},id)=>{
  const roles=[...new Set(codes.map(c=>officeSteps[c].role))]
  const desks=[]
  roles.forEach((role,n)=>desks[layouts[id][n]??n]=role)
  return {name,id,codes,roles,desks,color:palettes[id]}
 })
 return suites
}
function suiteOf(step){return officeSuites().find(r=>r.codes.includes(step?.code))}
function deskFor(step){
 const room=suiteOf(step)
 return room?room.desks.indexOf(step.role):step.room
}
function transfer(a,b){
 const origin=suiteOf(a),targetRoom=suiteOf(b)
 return {origin,targetRoom,from:deskFor(a),to:deskFor(b),source:a.role,destination:b.role,cross:origin!==targetRoom}
}
function roleName(name){return name==='Comprador'?'Compras':name}
// One simulated collision follows the default links in the flowchart.
function createShift(){
 const q={name:'Colisão',code:'1',color:'#00766f',period:8400,ms:0,history:[]}
 let focus=-1,paused=false
 const activeId=()=>'EVT-0042'
 const panel=get('shift')
 const card=document.createElement('button')
 card.style.setProperty('--case',q.color)
 card.innerHTML='<b>EVT-0042 · Colisão</b><span></span><i></i>'
 card.onclick=()=>follow(0)
 panel.append(card)
 const route=document.createElement('select')
 route.id='officeRoute'
 route.setAttribute('aria-label','Fluxo após aprovação da documentação')
 for(const [id,{name}] of Object.entries(trainingCases))route.add(new Option(name,id))
 route.value='4.0'
 route.onchange=()=>start('1')
 panel.append(route)
 function start(code){
  if(code.startsWith('3.'))route.value='3.1'
  if(code.startsWith('4.'))route.value='4.0'
  if(code.startsWith('5.')||code.startsWith('6.'))route.value='5.1'
  window.tour?.reset(route.value)
  q.done=false
  q.ms=0;q.history=[];q.code=code;q.delivery=q.back=null
  focus=-1;paused=false;toggle.textContent='Ⅱ  Pausar'
  firm.reset();draw()
 }
 function nextCode(step){
  return trainingCases[route.value].edges[step.code]||step.next
 }
 function snapshot(){
  return {ids:[...q.history,q.code],scenario:route.value,part:q.done?1:Math.min(1,q.ms/q.period),done:q.done}
 }
 function finish(){
  if(q.done)return
  q.done=true;paused=true;q.ms=q.period;toggle.textContent='Rever'
  if(firmMode)tour.finish(snapshot())
 }
 const toggle=document.createElement('button')
 toggle.id='pauseShift'
 toggle.textContent='Ⅱ  Pausar'
 toggle.onclick=()=>{if(q.done)return start('1');paused=!paused;toggle.textContent=paused?'▶  Retomar':'Ⅱ  Pausar'}
 panel.append(toggle)
 function follow(i){
  focus=i
  q.delivery=q.back=null
  trail.splice(0,trail.length,...q.history)
  visit(q.code,!paused)
  elapsed=Math.min(duration-1,q.ms/q.period*duration)
  draw()
 }
 function adapt(step){
  if(!step?.code)return step
  if(focus<0)focus=0
  if(q.code!==step.code){if(q.done){paused=false;toggle.textContent='Ⅱ  Pausar'}q.done=false;q.ms=0;q.code=step.code;q.delivery=q.back=null}

  q.history=trail.slice()
  const next=nextCode(step)
  if(next===step.next)return step
  const options=step.options.filter(([,id])=>id!==next)
  if(step.next)options.unshift([officeSteps[step.next].title,step.next])
  return {...step,next,options}
 }
 function tick(delta){
  if(get('tourDialog')?.open||get('profile').open||get('officePlan')?.open)return
  if(selected>=0){
   if(focus===0)q.ms=trip?q.period:elapsed/duration*q.period
   return
  }
  if(paused)return
  q.ms+=delta*(firmMode?window.tour?.speed||1:1)
  if(q.ms>q.period*.37)q.back=null
  const step=officeSteps[q.code],next=officeSteps[nextCode(step)]
  if(firmMode&&q.ms>=q.period*.54&&!q.delivery&&next&&(deskFor(step)!==deskFor(next)||suiteOf(step)!==suiteOf(next))){
   q.delivery=transfer(step,next)
  }
  if(q.ms<q.period)return
  q.ms-=q.period
  q.back=q.delivery?.cross?null:q.delivery
  q.delivery=null
  if(!next||q.history.includes(next.code)||['2.6','3.4.7','4.4.9','5.8.3'].includes(q.code)){
   finish()
  }else{q.history.push(q.code);q.code=next.code}
 }
 function jobs(){
  const step=officeSteps[q.code]
  if(!step||selected>=0)return []
  const caption=activeId()+' · '+roleName(step.role)
  if(card.firstChild.textContent!==caption)card.firstChild.textContent=caption
  route.hidden=!firmMode
  if(card.children[1].textContent!==step.title)card.children[1].textContent=step.title
  card.lastChild.style.transform='scaleX('+q.ms/q.period+')'
  return [{i:0,room:firmMode?deskFor(step):step.room,seat:seatFor(step),step,
   delivery:q.delivery,back:q.back,part:q.ms/q.period,color:q.color,protocol:activeId()}]
 }
 function speech(step,part){
  if(!step)return ''
  if(firmMode&&window.tour&&step.code==='4.0')return tour.pricing()
  const previous=officeSteps[q.history.at(-1)]
  if(firmMode&&part<.21&&previous&&previous.role!==step.role)return tour.dialogue({source:previous.role,destination:step.role},true)
  if(part>.65&&step.next&&officeSteps[step.next].role!==step.role){
   const recipient=officeSteps[step.next].role
   return 'Vou passar o caso para '+({Atendimento:'o atendimento',Analista:'o analista',Regulador:'o regulador',Staff:'a equipe de apoio',Jurídico:'o jurídico',Comprador:'compras',Oficina:'a oficina',Financeiro:'o financeiro',Diretoria:'a diretoria',Controladoria:'a controladoria',Ouvidoria:'a ouvidoria',Coordenador:'a coordenação',Sindicante:'o sindicante'}[recipient]||recipient)+'.'
  }
  return officeLines[step.code]||'Estou conferindo os dados do evento.'
 }
 function paint(jobs,w,h,anchors){
  const inside=selected>=0
  const occupied=[]
   const jobTitle={Atendimento:'Recepcionista',Jurídico:'Advogado',Oficina:'Mecânico',Staff:'Assistente',Financeiro:'Analista financeiro',Comprador:'Comprador'}
  const labels=[]
  const blocks=firmMode?actors.map(a=>[a.px-a.r,a.py-a.height*.47,a.r*2,a.height*1.22]):points.map(p=>[p.x-p.r,p.y-14,p.r*2,28])
  const overlaps=(x,y,a,b)=> ([u,v,c,d])=>x<u+c+5&&x+a+5>u&&y<v+d+5&&y+b+5>v
  function bubble(x,y,role,msg,id,color,index){
   if(!msg||!Number.isFinite(x))return
   const small=w<760||h<360
   const font=small?11:inside?15:13
   const leading=font+4
   const width=Math.min(w-16,small?174:inside?290:220)
   const title=(inside&&jobTitle[role]?jobTitle[role]:role)+'  ·  '+id
   ctx.save()
   ctx.font='550 '+font+'px system-ui'
   const lines=['']
   for(const word of msg.split(' ')){
    let n=lines.length-1
    if(ctx.measureText(lines[n]+' '+word).width>width-24)lines.push(word)
    else lines[n]+=(lines[n]?' ':'')+word
   }
   const height=leading*(lines.length+1)+17
   const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
   const top=inside?6:small?99:108
   const bottom=h-height-(inside?6:small?122:74)
   let left,up,best=Infinity
   for(const dy of [0,-.5,-1,1,1.6,2,-2])for(const dx of [0,-.45,.45,-1,1]){
    const l=clamp(x-width/2+dx*width,6,w-width-6)
    const u=clamp(y-height-12+dy*(height+15),top,bottom)
    const score=anchors.filter(([ax,ay])=>overlaps(l,u,width,height)([ax-17,ay+2,34,50])).length*450+occupied.filter(overlaps(l,u,width,height)).length*10000+
     (inside?0:blocks.filter(overlaps(l,u,width,height)).length*150)+Math.abs(l+width/2-x)*.65+Math.abs(u+height-y)
    if(score<best){best=score;left=Math.round(l);up=Math.round(u)}
   }
   occupied.push([left,up,width,height])
   const outline='#1b2837'
   const edge=clamp(x,left+12,left+width-12)
   const foot=up>y?up:up+height
   const dist=Math.hypot(x-edge,y-foot)
   const ratio=Math.min(1,14/(dist||1))
   const tx=edge+(x-edge)*ratio,ty=foot+(y-foot)*ratio
   if(dist>14){
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(edge,foot);ctx.lineTo(x,y);ctx.stroke()
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill()
   }
   ctx.restore()
   labels.push(()=>{
   ctx.save()
   ctx.lineWidth=2
   ctx.strokeStyle=outline
   ctx.fillStyle='#fff'
   ctx.shadowColor='#10253933';ctx.shadowOffsetY=3
   ctx.beginPath();ctx.roundRect(left,up,width,height,8);ctx.fill();ctx.stroke()
   ctx.shadowColor='transparent'
   ctx.beginPath();ctx.moveTo(edge-7,foot);ctx.lineTo(tx,ty);ctx.lineTo(edge+7,foot);ctx.fill();ctx.stroke()
   ctx.fillStyle='#fff';ctx.fillRect(edge-6,foot-1.3,12,2.6)
   ctx.textAlign='left';ctx.textBaseline='top'
   ctx.fillStyle=color;ctx.fillRect(left+10,up+10,8,8)
   ctx.font='750 '+(font-1)+'px system-ui'
   ctx.fillText(title,left+24,up+7,width-31)
   ctx.font='550 '+font+'px system-ui';ctx.fillStyle=outline
   lines.forEach((line,i)=>ctx.fillText(line,left+10,up+8+(i+1)*leading,width-18))
   ctx.restore()
   })
   if(index>=0)targets.push({left,up,width,height,index})
  }
  targets=[]
  if(inside){
   const a=anchors.find(a=>a[2]!=='Você')
   if(a){
    const receiving=trip&&elapsed/duration>=(firmMode?.91:.78)
    const phrase=trip?(receiving?'Recebi o processo. Vou conferir os dados.':'Estou levando o processo para a próxima equipe.'):speech(current,elapsed/duration)
    bubble(a[0],a[1],firmMode&&window.tour?tour.identity(a[2]):a[2],firmMode&&trip?tour.dialogue(trip,receiving):phrase,activeId(),q.color,-1)
   }
  }else for(const job of jobs){
   const a=anchors.find(v=>v[2]===job.i)
   if(a){
    const move=firmMode&&job.delivery
    const received=move&&job.part>.96
    const msg=received?'Recebi o processo. Vou conferir os dados.':move?(move.cross?'Vou levar a pasta para a sala de '+move.targetRoom.name+'.':'Vou entregar a pasta para '+roleName(move.destination)+'.'):speech({...job.step,next:nextCode(job.step)},job.part)
    bubble(a[0],a[1],window.tour?tour.identity(received?move.destination:job.step.role):roleName(job.step.role),move?tour.dialogue(move,received):msg,job.protocol,job.color,job.i)
   }
  }
  labels.forEach(draw=>draw())
 }
 let targets=[]
 function target(e){
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  return targets.find(t=>x>=t.left&&x<=t.left+t.width&&y>=t.up&&y<=t.up+t.height)
 }
 return {start,snapshot,finish,skip(){if(q.done)return start("1");q.ms=q.period;const old=paused;paused=false;tick(0);paused=q.done||old;draw()},jobs,paint,follow,tick,adapt,activeId,target,release(){focus=-1},get paused(){return paused}}
}
