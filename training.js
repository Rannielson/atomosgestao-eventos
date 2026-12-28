const indemnityEdges={'5.2.6':'5.4','5.7.2':'5.7.5','5.8.1':'6.3'}
const trainingCases={
 '4.0':{name:'Colisão convencional',cost:12400,edges:{}},
 fast:{name:'Colisão · Esteira Fast',cost:3800,edges:{}},
 pending:{name:'Documentação pendente',cost:9700,edges:{'2.1':'2.2','2.2':'2.AR','2.AR':'2.P','2.P':'2.3'}},
 inquiry:{name:'Sindicância',cost:18600,edges:{'4.2.1':'4.2.2','4.2.4':'4.2.7'}},
 refused:{name:'Evento negado',cost:0,edges:{'4.2.1':'4.2.5','4.2.5':'4.2.6'}},
 loss:{name:'Perda total',cost:47900,edges:{'4.R':'5.1',...indemnityEdges,'5.8.1':'6.1'}},
 '5.1':{name:'Roubo ou furto',cost:52300,edges:{'2.5':'5.1',...indemnityEdges}},
 '3.1':{name:'Vidros e pequenos reparos',cost:1250,edges:{'2.5':'3.1'}}
}
const colleagues={
 Atendimento:['Ana','Recepcionista','Headset'],Staff:['Caio','Assistente','Crachá'],Regulador:['Davi','Regulador','Tablet'],
 Jurídico:['Lia','Advogada','Pasta'],Analista:['Bia','Analista','Óculos'],Comprador:['Rui','Compras','Telefone'],
 Oficina:['Leo','Mecânico','Ferramentas'],Diretoria:['Hugo','Diretor','Gravata'],Financeiro:['Ivo','Financeiro','Calculadora'],
 Controladoria:['Clara','Controladora','Planilha'],Sindicante:['Raul','Sindicante','Lupa'],Coordenador:['Nina','Coordenação','Prancheta'],Ouvidoria:['Eva','Ouvidoria','Headset']
}
function createTraining({db,blank,due,fmt,elapsedTime,brl,textFor,threshold,config,quote,price}){
 const get=id=>document.getElementById(id)
 const node=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el}
 const main=document.querySelector('main')
 const hud=node('div','training');main.append(hud)
 hud.innerHTML='<div id="lesson"><div class="tmline"><b id="simTime"></b><select id="tempo" aria-label="Velocidade da simulação"><option value="1">1×</option><option value="1.5" selected>1,5×</option><option value="2">2×</option><option value="3">3×</option><option value="4">4×</option><option value="8">8×</option></select></div><div id="folder"></div><button id="milestones"></button><div class="mobileCase"><button id="openPhone">Mensagens do associado</button><div id="chat"></div></div></div><div id="tourTools"><button id="campus">Planta geral</button><button id="directory">Salas</button><button id="forward">Avançar →</button><button id="metrics">Resumo</button><button id="replay">Reiniciar</button></div>'
 const modal=node('dialog','trainingModal');modal.id='tourDialog';document.body.append(modal)
 function display(title){
  const close=node('button','exitTour','Fechar ×');close.onclick=()=>modal.close()
  modal.replaceChildren(close,node('h2','',title))
  if(!modal.open)modal.showModal()
 }
 let map=false,start,scenario,model,lastKey='',lastChat='',tone
 const hour=3600000
 function reset(key){
  scenario=trainingCases[key];start=new Date().setHours(9,0,0,0)
  const value=key==='fast'?Math.min(3800,threshold()):Math.max(scenario.cost,threshold()+1500)
  price(value);lastKey='';lastChat='';map=false;get('campus').textContent='Planta geral'
 }
 reset('4.0')
 const identity=r=>(colleagues[r]?.[0]||'Equipe')+' · '+roleName(r)
 const name=r=>colleagues[r]?.[0]||roleName(r)
 function pricing(){
  const q=quote()
  return q?'Pelas fotos, estimo '+brl(q.value)+'. '+(q.fast?'Vou priorizar na Esteira Fast.':'Vou encaminhar para análise interna.'):'Estou estimando o reparo pelas fotos.'
 }
 function dialogue(move,received){
  const {source,destination}=move
  if(received)return 'Recebi, '+name(source)+'! '+(destination==='Analista'&&quote()?.fast?'Vou priorizar esta análise.':'Vou conferir a pasta.')
  if(source==='Regulador'&&destination==='Analista'&&quote())return name(destination)+', estimei '+brl(quote().value)+'. '+(quote().fast?'É uma análise Fast.':'Confira a cobertura, por favor.')
  return name(destination)+', estou levando a pasta EVT-0042 '+(move.cross?'até a sala '+(move.targetRoom.id+1)+'.':'para você.')
 }
 function hours(id){
  return ({'1':.25,'2.1':.5,'2.2':240,'2.AR':24,'2.P':48,'2.3':3,'2.5':.25,'4.0':quote()?.fast?2:18,'4.1':quote()?.fast?2:20,'4.2.2':144,'4.2.8':24,'4.3.2':24,'4.P':72,'4.4':48,'4.4.1':48,'4.S':24,'5.4.1':48,'5.6.2':24,'5.7.6':72})[id]??3
 }
 const short=ms=>{const m=Math.floor(ms/60000);return [m>=1440?Math.floor(m/1440)+'d':'',m>=60?Math.floor(m%1440/60)+'h':'',m%60||m<60?(m%60)+'min':''].filter(Boolean).join(' ')}
 function simulate(s){
  const demo={...blank(),slaConfig:config(),quote:quote()},messages=[]
  let t=start
  const sim=createSlaTracker({now:()=>t,due,fmt,elapsedTime,getState:()=>demo})
  for(const [index,id] of s.ids.entries()){
   const stage=db[id],complete=index<s.ids.length-1||s.done,part=complete?1:s.part
   const entry=t,span=hours(id)*hour
   t=entry+Math.round(span*part)
   const checkedAt=stage.tasks.map((_,i)=>entry+Math.round(span*(i+1)/(stage.tasks.length+1))).map(v=>v<=t?v:null)
   Object.assign(demo,{start:entry,id,checkedAt})
   const msg=textFor(stage,demo)
    .replaceAll('[prazo de envio]','10')
    .replaceAll('XX dias corridos','10 dias corridos')
    .replaceAll('[R$ XX,XX]',brl(id==='3.2.2'?150:1200))
    .replaceAll('[XX dias / XX/XX/XXXX]','4 dias')
    .replaceAll('[XX dias]',id==='4.2.2'?'30 dias':'15 dias')
    .replaceAll('[Inserir lista de documentos conforme o tipo de evento]','• Documento de identificação do titular\n• Comprovante de titularidade do veículo\n• Dados bancários do titular')
    .replaceAll('[XX/XX/XXXX]',new Date(entry+(id==='5.7.2'?78:72)*hour).toLocaleDateString('pt-BR'))
   if(msg&&part>=.27&&!['4.2.5','5.3.3','4.3.8'].includes(id)){
    const stamp=entry+Math.round(span*.27)
    messages.push({id,time:stamp,msg})
    demo.log.push({id,t:stamp,what:'Contato simulado'})
   }
   if(complete)demo.log.push({id,checkedAt,start:entry,t,quote:demo.quote})
  }
  if(s.done)demo.done=t
  const runs=sim.runs()
  const measured=runs.filter(r=>r.start&&r.end&&r.limit&&!r.status)
  const good=measured.filter(r=>r.end<=r.limit)
  const marks=[]
  for(const r of runs){
   if(r.start&&r.start<=t)marks.push({t:r.start,label:'Início · '+r.rule.name})
   if(r.end&&r.end<=t)marks.push({t:r.end,label:'Fim · '+r.rule.name})
  }
  marks.sort((a,b)=>b.t-a.t)
  return {runs,marks,t,entry:demo.start,messages,measured,good,s}
 }
 function status(code){
  if(['4.2.6','5.3.4','3.1.4','2.7'].includes(code))return ['Negado ou encerrado','#dc4652']
  if(['2.2','2.AR','2.P','2.4','5.4.3','5.2.4'].includes(code))return ['Pendência','#dc4652']
  if(['4.2.2','4.2.4','5.3','5.3.1'].includes(code))return ['Sindicância','#9538ce']
  if(['2.5','4.2.7','3.1.5','5.4','4.4.8','3.4.6','5.8.1'].includes(code))return ['Aprovado ou concluído','#198653']
  if(/Aguardando|pendente|solicita|cotação/i.test(db[code].title))return ['Aguardando providência','#e8ae24']
  return ['Em análise','#3275dc']
 }
 function chat(el,all=false){
  el.replaceChildren()
  if(!model.messages.length)el.append(node('p','emptyChat','Aguardando a primeira comunicação.'))
  for(const m of model.messages){
   const b=node('div','note')
   b.append(node('b','',m.id+' · '+fmt(m.time)),node('p','',m.msg))
   el.append(b)
  }
  if(!all)el.scrollTop=el.lastElementChild?.offsetTop||0
 }
 function update(s){
  if(!s.ids.length||!db[s.ids.at(-1)])return
  const code=s.ids.at(-1)
  const key=[s.ids.join(','),s.scenario,quote()?.value,Math.floor(s.part*60),s.done].join('|')
  if(lastKey===key)return
  lastKey=key
  model=simulate(s)
  const {t,runs,marks,messages}=model
  const [label,color]=status(code);tone=color
  get('folder').style.setProperty('--folder',tone)
  get('folder').textContent=label+' · '+identity(db[code].role)
  get('simTime').textContent='Dia '+(1+Math.round((new Date(t).setHours(0,0,0,0)-new Date(start).setHours(0,0,0,0))/86400000))+' · '+fmt(t).slice(-5)+' · Simulação'
  const b=get('milestones')
  const active=runs.filter(r=>!r.end&&!r.status&&r.start&&r.start<=t)
  const mark=marks.find(m=>m.t>=model.entry)
  b.replaceChildren(node('b','',mark?'⚑ Marco de SLA':'Prazos e marcos ›'))
  if(mark)b.append(node('span','',mark.label))
  for(const r of active.sort((a,b)=>(a.limit||Infinity)-(b.limit||Infinity)).slice(0,2)){
   b.append(node('span',r.limit&&r.limit<t?'late':'',(r.rule.code==='S05'?'Decisão · 5 dias úteis':r.rule.code==='PREC'?'Precificação · 24 h':r.rule.name)+' · '+(!r.limit?'A definir':r.limit>=t?r.rule.code==='S05'?'até '+fmt(r.limit):'restam '+short(r.limit-t):'atraso de '+short(t-r.limit))))
  }
  if(!mark&&!active.length)b.append(node('span','',marks[0]?.label||'Sem contagem ativa'))
  get('openPhone').textContent='Associado · '+messages.length+' mensagens ↗'
  const signature=messages.map(m=>m.id).join(',')
  if(signature!==lastChat||!get('chat').children.length){chat(get('chat'));lastChat=signature}
 }
 function summary(){
  if(!model)return
  const {s,measured,good,messages,t}=model
  display(s.done?'Simulação concluída':'Resumo parcial')
  modal.append(node('p','',scenario.name+' · EVT-0042 · '+officeSteps[s.ids.at(-1)].title))
  const grid=node('div','stats')
  const cost=scenario===trainingCases.fast||scenario===trainingCases['4.0']?quote()?.value:scenario.cost
  for(const [k,v] of [['Tempo simulado',short(t-start)],['Etapas visitadas',s.ids.length],['Profissionais',new Set(s.ids.map(id=>db[id].role)).size],['SLAs no prazo',measured.length?Math.round(100*good.length/measured.length)+'% ('+good.length+'/'+measured.length+')':'Sem medições'],['Mensagens',messages.length],['Custo simulado',brl(cost||0)]]){
   const item=node('div','');item.append(node('small','',k),node('b','',v));grid.append(item)
  }
  modal.append(grid,node('p','fine','Durações e custos fictícios para treinamento. O percentual considera apenas os prazos encerrados com início, fim e limite registrados. Nenhuma mensagem é enviada.'))
  const replay=node('button','primary','Reiniciar cenário')
  replay.onclick=()=>{modal.close();if(selected>=0)show(-1);shiftBoard.start('1')}
  modal.append(replay,node('h3','','Percurso'))
  s.ids.forEach(id=>modal.append(node('p','visitRow',officeSteps[id].title+' · '+identity(db[id].role))))
 }
 get('folder').title='Amarelo · aguardando | Azul · análise | Verde · aprovado | Vermelho · pendência | Roxo · sindicância'
 get('tempo').onchange=e=>officeSpeed=Number(e.target.value)
 get('campus').onclick=()=>{map=!firm.isOverview();get('campus').textContent=map?'Seguir processo':'Planta geral';firm.overview(map)}
 get('directory').onclick=()=>firm.floorPlan()
 get('forward').onclick=()=>shiftBoard.skip()
 get('replay').onclick=()=>shiftBoard.start('1')
 get('metrics').onclick=summary
 get('openPhone').onclick=()=>{display('Celular do associado');modal.append(node('p','fine','Mensagens de treinamento. Datas, valores e prazos ilustrativos. Nenhum envio real.'));const all=node('div','allChat');modal.append(all);chat(all,true)}
 get('milestones').onclick=()=>{
  display('Marcos de SLA')
  modal.append(node('p','fine','Relógio simulado · '+fmt(model.t)+' · As 24 h da precificação estão incluídas nos 5 dias úteis contados a partir da aprovação em 2.5.'))
  for(const r of model.runs.slice().reverse()){
   const b=node('div','visitRow')
   b.append(node('b','',r.rule.code+' · '+r.rule.name),node('p','',['Início '+(r.start?fmt(r.start):'pendente'),'Limite '+(r.limit?fmt(r.limit):'a definir'),'Fim '+(r.end?fmt(r.end):'pendente')].join('  ·  ')),node('strong',r.limit&&(r.end||model.t)>r.limit?'late':'',r.status||(!r.limit?'Sem limite calculado':(r.end||model.t)>r.limit?'Fora do prazo':r.end?'No prazo':'Em andamento')))
   modal.append(b)
  }
 }
 return {reset,identity,pricing,dialogue,update,finish(s){update(s);summary()},get speed(){return officeSpeed},get color(){return tone},get model(){return model}}
}
