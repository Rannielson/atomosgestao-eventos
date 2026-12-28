// Each rule is linked to an entry, a dated checklist item or an explicit action.
// Shared obligations use one clock and retain both identifiers from the matrix.
function createSlaTracker({now,due,fmt,elapsedTime,getState}){
 const state=()=>getState()
 const config=()=>state().slaConfig||{}
 const split=value=>value?value.split(' '):[]
 const localDate=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)
 const fields={
  indemnity:['Início da indenização','Primeira entrega da documentação','Aprovação dos documentos (5.4.4)'],
  invoice:['Início da cobrança fiscal','Entrega do veículo','Conclusão do reparo'],
  prepaid:['Fechamento após antecipação integral','Confirmação de quitação na entrega','Pagamento antecipado'],
  quota:['Prazo adicional da cota','A definir','Emissão do boleto','Vencimento inicial','Ciência do AR'],
  refusal:['Início do aviso de negativa','A definir','Recebimento do AR','Recebimento do parecer'],
  ordinal:['Contagem dos dias de cobrança','Dia do fato é o 1º dia','Dia seguinte é o 1º dia'],
  survey:['Pesquisa em D+1','Dia corrido','Dia útil'],
  rework:['Prazo do retrabalho','Previsão informada pela oficina','Prazo local']
 }
 const editable=['S10','S13','C03','C05','P06','P07','P10','T03']
 const defaults={S10:'d',S13:'d',C03:'d',P06:'d',P07:'d'}
 const shortUnits={h:'horas',d:'dias corridos',u:'dias úteis'}
 const setting=k=>Number(config()[k]||0)
 function period(code){
  if(code==='T03'||code==='P07'&&!setting('quota')||code==='C05'&&!setting('refusal'))return slaCatalog[code].period
  return config()[code]||(code==='P07'?'15d':null)||slaCatalog[code].period.replace('?',defaults[code]||'d')
 }
 function description(code){
  if(code==='FAST')return setting('fastHours')?setting('fastHours')+' h corridas':'Meta a definir'
  if(code==='T07')return setting('survey')?'D+1 útil':'D+1 corrido'
  if(code==='P07'&&!setting('quota'))return 'Início a definir · '+(config().P07?parseInt(config().P07)+' '+shortUnits[config().P07.slice(-1)]:'15 dias corridos adicionais')
  if(code==='C05'&&!setting('refusal'))return 'Recebimento a definir'
  if(editable.includes(code)&&code!=='T03'){
   const value=period(code)
   if(value==='evento')return 'Por ocorrência · sem limite definido'
   const n=parseInt(value), unit=value.slice(-1)
   const units=n===1?{h:'hora',d:'dia corrido',u:'dia útil'}:shortUnits
   const suffix=config()[code]?' · local':defaults[code]?' · provisório':''
   return n+' '+units[unit]+suffix
  }
  return slaCatalog[code].duration
 }
 function definitions(){
  const list=[]
  function bind(code,starts,ends,options={}){
   const entry={...slaCatalog[code],code,starts:split(starts),ends:split(ends),...options}
   entry.ids=[...new Set([...entry.starts,...entry.ends,...split(options.also)])]
   list.push(entry)
  }
  bind('S01','1 2.1','2.1',{alias:'C01',trigger:'1:3',check:'2.1:0',contact:true})
  bind('S02','2.2 2.4','2.2 2.3',{check:'2.2:1',arrive:'2.3',stop:'2.AR'})
  bind('C02','2.2 2.4 5.2.3 5.2.4 5.4.3','2.2 2.4 5.2.3 5.2.4 5.4.3',{check:'2.2:0 2.4:0 5.2.3:0 5.2.4:0 5.4.3:0',contact:true,own:true})
  bind('S03','2.AR 2.P','2.3 2.7',{trigger:'2.AR:1',arrive:'2.3 2.7'})
  bind('S04','2.P 2.7','2.7',{expiry:true,arrive:'2.7'})
  bind('PREC','4.0','4.1',{arrive:'4.1',own:true})
  const decisions='3.1.5 3.1.4 4.2.7 4.2.6 5.4 5.3.4'
  bind('S05','2.5',decisions,{
   arrive:decisions,stop:'4.5.1 5.8.4',
   also:'3.1 3.1.2 3.1.3 4.0 4.1 4.2 4.2.1 4.2.2 4.2.3 4.2.4 4.2.5 5.1 5.1.2 5.2 5.2.1 5.2.2 5.2.3 5.2.4 5.2.5 5.2.6 5.3 5.3.1 5.3.2 5.3.3'
  })
  bind('S06','4.2.2 5.3','4.2.2 5.3 5.3.1',{check:'4.2.2:2 5.3:2',arrive:'5.3.1',stop:'4.2.3'})
  bind('C03','4.2.2 5.3','4.2.2 5.3',{repeat:true,contact:true,own:true,closeCheck:'4.2.2:2 5.3:2'})
  bind('P05','3.1.3 4.2.5 5.3.3','3.1.3 4.2.5 5.3.3',{check:'3.1.3:0 4.2.5:0 5.3.3:0',own:true})
  bind('C05','3.1.4 4.2.6 5.3.4','3.1.4 4.2.6 5.3.4',{explicit:true,fromLabel:fields.refusal[1+setting('refusal')]})
  bind('P06','4.2.8','4.2.8 4.AR',{trigger:'4.2.8:0',check:'4.2.8:1',arrive:'4.AR'})
  bind('P07','4.AR','4.3 4.C',{fromLabel:fields.quota[1+setting('quota')],arrive:'4.3 4.C'})
  bind('S07','4.3.1 4.3.2','4.3.2',{trigger:'4.3.1:0',check:'4.3.2:2',ownEnd:true})
  bind('S08','4.3.2 4.R','4.R',{trigger:'4.3.2:1',check:'4.R:2',stop:'4.3.2'})
  bind('S09','4.3.8','4.3.8',{check:'4.3.8:3'})
  bind('T01','4.B','4.B',{check:'4.B:0'})
  bind('S10','4.B 4.P','4.P',{trigger:'4.B:0',check:'4.P:0'})
  bind('T02','4.L','4.L',{check:'4.L:0',own:true})
  bind('S11','4.A','4.A',{check:'4.A:0'})
  const repair={arrive:'4.V',stop:'4.4.3 5.1',also:'4.4.2 4.XQ'}
  bind('T03','4.4 4.4.1','4.V',repair)
  bind('C04','4.4 4.4.1','4.4 4.4.1 4.V',{...repair,repeat:true,check:'4.4.1:1',contact:true})
  bind('P09','4.4 4.4.1','4.4 4.4.1 4.V',{...repair,repeat:true})
  bind('P08','4.4 4.4.1','4.4 4.4.1 4.V',{...repair,repeat:true,check:'4.4.1:0'})
  bind('P10','4.4 4.4.1 4.4.2','4.4 4.4.1 4.4.2',{explicit:true,optional:true,stop:'4.V 4.4.3'})
  bind('T04','4.V','4.V',{check:'4.V:1',own:true})
  bind('C07','4.V','4.V',{check:'4.V:0',contact:true,own:true})
  bind('S12','3.V 4.V 4.Q','3.V 4.Q',{alias:'T05',trigger:'4.V:2',check:'3.V:1 4.Q:1',arrive:'4.XQ',ownEnd:true})
  const delivery={trigger:'4.E:1',also:'4.S'}
  bind('T06','4.E 3.E 4.S','4.E 3.E 4.S',{...delivery,check:'4.E:2 3.E:2'})
  bind('T07','4.E 3.E 4.S','4.S 3.E',{...delivery,alias:'C08',check:'4.S:0'})
  bind('T08',setting('invoice')?'4.V 3.E 4.N':'4.E 3.E 4.N','3.E 4.N',{trigger:setting('invoice')?'':'4.E:1',fromLabel:fields.invoice[1+setting('invoice')]})
  bind('C06','5.4','5.4',{check:'5.4:0',contact:true,own:true})
  bind('S13',setting('indemnity')?'5.4.4':'5.4.2','5.7.7 5.8',{check:'5.7.7:1',arrive:'5.8',stop:'5.8.4',fromLabel:fields.indemnity[1+setting('indemnity')]})
  const pay='3.3.2 3.4.5 4.3.7 4.4.6 5.7.3 5.7.7'
  bind('T09',pay,pay,{check:split(pay).map(id=>id+':1').join(' '),own:true})
  bind('S14','3.4.5 4.4.6 5.7.7 3.4.6 4.4.8 5.8','3.4.6 4.4.8 5.8',{alias:'T10',trigger:'3.4.5:1 4.4.6:1 5.7.7:1',check:'3.4.6:1 4.4.8:1 5.8:0'})
  bind('P01','2.4 2.2','2.2',{check:'2.2:4',stop:'2.3 2.AR'})
  bind('P02','2.4 2.2','2.2',{check:'2.2:1',stop:'2.3 2.AR'})
  bind('P03','2.4 2.2','2.2',{check:'2.2:2',stop:'2.3 2.AR'})
  bind('P04','2.1 2.2','2.AR',{trigger:'2.1:0',arrive:'2.AR',stop:'2.3',also:'2.4'})
  return list
 }
 function timeline(){
  const visits=[]
  let entered=null, contacts=[]
  for(const entry of state().log){
   if(entry.what==='Contato simulado'){contacts.push(entry.t);continue}
   visits.push({...entry,start:entry.start??entered,end:entry.t,contacts})
   contacts=[]
   entered=entry.t
  }
  if(!state().done)visits.push({id:state().id,quote:state().quote,start:state().start,checkedAt:state().checkedAt,end:null,contacts})
  return visits
 }
 function checked(v,items){
  const check=split(items).find(item=>item.startsWith(v.id+':'))
  return check?v.checkedAt?.[check.split(':')[1]]:undefined
 }
 function limit(code,t,plan,rework=false){
  if(!t)return null
  if(code==='T03'&&rework&&setting('rework')&&config().T03)return due(t,config().T03+' ')
  if(['T03','T09'].includes(code))return plan||null
  if(code==='S04')return t
  let value=period(code)
  if(value.endsWith('c')){
   const date=new Date(t)
   if(code==='T07'&&setting('survey'))date.setTime(due(t,'1u '))
   else date.setDate(date.getDate()+parseInt(value)+(/^P0[1-4]$/.test(code)?setting('ordinal'):0))
   return date.setHours(23,59,59,999)
  }
  return due(t,value+' ')
 }
 function dateStart(t){return new Date(t).setHours(0,0,0,0)}
 function eligible(code,start){
  const end=limit(code,start)
  return code==='P04'?dateStart(end):end
 }
 function events(key){
  return state().slaEvents?.[key]||{}
 }
 function stamp(key,action,t){
  const data=state().slaEvents??={}
  const event=data[key]??={}
  if(action==='contact'||action==='change'){
   event[action]??=[]
   event[action].push(t)
  }else{
   if(action==='planned'&&event.planned&&event.planned!==t){
    event.revisions??=[]
    event.revisions.push(event.planned)
   }
   event[action]=t
  }
 }
 function startTime(rule,v,visits,i,key){
  const code=rule.code
  const previous=visits[i-1]
  const trigger=split(rule.trigger).some(item=>item.startsWith(v.id+':'))
  if(trigger)return checked(v,rule.trigger)
  if(code==='P07'){
   if(!setting('quota'))return null
   if(setting('quota')===3)return checked(v,'4.AR:0')||events(key).start
   const issue=previous?.checkedAt?.[0]
   if(setting('quota')===1)return issue
   if(setting('quota')===2)return limit('P06',issue)
  }
  if(rule.explicit)return events(key).start
  if(code==='S04'){
   const receipt=checked(visits[i-2]||{},'2.AR:1')||previous?.start
   if(v.id==='2.P')return limit('S03',checked(previous||{},'2.AR:1')||v.start)
   return previous?.id==='2.P'?limit('S03',receipt):v.start
  }
  if(code==='S14'&&['4.N','3.E','5.7.4'].includes(previous?.id)&&setting('prepaid')){
   const paid=visits.slice(0,i).findLast(item=>['3.3.2','4.3.7','5.7.3'].includes(item.id))
   return paid?.checkedAt?.[1]||paid?.end
  }
  if(code==='P04'&&v.id==='2.2'){
   const request=visits.slice(0,i).findLast(item=>item.id==='2.1')
   return request?.checkedAt?.[0]||request?.end||v.start
  }
  return v.start
 }
 function addCycles(result,active,until,closed){
  const rule=active.rule
  let start=active.start
  const cut=closed||until
  const contacts=[...new Set(active.contacts)].filter(t=>t>=start&&t<=cut).sort((a,b)=>a-b)
  function advance(t){
   return rule.code==='P08'?limit('P08',t)+1:t
  }
  function expireBefore(time){
   let end=limit(rule.code,start)
   while(end<time){
    result.push({...active,start,limit:end,status:'Ciclo vencido',end:null})
    start=rule.code==='P08'?end+1:end
    end=limit(rule.code,start)
   }
  }
  for(const t of contacts){
   expireBefore(t)
   if(t<start)continue
   result.push({...active,start,end:t,limit:limit(rule.code,start)})
   start=advance(t)
  }
  expireBefore(cut)
  if(start>cut&&closed)return
  result.push({...active,start,limit:limit(rule.code,start),status:closed?'Ciclo encerrado':'',end:closed})
 }
 function runs(){
  const result=[]
  const visits=timeline()
  for(const rule of definitions()){
   const code=rule.code
   let active=null
   visits.forEach((v,i)=>{
    const next=visits[i+1]
    // Uma simulação iniciada no meio da análise pode informar a data real de 2.5.
    if(i===0&&code==='S05'&&state().approvalAt&&split(rule.also).includes(v.id)){
     active={rule,key:'S05-'+state().approvalAt,start:state().approvalAt,id:'2.5',contacts:[]}
    }
    if(!active&&rule.starts.includes(v.id)){
     const key=code+'-'+v.start
     const start=startTime(rule,v,visits,i,key)
     if(!start&&!rule.explicit&&code!=='P07')return
     const rework=code==='T03'&&visits[i-1]?.id==='4.XQ'
     active={rule,key,start,id:v.id,rework,contacts:[]}
    }
    if(!active)return
    const manual=events(active.key)
    const arrival=next&&split(rule.arrive).includes(next.id)
    const dropped=next&&(['2.6','3.4.7','4.4.9','5.8.3'].includes(next.id)||next.id==='5.8.2'&&code!=='S05')
    const stopped=next&&split(rule.stop).includes(next.id)
    const leaving=next&&(rule.own||rule.ownEnd&&rule.ends.includes(v.id))
    const terminal=!next&&v.end
    if(code==='T08'&&manual.exempt){
     result.push({...active,end:manual.exempt,status:'Dispensado · documentos completos'})
     active=null
     return
    }
    let end=checked(v,rule.check)||manual.end
    if(rule.contact&&!rule.repeat&&rule.ends.includes(v.id)&&v.contacts.length)end=Math.min(end||Infinity,v.contacts[0])
    if(code==='S04'){
     if(next?.id==='2.3'){active=null;return}
     if(v.id==='2.7')end=v.start
     if(active.start>now()&&!end)return
    }
    if(code==='P10'){
     const changes=manual.change||[]
     const updates=manual.contact||[]
     changes.forEach((start,n)=>{
      const finish=updates[n]
      result.push({...active,start,end:finish,limit:limit(code,start),status:!finish&&stopped?'Sem confirmação':''})
     })
     if(stopped||dropped||terminal)active=null
     else if(!next&&changes.length===updates.length)result.push({...active,start:null,status:'Sob demanda'})
     return
    }
    if(rule.repeat){
     if(rule.contact&&rule.ids.includes(v.id)&&!split(rule.arrive).includes(v.id))active.contacts.push(...v.contacts)
     if(checked(v,rule.check))active.contacts.push(checked(v,rule.check))
     const closed=checked(v,rule.closeCheck)||((arrival||leaving||stopped||dropped||terminal)&&v.end)
     if(closed||!next){
      active.contacts.push(...(manual.contact||[]))
      addCycles(result,active,now(),closed||null)
      active=null
     }
     return
    }
    if(!end&&arrival)end=v.end
    if(code==='P06'&&next?.id==='4.AR'&&!checked(v,rule.check))end=limit(code,active.start)
    if(code==='S03'&&next?.id==='2.7')end=limit(code,active.start)
    if(code==='S14'&&v.id==='5.8'&&next?.id==='5.8.1')end=v.end
    if(!end&&!dropped&&!stopped&&!leaving&&!terminal&&next)return
    let status=''
    if(!end&&(stopped||dropped))status='Interrompido'
    else if(!end&&(leaving||terminal))status='Sem confirmação'
    const base=limit(code,active.start,manual.planned,active.rework)
    result.push({...active,end,status,limit:base})
    active=null
   })
  }
  for(const v of visits){
   if(v.id!=='4.1'||!v.quote?.fast)continue
   const end=checked(v,'4.1:2')
   const rule={code:'FAST',name:'Meta interna · Esteira Fast',owner:'Analista',fromLabel:'Entrada na análise',toLabel:'Parecer registrado'}
   result.push({rule,id:v.id,key:'FAST-'+v.start,start:v.start,end,limit:setting('fastHours')?due(v.start,setting('fastHours')+'h '):null,status:v.end&&!end?'Interrompido':''})
  }
  return result
 }
 function progress(r){
  if(r.status)return r.status
  if(!r.start)return 'Aguardando início'
  if(!r.limit)return r.end?'Concluído · sem limite':'Prazo a definir'
  if((r.end||now())>r.limit)return 'Fora do prazo'
  if(r.end&&/^P0[1-4]$/.test(r.rule.code)&&r.end<dateStart(r.limit))return 'Antes do dia previsto'
  return r.end?'No prazo':'Em andamento'
 }
 function tools(r){
  const {rule,key,start}=r
  const manual=events(key)
  const action=(name,text)=>`<button data-act="stamp/${key}/${name}">${text}</button>`
  if(rule.optional&&(r.end||r.status==='Sem confirmação'))return ''
  if(rule.optional)return start?action('contact','Registrar aviso ao associado'):action('change','Registrar alteração relevante')
  if(r.end||r.status)return ''
  if(rule.repeat&&start>now())return ''
  if(rule.repeat)return action('contact',rule.toLabel)
  if(rule.code==='C05'&&!setting('refusal'))return 'Defina o início em Configurar SLA.'
  if(rule.code==='T08')return action('end',rule.toLabel)+action('exempt','Documentação completa · dispensar cobrança')
  if(rule.explicit&&!start)return action('start',rule.fromLabel)
  if(!start)return ''
  if(rule.period==='agenda'){
   const value=manual.planned?localDate(manual.planned)+'T'+new Date(manual.planned).toTimeString().slice(0,5):''
   return `<label>Previsão informada<input type="datetime-local" value="${value}" data-schedule="${key}"></label>`
  }
  if(rule.explicit||['T06','T07','T08'].includes(rule.code))return action('end',rule.toLabel)
  return ''
 }
 function decisionBalance(limit){
  const t=now()
  if(t>limit)return ['Atraso corrido',elapsedTime(limit,t)]
  let days=0,cursor=t
  while(days<5){
   const following=due(cursor,'1u ')
   if(following>limit)break
   days++
   cursor=following
  }
  const rest=limit-cursor
  const daysLabel=days===1?'1 dia útil':days+' dias úteis'
  const hours=Math.floor(rest/3600000),minutes=Math.floor(rest/60000)%60
  const time=[hours?hours+' h':'',minutes?minutes+' min':''].filter(Boolean).join(' ')
  if(rest>=86400000||!days)return ['Tempo restante (corrido)',elapsedTime(t,limit)]
  return ['Tempo restante até a decisão',daysLabel+(time?' e '+time:'')]
 }
 function summary(r,controls=false){
  const {rule,start,end,limit,key}=r
  const status=progress(r)
  const line=(title,value)=>'<div>'+title+'<b>'+value+'</b></div>'
  const late=status.includes('vencido')||status==='Fora do prazo'
  const balance=rule.code==='S05'&&limit&&!end&&!r.status
   ?line(...decisionBalance(limit)):''
  const revisions=events(key).revisions||[]
  return `<div class="sla-row"><b>${rule.name}</b> · <span class="${late?'late':''}">${status}</span>
   <div>${rule.owner} · ${description(rule.code)}${rule.page?' · p. '+rule.page:''}</div>
   <div class="time-fields">${line(rule.fromLabel,start?fmt(start):'Sem registro')}${line(rule.toLabel,end?fmt(end):'—')}${limit?line(rule.code==='S05'?'Vencimento da decisão':'Limite',fmt(limit)):''}${balance}${start&&!r.status?line('Tempo corrido',elapsedTime(start,end)):''}</div>
   ${revisions.length?'Previsões anteriores · '+revisions.map(fmt).join(' / '):''}${controls?tools(r):''}</div>`
 }
 function stageRules(id){return definitions().filter(rule=>rule.ids.includes(id))}
 function scope(rule,id){
  if(rule.repeat)return 'Recorrente'
  if(rule.starts.includes(id)&&rule.ends.includes(id))return 'Início e fim'
  if(rule.ends.includes(id))return 'Fim'
  if(rule.starts.includes(id))return 'Início'
  return 'Acompanhamento'
 }
 function marker(id){
  const titles=stageRules(id).map(rule=>scope(rule,id)+' · '+rule.name)
  if(id==='2.5')titles.unshift('Aprovação documental')
  if(!titles.length&&state().prefs[id])titles.push('Prazo local')
  return titles.join(' • ')
 }
 function panel(id,controls=false){
  const records=runs()
  const rows=[]
  if(['2.5','4.0','4.1'].includes(id))rows.push('<div class="sla-row">As 24 horas da precificação já estão incluídas nos 5 dias úteis. A passagem ao Analista mantém o vencimento original.</div>')
  if(id==='4.1'&&state().quote?.fast){
   const fast=records.findLast(r=>r.rule.code==='FAST')
   if(fast)rows.push(summary(fast))
  }
  if(id==='2.5'){
   const approval=timeline().findLast(v=>v.id==='2.5')
   rows.push('<div class="sla-row"><b>Documentação de abertura aprovada</b> · '+(approval?.start?fmt(approval.start):'Registro na aprovação')+'</div>')
  }
  for(const rule of definitions()){
   const last=records.findLast(r=>r.rule.code===rule.code)
   const related=rule.ids.includes(id)
   if(controls&&rule.code==='S05'&&!last&&split(rule.also).includes(id)&&split(rule.also).includes(timeline()[0]?.id)){
    const first=timeline()[0].start
    const max=localDate(first)+'T'+new Date(first).toTimeString().slice(0,5)
    rows.push(`<div class="sla-row">Simulação iniciada após a etapa 2.5. Informe a aprovação para calcular o vencimento.<label>Aprovação documental (2.5)<input type="datetime-local" id="approvalAt" max="${max}"></label></div>`)
   }
   const active=last&&!last.end&&(!last.status||last.status==='Sob demanda')
   if(!related&&!(controls&&active))continue
   const role=related?scope(rule,id):'Em curso'
   const info=`<div class="sla-row"><b>${rule.name}</b> · ${description(rule.code)}<div>${rule.fromLabel} → ${rule.toLabel}</div><div>${rule.owner}${rule.page?' · p. '+rule.page:''}</div></div>`
   const show=last&&(last.id===id||!rule.starts.includes(id)||controls||rule.trigger||rule.repeat)
   rows.push(`<div class="sla-part"><span class="sla-tag">${role} · ${rule.code}${rule.alias?' / '+rule.alias:''}</span>${show?summary(last,controls):info}</div>`)
  }
  if(id!=='4.0'&&state().prefs[id])rows.push('<div class="sla-part">Prazo local da etapa · '+parseInt(state().prefs[id])+' '+shortUnits[state().prefs[id].split(' ')[0].slice(-1)]+'</div>')
  if(!rows.length)return ''
  return `<div class="milestone"><div class="sla-heading"><i class="sla-clock"></i>Marco de SLA</div>${rows.join('')}</div>`
 }
 function history(){
  const sorted=runs().sort((a,b)=>b.start-a.start)
  return '<article><h3>Marcos de SLA</h3>'+ (sorted.map(r=>summary(r)).join('')||'<p>Aguardando o primeiro marco.</p>')+'</article>'
 }
 function settings(){
  const selectors=Object.entries(fields).map(([key,[title,...options]])=>
   `<label>${title}<select name="${key}">${options.map((text,i)=>`<option value="${i}" ${setting(key)===i?'selected':''}>${text}</option>`).join('')}</select></label>`).join('')
  const periods=editable.map(code=>{
   const value=config()[code]||''
   const selected=value.slice(-1)
   const choices=Object.entries(shortUnits).map(([unit,label])=>`<option value="${unit}" ${unit===selected?'selected':''}>${label}</option>`).join('')
   const hint=code==='T03'?'Retrabalho':slaCatalog[code].name
   return `<label>${code} · ${hint}<div class="sla-pair"><input type="number" min="1" max="3650" name="${code}" aria-label="${hint}" placeholder="${(code==='P07'?15:parseInt(slaCatalog[code].period))||'A definir'}" value="${parseInt(value)||''}"><select name="${code}unit" aria-label="Unidade de ${hint}"><option value="">Padrão</option>${choices}</select></div></label>`
  }).join('')
  return `<form id="sla-config"><div class="sla-heading"><i class="sla-clock"></i>Configurar marcos de SLA<button type="button" data-act="dismissSla" aria-label="Fechar configurações">×</button></div>
   <div class="sla-scroll"><p>As regras locais recalculam a simulação e seu histórico a partir das datas registradas. O padrão provisório usa dias corridos onde o calendário está em aberto.</p>
   <h3>Prazo total para decisão</h3><p>Os 5 dias úteis começam na aprovação documental (2.5) e incluem as 24 horas corridas da precificação. A análise, a suspensão e a retomada mantêm o vencimento original.</p><h3>Colisão · Esteira Fast</h3>
   <div class="sla-grid"><label>Limite inclusivo (R$)<input name="fastLimit" type="number" min="0.01" step="0.01" required value="${config().fastLimit??5000}"></label><label>Meta de análise (horas corridas)<input name="fastHours" type="number" min="1" max="119" placeholder="A definir" value="${config().fastHours||''}"></label></div>
   <p>O limite vale para novas classificações. A meta Fast conta da entrada em 4.1 até o parecer e mantém o SLA geral de 5 dias úteis.</p>
   <h3>Início e contagem</h3><div class="sla-grid">${selectors}</div>
   <h3>Prazos configuráveis</h3><p>Informe a quantidade e a unidade. Deixe ambos em branco para usar o padrão. O prazo adicional da cota e o aviso de negativa dependem da escolha do início.</p>
   <div class="sla-grid">${periods}</div>
   <label>Feriados para dias úteis · DD/MM/AAAA, separados por vírgulas<input name="holidays" placeholder="01/01/2027, 25/12/2027" value="${(config().holidays||[]).join(', ')}"></label>
   <details><summary>Consultar as 42 referências e o prazo interno de precificação</summary>${definitions().map(r=>`<p><b>${r.code}${r.alias?' / '+r.alias:''} · ${r.name}</b> · ${description(r.code)}<br>${r.fromLabel} → ${r.toLabel}</p>`).join('')}</details></div>
   <div class="sla-save"><span role="alert"></span><button class="green">Salvar configurações</button></div></form>`
 }
 function configure(form){
  const values=new FormData(form)
  const updated={fastLimit:Number(values.get('fastLimit')),fastHours:Number(values.get('fastHours'))}
  for(const k of Object.keys(fields))updated[k]=Number(values.get(k))
  for(const code of editable){
   const n=values.get(code), unit=values.get(code+'unit')
   if(unit&&!n&&defaults[code])updated[code]=(code==='P07'?15:parseInt(slaCatalog[code].period))+unit
   else if(Boolean(n)!==Boolean(unit))return 'Preencha quantidade e unidade de '+code+'.'
   else if(unit)updated[code]=n+unit
  }
  if(updated.rework&&!updated.T03)return 'Defina o prazo local de retrabalho em T03.'
  updated.holidays=values.get('holidays').split(',').map(d=>d.trim()).filter(Boolean)
  for(const d of updated.holidays){
   const iso=d.split('/').reverse().join('-')
   const day=new Date(iso+'T12:00')
   if(!/^\d{2}\/\d{2}\/\d{4}$/.test(d)||!Number.isFinite(+day)||localDate(day)!==iso)return 'Confira os feriados no formato DD/MM/AAAA.'
  }
  state().slaConfig=updated
 }
 return {panel,history,stamp,runs,timeline,marker,settings,configure,description,eligible,stageRules}
}
