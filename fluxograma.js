const eventMap = (() => {
const width = 1440
const palette = ['#087679','#087679','#305aaa','#7847aa','#a15424','#286d55']
// Swatch, text on light surfaces, and label on the solid swatch.
const roleColors = {
 'Atendimento': ['#19c7db','#00606f','#062f37'],
 'Staff': ['#1254d9','#1245b0','#ffffff'],
 'Regulador': ['#8123c9','#6817ab','#ffffff'],
 'Comprador': ['#aed729','#425b00','#203000'],
 'Oficina': ['#88431e','#783714','#ffffff'],
 'Analista': ['#ff9220','#8b4000','#391b00'],
 'Sindicante': ['#c11179','#98115e','#ffffff'],
 'Jurídico': ['#ce162c','#ac1023','#ffffff'],
 'Diretoria': ['#20263b','#20263b','#ffffff'],
 'Financeiro': ['#008244','#006533','#ffffff'],
 'Controladoria': ['#ffda35','#715300','#352700'],
 'Ouvidoria': ['#ff98bb','#932556','#47122c'],
 'Coordenador': ['#596878','#425162','#ffffff']
}
function roleStyle(role){
 const [swatch,ink,label]=roleColors[role]||roleColors.Coordenador
 return `--role:${swatch};--role-ink:${ink};--role-label:${label}`
}
const roleChip = (role,escape) => `<span class="event-map-role" style="${roleStyle(role)}">${escape(role==='Comprador'?'Compras':role)}</span>`
const colors = {main:'#126b70',alt:'#8d5e1e',back:'#7846aa'}
// Rows follow the actual route. A separate group after a slash holds side branches.
const sections = [
 ['Abertura e triagem documental','1 2.1 2.3 2.5|2.4 2.2 2.AR 2.P 2.7 2.6'],
 ['Vidros e pequenos reparos','3.1 3.1.5 3.2.1 3.2.2 3.2.3 3.3.1|3.3.2 3.4.1 3.V 3.E 3.4.3 3.4.4|3.4.5 3.4.6/3.1.2 3.1.3 3.1.4 3.4.2 3.4.7'],
 ['Colisão · Análise e decisão','4.0 4.1 4.2 4.2.1 4.2.2|4.2.4 4.2.5 4.2.7 4.2.8 4.AR 4.C/4.2.3 4.2.6 4.5.1'],
 ['Colisão · Oficina e regulagem','4.3 4.3.1 4.3.2 4.R 4.3.3 4.3.4|4.3.5 4.3.6 4.3.7 4.3.8 4.B 4.P|4.T 4.L 4.A 4.X'],
 ['Colisão · Reparo e entrega','4.4 4.4.1 4.V 4.Q 4.E 4.S|4.N 4.4.4 4.4.5 4.4.6 4.4.8/4.4.2 4.4.3 4.XQ 4.4.7 4.4.9'],
 ['Indenização · Análise','5.1 5.1.2 5.2 5.2.1 5.2.6 5.3|5.3.1 5.3.2 5.3.3 5.4/5.2.2 5.2.3 5.2.4 5.2.5 5.3.4'],
 ['Indenização · Documentos e termo','5.4.1 5.4.2 5.4.4 5.4.5 5.5 5.5.1|5.5.2 5.6 5.6.1 5.6.2 5.6.3 5.6.4/5.4.3 5.4.6 5.4.7'],
 ['Indenização · Pagamento e conclusão','5.7 5.7.1 5.7.2 5.7.3 5.7.4 5.7.5|5.7.6 5.7.7 5.8 5.8.1/5.8.2 5.8.3 5.8.4'],
 ['Salvados','6.1 6.2 6.3 6.4']
]
const questions = {
 '3.1':'Parecer?', '3.1.3':'Decisão?', '3.2.1':'Acordo?', '3.3.1':'Antecipar?', '3.V':'Aprovado?', '3.E':'Há saldo?',
 '4.1':'Prosseguir?', '4.2.1':'Parecer?', '4.2.2':'Concluída?', '4.2.3':'Retomar?', '4.2.4':'Amparo?', '4.2.5':'Decisão?',
 '4.2.8':'Cota paga?', '4.AR':'Quitada?', '4.R':'Reparável?', '4.3.3':'Aprovado?', '4.3.4':'Provisionar?',
 '4.3.6':'Antecipar?', '4.3.7':'Há peças?', '4.L':'Conforme?', '4.4.1':'Concluído?', '4.4.2':'Aceito?', '4.Q':'Aprovado?', '4.N':'Quitado?',
 '5.2':'Prosseguir?', '5.2.1':'Pendência?', '5.2.2':'Retomar?', '5.2.3':'Completa?', '5.2.6':'Parecer?', '5.3.2':'Amparo?',
 '5.3.3':'Decisão?', '5.4.2':'Completa?', '5.4.5':'Débitos?', '5.4.6':'Negociar?', '5.7.2':'Financiado?', '5.7.4':'Há saldo?', '5.8.1':'Salvados?'
}
const shared = new Set(['2.6','3.4.7','4.4.9','5.8.2','5.8.3'])
const parse = (raw) => {
 const [id, caption] = raw.replace(/^!/,'').split(':')
 return {id, caption}
}
const pointList = (points) => points.map(p=>p.join(',')).join(' ')
function paintBand(title, spec, index, data, active, matches, escape, marker, fastLimit) {
 const [route,branches] = spec.split('/')
 const rows = route.split('|').map(row=>row.split(' '))
 if(branches)rows.push(branches.split(' '))
 const ids = rows.flat()
 const accent = palette[Number(ids[0][0])-1]
 const arrows = []
 const elements = []
 const labels = []
 const markers = Object.entries(colors).map(([type,color])=>`<marker id="map-${index}-${type}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker>`).join('')

 function line(points,type='main',head=true){
  const marker = head ? `marker-end="url(#map-${index}-${type})"` : ''
  arrows.push(`<polyline points="${pointList(points)}" fill="none" stroke="${colors[type]}" stroke-width="1.7" ${type==='back'?'stroke-dasharray="6 4"':''} ${marker}/>`)
 }
 function label(x,y,text,type='main'){
  labels.push(`<text x="${x}" y="${y}" text-anchor="middle" fill="${colors[type]}">${escape(text)}</text>`)
 }
 function card(id,x,y){
  const hint=marker(id)
  const stage=data[id]
  const terminal=!stage.edges.length||shared.has(id)
  const classes=['event-map-card']
  if(terminal)classes.push('terminal')
  if(id===active)classes.push('current')
  if(matches&&!matches.has(id))classes.push('dimmed')
  elements.push(`<button type="button" class="${classes.join(' ')}" style="left:${x-89}px;top:${y-34}px;${roleStyle(stage.role)}" data-act="see/${id}" data-map-node="${id}" title="${hint?escape('Marco de SLA · '+hint):''}" aria-label="${escape(id+' '+stage.title+' · '+stage.role)}${hint?' · Marco de SLA':''}">${hint?'<i aria-hidden="true" class="sla-clock"></i>':''}<small>${escape(stage.role)} · ${id}</small><strong>${escape(stage.title)}</strong></button>`)
 }
 function decision(x,y,text){
  elements.push(`<div class="event-map-decision" style="left:${x-68}px;top:${y-37}px"><span>${escape(text)}</span></div>`)
 }
 function destination(x,y,edge,type,symbol='→'){
  const title=data[edge.id].title
  const caption=edge.caption||(edge.id==='5.4.2'?'Receber documentos':title)
  elements.push(`<button type="button" class="event-map-link ${type}" style="left:${x-102}px;top:${y-16}px" data-act="locate/${edge.id}" title="${escape(title)}">${escape(caption)} <b>${type==='back'?'↶':symbol} ${edge.id}</b></button>`)
 }
 function opening(){
  // The right corner leads to the choice of coverage. Missing documents
  // follow their own right-to-left route beneath the initial checks.
  card('1',120,100)
  card('2.1',360,100)
  decision(600,100,'Retorno?')
  card('2.3',840,100)
  decision(1080,100,'Documentos válidos?')
  card('2.5',1320,100)
  for(const [from,to] of [[209,271],[449,532],[668,751],[929,1012],[1148,1231]]){
   line([[from,100],[to,100]])
  }
  label(710,90,'Sim')
  label(1190,90,'Sim')
  line([[1320,134],[1320,229]])
  decision(1320,266,'Tipo de evento?')
  const routes=data['2.5'].edges.map(parse).filter(edge=>!shared.has(edge.id))
  routes.forEach((edge,i)=>{
   const y=222+i*44
   const type=i?'alt':'main'
   line([[1252,266],[1225,266],[1225,y],[1192,y]],type)
   destination(1090,y,edge,type,'←')
  })
  card('2.4',840,266)
  card('2.2',600,266)
  card('2.AR',360,266)
  card('2.6',120,266)
  line([[1080,137],[1080,168],[953,168],[953,266],[929,266]],'alt')
  label(1012,158,'Não','alt')
  line([[600,137],[600,232]],'alt')
  label(600,187,'Sem retorno','alt')
  line([[751,266],[689,266]],'back')
  label(720,287,'Sem envio','back')
  line([[511,266],[449,266]],'alt')
  label(480,254,'10º dia','alt')
  line([[840,232],[840,134]],'back')
  line([[689,235],[720,235],[720,192],[840,192]],'back',false)
  label(781,182,'Documentos recebidos','back')
  label(879,220,'Reenvio','back')
  line([[320,134],[320,191],[120,191],[120,232]],'alt')
  label(208,181,'Desistência','alt')
  line([[72,232],[72,158],[280,158],[280,134]],'back')
  label(165,149,'Reabertura em até 48 h','back')
  card('2.P',120,422)
  card('2.7',600,422)
  line([[360,300],[360,349],[120,349],[120,388]],'alt')
  label(240,339,'Recebimento confirmado','alt')
  line([[209,422],[511,422]],'alt')
  label(360,411,'15 dias sem manifestação','alt')
  line([[120,456],[120,494],[720,494],[720,274]],'back',false)
  arrows.push('<path d="M720 274 Q738 266 720 258 V235" stroke="#7846aa" stroke-width="1.7" stroke-dasharray="6 4" fill="none"/>')
  line([[449,288],[470,288],[470,354],[720,354]],'back',false)

  label(397,486,'Documentação regularizada','back')
  for(const [x,y] of [[720,354],[720,235],[840,192]]){
   arrows.push(`<circle cx="${x}" cy="${y}" r="3" fill="${colors.back}"/>`)
  }
  return 520
 }
 function lanes(){
  let top=56
  rows.forEach((row,rowIndex)=>{
   const sideBranch=branches && rowIndex===rows.length-1
   if(sideBranch){
    label(123,top+8,'Caminhos alternativos','alt')
    top+=26
   }
   const direction=rowIndex%2 ? -1 : 1
   const y=top+34
   let bottom=top+68
   let turn=null
   row.forEach((id,col)=>{
    const x=direction===1?124+(col+(row[0]==='4.0'&&col>0?1:0))*238:1314-col*238
    card(id,x,y)
    const edges=data[id].edges.map(parse).filter(edge=>!shared.has(edge.id))
    const last=col===row.length-1
    const next=last?rows[rowIndex+1]?.[0]:row[col+1]
    const forward=edges.find(edge=>edge.id===next)
    const choices=edges.filter(edge=>edge!==forward)
    const fork=edges.length>1
    if(fork){
     line([[x,y+34],[x,y+55]])
     decision(x,y+92,questions[id]||'Próxima etapa?')
    }
    if(id==='4.0'){
     line([[x+89,y-16],[x+387,y-16]])
     label(x+238,y-25,'Esteira Fast · até '+fastLimit)
     line([[x+89,y+16],[x+387,y+16]],'alt')
     label(x+238,y+32,'Convencional · acima de '+fastLimit,'alt')
    }else if(forward && last){
     turn={x,fork,caption:forward.caption}
    }else if(forward){
     if(fork){
      const bend=x+direction*119
      line([[x+direction*68,y+92],[bend,y+92],[bend,y],[x+direction*149,y]])
      if(forward.caption)label(bend,y+112,id==='4.AR'?'Cancelar?':forward.caption)
     }else line([[x+direction*89,y],[x+direction*149,y]])
    }
    const port=y+(fork?129:34)
    const first=port+40
    if(choices.length){
     const links=choices.map(edge=>{
      const earlier=ids.includes(edge.id)&&ids.indexOf(edge.id)<=ids.indexOf(id)
      const type=earlier||edge.id==='2.1'||edge.id==='4.1'||edge.id==='4.3.3'?'back':forward||edge!==edges[0]?'alt':'main'
      return {edge,type}
     })
     line([[x,port],[x,first-16]],links[0].type)
     links.forEach(({edge,type},i)=>destination(x,first+37*i,edge,type))
    }
    bottom=Math.max(bottom,choices.length?first+37*(choices.length-1)+16:port)
   })
   top=bottom+64
   if(turn){
    const {x,fork,caption}=turn
    if(fork){
     const outside=x+direction*116
     line([[x+direction*68,y+92],[outside,y+92],[outside,top-32],[x,top-32],[x,top]])
    }else line([[x,y+34],[x,top]])
    if(caption)label(x,top-40,caption)
   }
  })
  return top-18
 }
 const sharedLinks = [...new Set(ids.flatMap(id=>data[id].edges.map(parse).map(edge=>edge.id)).filter(id=>shared.has(id)))]
 const bandHeight=index===0?opening():lanes()+(sharedLinks.length?15:0)
 return `<div class="event-map-band" style="--phase:${accent};height:${bandHeight}px">
 <div class="event-map-band-header"><h3>${escape(title)}</h3><div class="event-map-roles">${[...new Set(ids.map(id=>data[id].role))].map(role=>roleChip(role,escape)).join('')}</div></div>
 <svg width="${width}" height="${bandHeight}" aria-hidden="true"><defs>${markers}</defs>${arrows.join('')}${labels.join('')}</svg>
 ${elements.join('')}${index&&sharedLinks.length?`<div class="event-map-shared">Saídas da fase ${sharedLinks.map(id=>`<button type="button" data-act="locate/${id}">${escape(data[id].title)} → ${id}</button>`).join('')}</div>`:''}
 </div>`
}
function draw(data, active, phase, query, normalize, escape, marker, fastLimit) {
 const term = normalize(query.trim())
 const matches = term ? new Set(Object.keys(data).filter(id=>normalize(id+' '+data[id].title+' '+data[id].role+' '+(data[id].keywords||'')).includes(term))) : null
 const bands = sections.map(([title,spec],i)=>{
  if(phase && !spec.split(/[ |\/]/).some(id=>id.startsWith(phase)))return ''
  if(matches && !spec.split(/[ |\/]/).some(id=>matches.has(id)))return ''
  return paintBand(title,spec,i,data,active,matches,escape,marker,fastLimit)
 }).join('')
 return `<div class="event-map-wrap">
 <div class="event-map-toolbar"><div><h1>Gestão de eventos</h1><p>Fluxograma operacional</p></div>
 <div class="event-map-legend"><span class="main">Percurso principal</span><span class="alt">Alternativa</span><span class="back">Retorno</span></div>
 <div class="event-map-zoom"><button type="button" data-act="slaSettings"><i class="sla-clock"></i> Marco de SLA · Configurar</button><button type="button" data-act="mapzoom/out" aria-label="Diminuir zoom">−</button><button type="button" data-act="mapzoom/in" aria-label="Aumentar zoom">+</button><button type="button" data-act="mapzoom/fit">Enquadrar largura</button></div></div>
 <div class="event-map-rolebar"><b>Responsáveis</b><div class="event-map-roles">${Object.keys(roleColors).map(role=>roleChip(role,escape)).join('')}</div></div>
 <div class="event-map-scroll" tabindex="0" aria-label="Fluxograma. Arraste ou role para explorar as fases.">
 <div class="event-map-paper">${bands||'<p>Nenhuma etapa encontrada para esta busca.</p>'}</div></div>
 </div>`
}
function phaseName(id){
 return sections.find(([,spec])=>spec.split(/[ |\/]/).includes(id))?.[0]
}
return { draw, width, roleStyle, phaseName, rooms:sections.map(([name,spec])=>({name,codes:spec.split(/[ |\/]/)})) }
})()



