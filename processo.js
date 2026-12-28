;(()=>{
const root=get('unified'), db=jrData
const groups=['','Assistência 24h','Abertura','Vidros e pequenos reparos','Colisão','Indenização','Salvados']
const roles={A:'Atendimento',S:'Staff',J:'Jurídico',T:'Analista',D:'Diretoria',R:'Regulador',B:'Comprador',F:'Financeiro',O:'Oficina',Q:'Ouvidoria',I:'Sindicante',C:'Controladoria',G:'Coordenador'}
const order=[]
function add(ids,r,scene,sla,tasks,next,title){
 for(const id of ids.split(' ')){
 const x=db[id]??={title}
 Object.assign(x,{id,role:roles[r],scene,sla,tasks:tasks.split('|'),edges:next?next.split('|'):[]})
 order.push(id)
 }
}
add('1','A','aviso','Abertura do protocolo','Identificar associado e benefícios no SGA|Verificar vítimas, estado de saúde e motivo do evento|Orientar sobre cota, cota dobrada, canais e prazos|Registrar protocolo aberto','2.1','Assistência 24h')
add('2.1','A','protocolo','24h Primeiro contato após abertura','Orientar envio dos documentos aplicáveis e registrar solicitação','2.3:Documentos recebidos|2.2:Sem retorno')
add('2.2','A','pendencia','5d Pendência documental','Telefonar em até 24h da identificação e registrar no SGA|Repetir contato no 3º e 5º dias corridos|Registrar pendência parcial ou integral no 6º dia|Confirmar ausência até o 9º dia e remeter ao Jurídico no 10º','!2.3:Recebidos|2.AR:Encaminhar ao Jurídico')
add('2.AR','J','notificar','','Enviar AR ou e-mail e registrar envio|Confirmar recebimento e registrar data de ciência','2.P:Recebimento confirmado|!2.3:Regularizado','Notificação documental')
add('2.P','A','notificar','15d Após ciência do AR ou e-mail','Confirmar fim do prazo sem manifestação e arquivar evidências','!2.3:Documentação recebida|2.7:Cancelar por inatividade','Prazo de regularização')
add('2.3','A','triagem','','Conferir integridade, legibilidade e compatibilidade|Confirmar recebimento por telefone e registrar no SGA|Separar triagem de análise técnica','2.5:Aprovar|!2.4:Reprovar')
db['2.3'].tasks.unshift(...documents.map(d=>d.join(' · ')))
db['2.3'].tasks.push(emailCheck)
add('2.4','A','pendencia','24h Solicitar correção','Identificar itens incorretos e comunicar a pendência','2.3:Reenvio recebido|2.2:Sem retorno')
add('2.5','A','enviar','','Registrar aprovação e encaminhar conforme o tipo de evento','3.1:Vidros ou pequenos reparos|4.0:Colisão com reparo|5.1:PT, roubo, furto ou incêndio')
add('2.6 3.4.7 4.4.9 5.8.3','A','desistiu','48h Reabertura · regra da simulação','Anexar termo de desistência assinado e comunicar arquivamento','2.1:Reabrir a pedido')
add('2.7','A','cancelar','Imediato após prazo jurídico','Registrar cancelamento definitivo no SGA','')
add('3.1','T','analise',slaCatalog.S05.duration,'Verificar benefício, danos e elegibilidade|Registrar parecer','3.1.5:Aprovar|3.1.2:Suspender|3.1.3:Consultar Jurídico|3.1.4:Negar')
add('3.1.2','A','pendencia','','Esclarecer e registrar pendências','3.1:Reanalisar')
add('3.1.3','J','juridico','2u Parecer','Anexar parecer jurídico','3.1.5|3.1.4')
add('3.1.4 4.2.6 5.3.4','J','negado','','Formalizar motivo e parecer|Comunicar negativa e anexar evidências no SGA · e-mail e AR para roubo ou furto','')
add('3.1.5','T','parecer','','Registrar aprovação','3.2.1')
add('3.2.1','R','regular','','Comparar orçamentos e validar serviço','3.2.2|3.4.2')
add('3.2.2','S','cota','','Informar valor, vencimento e boleto ou Pix|Confirmar quitação','3.2.3')
add('3.2.3','S','financeiro','','Solicitar reserva e informar prestador','3.3.1')
add('3.3.1','F','financeiro','','Confirmar reserva de recursos','3.4.1:Sem antecipação|3.3.2:Antecipar')
const pay='Conferir valores, comprovantes fiscais e dados bancários|Efetuar pagamento e anexar comprovante ao histórico'
add('3.3.2','F','pagar','Conforme programação',pay,'3.4.1')
add('3.4.1','S','oficina','','Registrar oficina, serviço executado e fotos','3.V')
add('3.V','R','qualidade','1u Vistoria de qualidade','Conferir fotos e serviço contra orçamento|Aprovar vistoria antes da retirada','3.E:Liberar entrega|!3.4.1:Corrigir','Vistoria de qualidade')
add('3.E','S','entrega','Mesmo dia da entrega','Anexar termo assinado, fotos e nota fiscal|Validar custos e solicitar pesquisa D+1','3.4.3:Saldo pendente|3.4.6:Pagamento já comprovado','Entrega e conferência')
add('3.4.2','J','juridico','','Registrar acordo e termo assinado','3.4.3')
add('3.4.3','S','financeiro','','Conferir o saldo, descontar antecipações e solicitar o pagamento','3.4.4')
add('3.4.4','F','financeiro','','Confirmar o valor e a data de pagamento agendada','3.4.5')
add('3.4.5','F','pagar','Conforme programação',pay,'3.4.6')
add('3.4.6 4.4.8','F','fim','1u Após pagamento','Confirmar entrega ou acordo e quitação de todas as pendências|Registrar finalização no SGA','')
add('4.0','R','precificar',slaCatalog.PREC.duration,'Conferir fotos e identificar as áreas atingidas|Estimar peças, pintura e mão de obra pelos danos visíveis|Confirmar o valor e a esteira antes de encaminhar ao analista','4.1:Análise Interna','Precificação')
db['4.0'].desc='O Regulador estima o custo do reparo pelas fotos. O valor orienta a prioridade da análise e será conferido depois com o orçamento da oficina.'
db['4.0'].keywords=db['4.1'].keywords='Esteira Fast convencional precificação'
const analysis='Conferir documentação, CNH, veículo e envolvidos|Validar cobertura, nexo e relatório da assistência|Registrar inconsistências e parecer técnico'
add('4.1','T','analise',slaCatalog.S05.duration,analysis,'4.2|4.2.3')
add('4.2','T','analise','','Registrar relatos dos envolvidos','4.2.1')
add('4.2.1','D','parecer','','Registrar deliberação e necessidade de análise externa','4.2.7:Aprovar|4.2.2:Investigar|4.2.5:Parecer jurídico|4.2.3:Suspender')
const inv='Registrar solicitação e evidências|Atualizar associado a cada 15 dias|Receber relatório e anexos'
add('4.2.2','I','sindicancia','30d Sindicância',inv,'4.2.4|!4.2.3:Suspender')
add('4.2.3','T','pendencia','','Registrar motivo, solicitar e receber esclarecimentos','4.1:Retomar análise|4.2.2:Retomar sindicância')
add('4.2.4','D','parecer','','Conferir conclusões e registrar parecer','4.2.7|4.2.5')
add('4.2.5','J','juridico','2u Parecer','Conferir relatório e anexar parecer ao SGA','4.2.7|4.2.6|4.5.1')
add('4.2.7','T','parecer','','Registrar aprovação e orientar associado','4.2.8')
add('4.2.8','S','cota','15d Prazo inicial da cota','Emitir boleto e orientar associado|Confirmar baixa antes de prosseguir','4.3:Quitada|!4.AR:Não paga no prazo')
add('4.AR','J','cobranca','§ 13.2 · confirmar termo inicial dos 15 dias adicionais','Enviar AR e registrar ciência','4.3:Pagamento confirmado|4.C:Analisar cancelamento','Cobrança da cota')
add('4.C','J','cancelacota','','Validar contagem do prazo adicional com o Jurídico|Registrar ausência de manifestação e cancelamento','', 'Cancelamento da cota')
add('4.3','S','oficina','','Apresentar oficinas credenciadas e verificar carro reserva','4.3.1')
add('4.3.1','S','oficina','','Registrar escolha e entrada do veículo na oficina','4.3.2')
add('4.3.2','O','orcamento','48h Desde a entrada na oficina','Staff acompanha recebimento|Anexar orçamento original, peças, quantidades, preços, mão de obra e previsão','4.R')
add('4.R','R','regular','3u Após recebimento do orçamento','Validar fotos, nexo, peças, recuperação e substituição|Conferir mão de obra, duplicidades e custos negociados|Anexar regulagem, justificativas, exceções e classificação final','4.3.3:Reparável|5.1:Perda total · acima de 75%|!4.3.2:Revisar orçamento','Regulação técnica')
add('4.3.3','D','parecer','','Registrar decisão sobre orçamento','4.3.4:Aprovar|4.R:Revisar')
add('4.3.4','R','lista','','Liberar relação aprovada de peças e serviços','4.3.5|4.3.8:Sem antecipação|4.A:Sem peças')
add('4.3.5','S','financeiro','','Indicar evento, valor, favorecido e condição de pagamento','4.3.6')
add('4.3.6','F','financeiro','','Registrar provisão e data prevista','4.3.7:Antecipar|4.3.8:Comprar peças|4.A:Sem peças')
add('4.3.7','F','pagar','Conforme programação',pay,'4.3.8|4.A:Sem peças')
add('4.3.8','B','precos','5u Cotação em 1 a 5 dias úteis','Conferir lista aprovada, referências e quantidades|Cotar com 5 ou mais fornecedores quando possível|Comparar preço, frete, garantia, condições e prazo|Anexar cotações e justificar escolha','4.B')
add('4.B','B','pedido','2u Autorização de compra','Validar autorização e vínculo com o evento','4.P','Autorização de compra')
add('4.P','B','pedido','2d Compra','Registrar pedido, fornecedor e rastreio','4.T','Pedido de peças')
add('4.T','B','rastrear','Conforme fornecedor','Acompanhar entrega e comunicar alterações à oficina e ao Staff','4.L:Recebido','Rastreamento')
add('4.L','B','receber','1u Após recebimento','Confirmar com oficina itens, quantidades e integridade|Arquivar comprovante e nota','4.A|!4.X:Divergência','Conferência das peças')
add('4.X','B','troca','','Registrar avaria e solicitar troca','4.T','Troca de peças')
add('4.A','O','reparo','1u Autorização do reparo','Validar autorização e disponibilidade dos itens','4.4','Liberação do reparo')
add('4.4','S','reparo','Conforme prazo da oficina','Registrar início e comunicar previsão de entrega','4.4.1')
add('4.4.1','S','reparo','5d Contato com oficina e associado','Monitorar diariamente e registrar fotos e andamento|Atualizar oficina e associado a cada 5 dias corridos ou quando houver alteração','4.V:Reparo concluído|4.4.1:Novo acompanhamento|4.4.2:Complemento|4.4.3:Acordo')
db['4.4.1'].desc='Registrar a previsão de entrega e antecipar a comunicação em caso de mudança.'
add('4.4.2','R','extra','','Anexar fotos e orçamento complementar|Validar nexo e custos adicionais','4.3.3:Submeter à Diretoria|4.4.1:Recusado')
add('4.4.3','J','juridico','','Validar condições e termo de acordo assinado','4.4.4')
add('4.V','A','visto','24h Após conclusão','Comunicar conclusão ao associado|Enviar link Visto à oficina e solicitar termo de quitação|Confirmar fotos no SGA','4.Q','Solicitar vistoria final')
add('4.Q','R','qualidade','1u Conferência da vistoria','Validar fotos, peças e serviços contra orçamento|Registrar aprovação técnica e segurança para entrega','4.E:Aprovar entrega|!4.XQ:Reprovar|4.4.7:Exceção autorizada','Vistoria de qualidade')
add('4.XQ','S','corrigir','','Registrar retrabalho, plano de ação e novo prazo|Comunicar oficina e associado','4.4.1','Correções da oficina')
add('4.4.7','S','entrega','','Anexar autorização formal e termo de ciência|Listar peças e prazos em aberto|Confirmar resolução de todas as pendências e nova validação técnica','4.E:Regularizado')
add('4.E','S','entrega','Mesmo dia da entrega','Agendar e comunicar retirada|Registrar entrega, fotos e termo assinado','4.S','Entrega do veículo')
add('4.S','Q','pesquisa','D+1 da entrega','Registrar pesquisa de satisfação, prazo e avaliação da oficina','4.N','Pesquisa de satisfação')
add('4.N','S','notas','2u Cobrar documentos da oficina','Conferir notas, termos assinados e fotos|Lançar peças e serviços e aprovar valores para rateio','4.4.4|4.4.8:Quitado anteriormente','Auditoria de custos')
add('4.4.4','S','financeiro','','Conferir o saldo, descontar antecipações e solicitar o pagamento','4.4.5')
add('4.4.5','F','financeiro','','Confirmar o valor e a data de pagamento agendada','4.4.6')
add('4.4.6','F','pagar','Conforme programação',pay,'4.4.8')
add('4.5.1 5.8.4','J','juridico','','Registrar número do processo judicial e acompanhamento','')
add('5.1','S','indenizacao','','Registrar motivo e solicitar reserva estimada','5.1.2')
add('5.1.2','F','financeiro','','Confirmar provisionamento inicial','5.2')
add('5.2','T','analise',slaCatalog.S05.duration,analysis,'5.2.1|5.2.2')
add('5.2.1','T','analise','','Documentar relatos de todas as partes','5.2.6|5.2.3|5.2.2')
add('5.2.2','T','pendencia','','Registrar suspensão e justificativa','5.2.3|5.2:Retomar')
add('5.2.3','A','pendencia','24h Solicitar pendências','Listar documentos e registrar solicitação','5.2.5:Completa|5.2.4:Incompleta')
add('5.2.4','A','triagem','','Informar itens faltantes','5.2.3')
add('5.2.5','T','analise','','Validar integridade e anexar documentos','5.2.6')
add('5.2.6','D','parecer','','Registrar decisão sobre análise externa','5.3|5.4:Aprovar|5.3.3:Parecer jurídico')
add('5.3','I','sindicancia','30d Sindicância',inv,'5.3.1')
add('5.3.1','T','sindicancia','','Conferir evidências e conclusões do relatório','5.3.2')
add('5.3.2','D','parecer','','Registrar deliberação','5.3.3|5.4')
add('5.3.3','J','juridico','2u Parecer','Anexar parecer e atualizar situação','5.4|5.3.4|5.8.4')
add('5.4','T','indenizacao','1u Comunicar aprovação','Confirmar amparo e comunicar aprovação da indenização','5.4.1')
add('5.4.1','A','indenizacao','','Solicitar documentos de ressarcimento','5.4.2')
add('5.4.2','A','triagem','','Registrar entrega da documentação e conferir anexos','5.4.4:Completa|5.4.3:Reprovar')
add('5.4.3','A','pendencia','24h Informar pendências','Registrar inconsistências e solicitar correção','5.4.2')
add('5.4.4','T','indenizacao','','Confirmar documentação válida e data de entrega','5.4.5')
add('5.4.5','S','indenizacao','','Conferir débitos, financiamento e saldo disponível','5.5:Regular|5.4.6:Dívida superior|5.4.7:Acordo')
add('5.4.6','S','indenizacao','','Solicitar comprovante de regularização','5.4.5:Reconsultar|5.4.7:Negociar')
add('5.4.7','J','juridico','','Formalizar ajuste e anexar acordo','5.5')
add('5.5','C','financeiro','','Validar deduções e valor líquido','5.5.1')
add('5.5.1','C','financeiro','','Solicitar previsão ao Financeiro','5.5.2')
add('5.5.2','F','financeiro','','Registrar data confirmada','5.6')
add('5.6','S','juridico','','Solicitar termo com valor e data','5.6.1')
add('5.6.1','J','juridico','','Conferir versão do termo','5.6.2')
add('5.6.2','A','juridico','','Enviar termo e orientar assinatura','5.6.3')
add('5.6.3','A','juridico','','Validar assinatura e anexar termo','5.6.4')
add('5.6.4','S','financeiro','','Encaminhar documentação e dados bancários','5.7')
add('5.7','F','financeiro','','Conciliar reserva inicial e valor definitivo','5.7.1')
add('5.7.1','F','financeiro','','Solicitar provisionamento definitivo sem duplicidade','5.7.2')
add('5.7.2','F','financeiro','','Confirmar provisão e agendar pagamento','5.7.3:Com financiamento|5.7.5:Sem financiamento')
add('5.7.3','F','pagar','Conforme programação',pay,'5.7.4')
add('5.7.4','S','indenizacao','','Anexar comprovação de baixa e recalcular saldo','5.7.5|5.8:Sem saldo')
add('5.7.5','F','financeiro','','Validar valor líquido e conta do associado','5.7.6')
add('5.7.6','F','financeiro','','Registrar agendamento e comunicar data','5.7.7')
add('5.7.7','F','pagar','Conforme programação',pay,'5.8')
add('5.8','F','fim','1u Após pagamento','Conciliar comprovantes, quitação e histórico','5.8.1')
add('5.8.1','F','fim','','Registrar ressarcimento integral','6.1|6.2|6.3|6.4')
add('5.8.2','T','analise','','Confirmar recuperação e comunicar associado','4.0:Reavaliar danos')
add('6.1 6.2 6.3 6.4','G','fim','A definir','Registrar encaminhamento para gestão de salvados','')
// Keep shared rules in their respective phases.
for(const [id,after] of Object.entries({'3.4.7':'3.4.6','4.2.6':'4.2.5','4.4.8':'4.4.6','4.4.9':'4.4.8','5.8.3':'5.8.2'})){
 order.splice(order.indexOf(id),1)
 order.splice(order.indexOf(after)+1,0,id)
}
db['1'].desc='Acolha o associado, identifique a ocorrência e registre o primeiro atendimento.'
db['5.7.3'].desc='Confirme a quitação do financiamento. A mensagem de ressarcimento só se aplica após a liquidação integral.'
db['5.8.1'].desc='Após a quitação, conclua o evento ou direcione os salvados conforme o tipo de ocorrência.'
for(const id of order){
 const x=db[id], g=id[0]
 if(!x.edges.length||['2.6','3.4.7','4.4.9','5.8.3','5.8.1','5.8.2'].includes(id))continue
 if(g==='2'||g==='3'||g==='4'&&!/^4\.(E|S|N|4\.[4567])$/.test(id)||g==='5'&&!/^5\.(7\.[34567]|8)/.test(id))
 x.edges.push('!'+({2:'2.6',3:'3.4.7',4:'4.4.9',5:'5.8.3'})[g]+':Desistência')
 if(g==='5'&&!/^5\.(7\.[34567]|8)/.test(id))x.edges.push('!5.8.2:Veículo recuperado')
}
db['2.2'].tasks[1]='Registrar terceiro contato no 5º dia'
db['2.2'].tasks.push('Registrar segundo contato no 3º dia')
db['4.3.2'].tasks.push('Registrar envio do orçamento pela oficina')
for(const id of ['3.E','4.E'])db[id].tasks.push('Confirmar registro da entrega no SGA')
db['4.4.1'].tasks[1]='Registrar atualização ao associado (a cada 5 dias corridos)'
const taskOrder=x=>({'2.2':[0,4,1,2,3],'4.3.2':[0,2,1]}[x.id]||x.tasks.map((_,i)=>i))

const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const threshold=()=>state.slaConfig?.fastLimit??5000
function classify(raw){
 const text=String(raw??'').trim().replace(/^R\$\s*/,'')
 if(!/^(?:\d{1,10}|\d{1,3}(?:\.\d{3}){1,3})(?:,\d{1,2})?$/.test(text)&&!/^\d{1,10}\.\d{1,2}$/.test(text))return null
 const value=Number((/^\d+\.\d{1,2}$/.test(text)?text:text.replaceAll('.','')).replace(',','.'))
 return value>0?{value,limit:threshold(),fast:value<=threshold()}:null
}
const laneName=q=>q.fast?'Esteira Fast':'Esteira convencional'
const fastGoal=()=>state.slaConfig?.fastHours?state.slaConfig.fastHours+' h corridas':'a definir'
function quoteResult(q){
 if(!q)return 'Informe uma estimativa maior que zero. Exemplo: 4.800,00.'
 return laneName(q)+' · '+brl(q.value)+(q.fast?' · Prioridade de análise':' · Análise aprofundada')
}
function pricing(id,edit=false){
 if(!['4.0','4.1'].includes(id))return ''
 const q=state.quote
 const limit=q?.limit??threshold()
 const raw=id==='4.0'?state.estimate:''
 return '<div class="pricing"><b>Colisão · Critério de prioridade</b>'+
 '<div><strong>Esteira Fast</strong> · Até '+brl(limit)+' inclusive. Priorizar o parecer. Meta interna '+fastGoal()+'.</div>'+
 '<div><strong>Convencional</strong> · Acima de '+brl(limit)+'. Aprofundar a análise conforme o custo, os danos e as evidências.</div>'+
 '<div>Ambas seguem para 4.1 · Análise Interna, com verificação de cobertura e nexo.</div>'+
 (id==='4.0'&&(edit||!q)?'<label>'+(edit?'Custo estimado (R$)':'Simular valor (R$) · apenas consulta')+'<input data-quote="'+(edit?'live':'preview')+'" inputmode="decimal" placeholder="4.800,00" value="'+esc(raw)+'"></label><output aria-live="polite">'+quoteResult(classify(raw))+'</output>':q?'<output>'+quoteResult(q)+'</output>':'')+'</div>'
}
const now=()=>Date.now()+state.shift
const blank=()=>({id:'1',start:Date.now(),shift:0,checks:[],log:[],notes:'',dates:{},drafts:{},prefs:{},plate:'APV0800',car:'Grand Siena',year:'2014/2015',protocol:'EVT-0042'})
const key='atomos.unificado.v1'
let state=blank(), view,filter='',query='',tab='stage'
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
view=state.id
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{get('storageWarning').hidden=false}}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=t=>new Date(t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})
function due(t,rule){
 const m=rule.match(/^(\d+)([hdu]) /)
 if(!m)return null
 const d=new Date(t)
 if(m[2]==='h')return t+Number(m[1])*3600000
 for(let i=+m[1];i;){d.setDate(d.getDate()+1);if(m[2]==='d'||d.getDay()%6&&!state.slaConfig?.holidays?.includes(d.toLocaleDateString('pt-BR')))i--}
 return +d
}
function rule(x){
 if(x.id==='4.0')return '24 horas corridas dentro dos 5 dias úteis desde 2.5'
 if(x.id==='2.5')return 'Início dos 5 dias úteis para decisão'
 if(x.id==='4.1'&&state.quote?.fast)return 'Fast · Meta '+fastGoal()+' · '+slaCatalog.S05.duration
 const code={'4.P':'S10','5.4.2':'S13','4.2.8':'P06','4.AR':'P07','4.S':'T07','3.1.4':'C05','4.2.6':'C05','5.3.4':'C05'}[x.id]
 if(code&&tracker.stageRules(x.id).some(r=>r.code===code))return tracker.description(code)
 return state.prefs[x.id]||x.sla||(tracker.stageRules(x.id).length?'Ver marcos de SLA':'Sem SLA específico')}
function label(r){return r.replace(/^1u /,'1 dia útil · ').replace(/^1d /,'1 dia corrido · ').replace(/^(\d+)u /,'$1 dias úteis · ').replace(/^(\d+)d /,'$1 dias corridos · ').replace(/^(\d+)h /,'$1 h · ')}
const withdrawn=id=>['2.6','3.4.7','4.4.9','5.8.3'].includes(id)
function alertAt(t){return t?'<div class="'+(now()>t?'late':'due')+'">'+(now()>t?'Prazo vencido · Escalar ao coordenador · ':'Até ')+fmt(t)+'</div>':''}
const tracker=createSlaTracker({now,due,fmt,elapsedTime,getState:()=>state})
function initialRequest(){
 return state.log.findLast(e=>e.id==='2.1'&&e.what!=='Contato simulado')?.checkedAt?.[0]||
 state.log.findLast(e=>e.id==='2.1'&&e.what!=='Contato simulado')?.t||state.dates.pending||state.start
}
function documentReceipt(){
 return state.log.findLast(e=>e.id==='2.AR'&&e.what!=='Contato simulado')?.checkedAt?.[1]||state.start
}
function deadline(x){
 if(state.done&&!withdrawn(x.id))return '<div class="due">Concluído em '+fmt(state.done)+'</div>'
 if(withdrawn(x.id))return alertAt(due(state.start,x.sla))
 if(['2.5','3.1','4.1','5.2'].includes(x.id)){
  const total=tracker.runs().findLast(r=>r.rule.code==='S05')
  return total&&!total.end&&!total.status?alertAt(total.limit):''
 }
 if(x.id==='4.0')return alertAt(tracker.eligible('PREC',state.start))
 if(state.prefs[x.id])return alertAt(due(state.start,state.prefs[x.id]))
 if(x.id==='2.2')return '<div class="due">Contatos no 3º e 5º dias · '+[2,4].map(n=>fmt(due(state.dates.pending||state.start,(n+(state.slaConfig?.ordinal||0))+'d '))).join(' e ')+'<br>Pendência no 6º dia · '+fmt(due(state.dates.pending||state.start,(5+(state.slaConfig?.ordinal||0))+'d '))+'<br>Jurídico no 10º dia · '+fmt(tracker.eligible('P04',initialRequest()))+'</div>'
 return ''
}
function textFor(x,source=state){
 if(x.id==='5.7.3'||(x.id==='5.8.1'&&source.log.some(e=>e.id==='5.7.7')))return ''
 const base={'5.8.1':'5.7.3','3.2.2':'4.2.8','3.4.6':'4.4.8','3.4.7':'4.4.9'}[x.id]||x.id
 let s=db[base].msg||''
 s=s.replace(/GRAND SIENA[^\n]*?Protocolo [0-9]+/gi,'[Modelo/Veículo] – [Ano] – Protocolo [XXXXXX]').replaceAll('APV0800',()=>source.plate).replaceAll('[Modelo/Veículo]',()=>source.car).replaceAll('[Ano]',()=>source.year).replace(/Protocolo (\[X+\]|20254304)/gi,()=> 'Protocolo '+source.protocol)
 if(x.id==='4.2.8')s=s.replace('[XX dias]',tracker.description('P06').split(' · ')[0])
 if(['2.1','2.2'].includes(x.id))s=s.replace('XX dias corridos','[prazo de envio] dias corridos')
 if(x.id==='2.1')s=s.replace('[Inserir lista de documentos conforme o tipo de evento]',documents.map(d=>'• '+d.join(' · ')).join('\n'))
 return emphasizeEmail(x.id,s)
}
function emphasizeEmail(id,message){
 if(!['2.1','2.2','2.4'].includes(id)||message.includes('E-MAIL OBRIGATÓRIO'))return message
 const notice='E-MAIL OBRIGATÓRIO: informe um endereço de e-mail válido no formulário de abertura. Se houver terceiro, ele também deverá informar o próprio e-mail. Usaremos esses endereços para notificar pendências e tratar de todos os assuntos relacionados ao evento.'
 const greeting='Prezado(a) Associado(a),'
 return message.includes(greeting)?message.replace(greeting,greeting+'\n\n'+notice+'\n'):notice+'\n\n'+message
}
for(const id of ['2.1','2.2','2.4']){
 if(state.drafts[id])state.drafts[id]=emphasizeEmail(id,state.drafts[id])
}
const who=id=>['4.2.5','5.3.3'].includes(id)?'Somente se houver risco de atraso':id==='4.3.8'?'Atraso ou esclarecimento':['4.4.8','5.8.1','5.7.7'].includes(id)?'Opcional':id==='5.7.2'?'Somente após agendamento confirmado':id==='3.2.2'||id==='3.4.6'||id==='3.4.7'?'Modelo adaptado':'Modelo padrão'
const btn=(a,l,c='')=>'<button type="button" data-act="'+a+'" class="'+c+'">'+esc(l)+'</button>'
const brand='<div class="brand"><img src="logo-marca.png" width="32" alt=""><span>Átomos<small>Gestão</small></span></div>'
document.querySelector('header .brand').innerHTML=brand.slice(19,-6)
root.innerHTML=`<div class="ubar">${brand}<div class="unav">${btn('desk','Processo','on')}${btn('office','Escritório 3D')}${btn('path','Fluxograma')}${btn('team','Equipes')}</div>${btn('resetcase','Nova simulação','green')}</div>
<div id="storageWarning" hidden>Armazenamento local indisponível. A simulação ficará apenas na memória.</div>
<div class="ulayout"><div class="ulist"><b>Etapas do processo</b><input id="usearch" type="search" placeholder="Buscar etapa, código ou função" aria-label="Buscar etapa"><select id="ugroup" aria-label="Filtrar fase"><option value="">Todas as fases</option>${groups.map((n,i)=>i?'<option value="'+i+'">'+i+' · '+n+'</option>':'').join('')}</select><div id="ulinks"></div></div><div id="ucontent"></div></div>`
function list(){
 const ids=order.filter(id=>id.startsWith(filter)&&normalize(id+' '+db[id].title+' '+db[id].role+' '+(db[id].keywords||'')).includes(normalize(query)))
 let g=''
 get('ulinks').innerHTML=ids.map(id=>{
 const head=g===id[0]?'':'<h4>'+groups[g=id[0]]+'</h4>'
 return head+'<button data-act="see/'+id+'" class="'+(id===view?'chosen':'')+'"><span>'+id+'</span>'+esc(db[id].title)+(id===state.id?' <i>●</i>':'')+'</button>'
 }).join('')||'<p>Nenhuma situação encontrada.</p>'
}
get('usearch').oninput=e=>{query=e.target.value;tab==="path"?render():list()}
get('ugroup').onchange=e=>{filter=e.target.value;tab==="path"?render():list()}
function options(x,live){
 return x.edges.map((edge,i)=>{
 const [dest,caption]=edge.replace(/^!/,'').split(':')
 const off=live&&((x.id==='4.0'&&dest==='4.1'&&!classify(state.estimate))||(!edge.startsWith('!')&&!['3.1.2','4.2.3','5.2.2'].includes(dest)&&!x.tasks.every((_,k)=>state.checks[k]))||
 (withdrawn(x.id)&&now()>due(state.start,x.sla))||
 (dest==='4.C'&&state.slaConfig?.quota>0&&!tracker.runs().some(r=>r.rule.code==='P07'&&r.key==='P07-'+state.start&&r.limit&&now()>=r.limit))||
 (dest==='2.7'&&now()<due(documentReceipt(),'15d '))||
 (dest==='2.AR'&&now()<tracker.eligible('P04',initialRequest()))||
 (dest==='4.AR'&&(!state.checkedAt?.[0]||now()<tracker.eligible('P06',state.checkedAt[0])))||
 (['3.E','4.N'].includes(x.id)&&dest.endsWith('.6')&&!state.log.some(e=>e.id==='3.3.2'))||
 (x.id==='4.N'&&dest==='4.4.8'&&!state.log.some(e=>e.id==='4.3.7')))
 return '<button '+(off?'disabled ':'')+'class="'+(i===0?'green':'')+'" data-act="'+(live?'go/'+i:'see/'+dest)+'">'+esc(caption||db[dest].title)+' → '+dest+'</button>'
 }).join('')
}
function details(x,live){
 const msg=textFor(x), id=x.id
 const tasks=taskOrder(x).map(k=>'<label><input type="checkbox" data-k="'+k+'" '+(live?'':'disabled ')+(live&&state.checks[k]?'checked':'')+'>'+esc(x.tasks[k])+'</label>').join('')
 const comm=msg?`<h3>Mensagem ao associado</h3><p>${who(id)} · revisar antes de copiar</p><textarea id="udraft" aria-label="Modelo de mensagem" ${live?'':'readonly'}>${esc(state.drafts[id]??msg)}</textarea><div class="actions">${btn('copy','Copiar mensagem')}${live?btn('restore','Restaurar'):''}</div>`:'<h3>Comunicação interna</h3><p>Sem modelo externo para esta situação.</p>'
 return `<div class="uhead"><span class="eyebrow">${live?'EM ANDAMENTO':'CONSULTA'}　 /　${groups[id[0]]}</span>
 <h1><em>${id}</em> ${esc(x.title)}</h1>
 <p>${esc(x.desc||taskOrder(x).map(i=>x.tasks[i]).join('. '))}</p></div>
 <div class="umeta"><div><small>Responsável</small><b class="event-detail-role" style="${eventMap.roleStyle(x.role)}">${x.role==='Comprador'?'Compras · Comprador':x.role}</b></div><div><small>Prazo e SLA</small><b>${esc(label(rule(x)))}</b>${live?deadline(x):''}</div><div><small>Referência relacionada · POP</small>${id==='4.0'?'Critério interno de colisão':esc(steps[x.scene].reference)}</div></div>
 ${pricing(id,live&&id==='4.0')}<div id="stage-times">${tracker.panel(id,live)}</div><div class="ucols"><div>${openingForms(id)}<article><h3>Controles operacionais</h3><p>Confirme os itens aplicáveis. Registre exceções nas observações.</p>${tasks}
 ${live?'<textarea id="unote" aria-label="Observações" placeholder="Observações, justificativas e evidências simuladas">'+esc(state.notes)+'</textarea>':''}
 <div class="actions">${btn('scene','Ver no escritório 3D ↗')}${(id==='4.0'?btn('path','Fluxograma'):btn('pop','Localizar no POP'))}</div>
 <details><summary>Procedimento relacionado</summary><p>${esc(steps[x.scene].text)}</p></details>
 </article><article><h3>${x.edges.length?'Próximos caminhos':'Fim desta etapa'}</h3>
 <p id="ureason"></p><div class="actions" id="uedges">${options(x,live)}</div>
 ${!live?btn('start','Simular a partir daqui','green'):!x.edges.length||withdrawn(id)?btn('complete','Registrar conclusão','green'):''}</article></div>
 <div><article>${comm}
 ${x.guide?'<details><summary>Orientações de comunicação</summary><div class="raw">'+esc(x.guide)+'</div></details>':''}
 ${live?'<div class="actions">'+btn('call','Registrar contato com o associado')+'</div>':''}</article>
 <article><h3>Relógio da simulação</h3><p>${fmt(now())}</p><div class="actions">${btn('hour','+ 1 hora')}${btn('day','+ 1 dia')}${btn('week','+ 7 dias')}</div><p>Dias úteis de segunda a sexta, exceto feriados cadastrados. Nenhuma mensagem é enviada.</p>
 ${(x.id!=='2.5'&&(!x.sla||x.sla==='A definir'))?'<details><summary>Definir SLA local</summary><input type="number" min="1" max="365" id="unumber" placeholder="Quantidade"><select id="uunit"><option value="h">Horas</option><option value="d">Dias corridos</option><option value="u">Dias úteis</option></select>'+btn('set','Salvar prazo')+btn('unset','Remover prazo')+'</details>':''}</article></div></div>`
}
function refresh(){
 const x=db[view],live=view===state.id
 get('uedges').innerHTML=options(x,live)
 if(live&&state.done)root.querySelectorAll('[data-k],#unote,#udraft').forEach(e=>e.disabled=true)
 const left=x.tasks.filter((_,i)=>!state.checks[i]).length
 get('ureason').textContent=!live?'Selecione um destino para consultar o fluxo.':state.done?'Concluído em '+fmt(state.done):view==='4.0'&&!classify(state.estimate)?'Informe o custo estimado para definir a esteira.':left?left+' controle(s) pendente(s).':({'2.2':'Jurídico no 10º dia.','2.P':'Cancelamento após 15 dias da ciência.','4.2.8':'Cobrança após o prazo inicial.','3.E':'Quitação direta exige antecipação.','4.N':'Quitação direta exige antecipação.'}[view]||'Controles conferidos.')
 const finish=root.querySelector('[data-act=complete]')
 if(finish)finish.disabled=!!left||!!state.done
}
let mapZoom = null

function locateStage(id){
 const selector='[data-map-node="'+id+'"]'
 const currentCard=root.querySelector(selector)
 if(!currentCard||currentCard.classList.contains('dimmed')){
  if(filter&&!id.startsWith(filter))filter=get('ugroup').value=''
  if(query)query=get('usearch').value=''
  render()
 }
 const card=root.querySelector(selector)
 if(!card)return
 root.querySelector('.map-destination')?.classList.remove('map-destination')
 card.classList.add('map-destination')
 card.focus({preventScroll:true})
 card.scrollIntoView({
  block:'center',inline:'center',
  behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
 })
}
function setupMap() {
 const viewport = root.querySelector('.event-map-scroll')
 resizeMap()
 let drag = null
 viewport.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='mouse'||event.button!==0||event.target.closest('button'))return
  drag = {x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
  viewport.setPointerCapture(event.pointerId)
  viewport.classList.add('panning')
 })
 viewport.addEventListener('pointermove',event=>{
  if(!drag)return
  viewport.scrollLeft=drag.left+drag.x-event.clientX
  viewport.scrollTop=drag.top+drag.y-event.clientY
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  viewport.addEventListener(event,()=>{
   drag=null
   viewport.classList.remove('panning')
  })
 }
}

function resizeMap(mode) {
 const viewport = root.querySelector('.event-map-scroll')
 const paper = root.querySelector('.event-map-paper')
 if(!viewport||!paper)return
 const fit = Math.min(1, (viewport.clientWidth-16)/eventMap.width)
 const zoom = mapZoom ?? Math.max(.72,fit)
 if(mode==='fit')mapZoom=fit
 if(mode==='in')mapZoom=Math.min(1.8,zoom*1.25)
 if(mode==='out')mapZoom=Math.max(.2,zoom/1.25)
 paper.style.zoom=mapZoom ?? Math.max(.72,fit)
}
function pathView(){
 return eventMap.draw(db,state.id,filter,query,normalize,esc,tracker.marker,brl(threshold()))
}
function render(top=true){
 const pathOpen=tab==='path'
 root.classList.toggle('map-open',pathOpen)
 root.querySelector('[data-act=path]').classList.toggle('on',pathOpen)
 root.querySelector('.unav [data-act=desk]').classList.toggle('on',!pathOpen)
 list()
 const x=db[view],live=view===state.id
 const contents=tab==='path'?pathView():tab==='history'?'<h1>Histórico do evento</h1>'+milestoneHistory()+state.log.slice().reverse().map(e=>'<article><small>'+fmt(e.t)+' · '+e.role+'</small><h3>'+esc(e.id+' · '+db[e.id].title)+'</h3>'+esc(e.what)+'<p>'+esc(e.notes)+'</p><details><summary>Conferências e mensagem</summary><div class="raw">'+esc(e.items.join('\n')+'\n'+e.text)+'</div></details></article>').join('')+'<p>Início da simulação · dados locais neste navegador</p>':tab==='settings'?'<h1>Dados da simulação</h1><article><p>Use dados fictícios. Salvar atualiza os modelos e descarta edições de mensagens.</p>'+['protocol','plate','car','year'].map((k,i)=>'<label>'+['Protocolo','Placa','Veículo','Ano'][i]+'<input id="u'+k+'" value="'+esc(state[k])+'"></label>').join('')+btn('apply','Salvar dados','green')+'</article>':details(x,live)
 get('ucontent').innerHTML=`<div class="utop">${btn('desk','●  '+state.protocol+' · '+state.id,'case')}${btn('settings','Dados')}${pathOpen?'':btn('slaSettings','Configurar SLA')}${btn('history','Histórico ('+state.log.length+')')}${btn('map','Mapa POP')}${btn('print','Imprimir')}</div>${contents}<p class="sources">Ambiente de treinamento · Use apenas dados fictícios.</p></p>`
 if(pathOpen)setupMap()
 if(tab==='stage'){
 refresh()
 if(view==='2.1'||view==='2.2'||view==='2.4')get('udraft').insertAdjacentHTML('beforebegin','<p>Confirme o prazo de envio antes de comunicar. O SLA de 5 dias se refere à tratativa da pendência.</p>')
 }
 if(top)get('ucontent').scrollTop=0
 if(tab!=='path'&&!query&&!filter&&get('ulinks').querySelector('.chosen'))get('ulinks').querySelector('.chosen').scrollIntoView({block:'nearest'})
}
function elapsedTime(start,end){
 if(start==null)return 'Início sem registro'
 const minutes=Math.max(0,Math.floor(((end??now())-start)/60000))
 if(!minutes)return 'Menos de 1 min'
 const parts=[Math.floor(minutes/1440)+' d',Math.floor(minutes/60)%24+' h',minutes%60+' min']
 return parts.filter(part=>!part.startsWith('0 ')).join(' ')
}
function milestoneHistory(){
 return tracker.history()+'<article><h3>Tempo por etapa</h3>'+tracker.timeline().reverse().map(v=>
  `<div class="visit"><b>${v.id} · ${esc(db[v.id].title)}</b><div>${v.start?fmt(v.start):'Início sem registro'} → ${v.end?fmt(v.end):'Em andamento'} · ${elapsedTime(v.start,v.end)}</div></div>`
 ).join('')+'</article>'
}
function record(what,t=now()){
 const x=db[state.id]
 state.log.push({id:x.id,quote:state.quote,t,start:state.start,checkedAt:{...state.checkedAt},role:x.role,what,notes:state.notes,items:x.tasks.filter((_,i)=>state.checks[i]),text:state.drafts[x.id]??textFor(x)})
}
function move(dest,t=now()){
 if(dest==='4.0'||dest==='2.1'){delete state.estimate;delete state.quote}
 if(['2.4','2.2'].includes(dest)&&!state.dates.pending)state.dates.pending=t
 if(['2.3','2.1'].includes(dest))delete state.dates.pending
 state.start=t;state.id=view=dest;state.checks=[];state.checkedAt={};state.notes='';state.done=null
 tab='stage'
}
root.oninput=e=>{
 if(e.target.dataset.quote){
  const raw=e.target.value
  e.target.closest('.pricing').querySelector('output').textContent=quoteResult(classify(raw))
  if(e.target.dataset.quote==='live'){state.estimate=raw;save();refresh()}
  return
 }
 const k=e.target.dataset.k
 if(e.target.dataset.schedule)return
 if(k!==undefined){
  state.checks[k]=e.target.checked
  state.checkedAt??={}
  if(e.target.checked)state.checkedAt[k]=now()
  else delete state.checkedAt[k]
  refresh()
  get('stage-times').innerHTML=tracker.panel(view,true)
 }
 else if(e.target.id==='unote')state.notes=e.target.value
 else if(e.target.id==='udraft')state.drafts[view]=e.target.value
 else return
 save()
}
root.addEventListener('change',e=>{
 if(e.target.id==='approvalAt'){
  if(!e.target.value||!e.target.reportValidity())return
  state.approvalAt=new Date(e.target.value).getTime()
  save();render(false);return
 }
 const key=e.target.dataset.schedule
 if(!key)return
 tracker.stamp(key,'planned',e.target.value?new Date(e.target.value).getTime():null)
 save()
 get('stage-times').innerHTML=tracker.panel(view,true)
})
function clearSearch(){query=filter=get('usearch').value=get('ugroup').value=''}
const stageDialog=document.createElement('dialog')
stageDialog.id='stage-dialog'
stageDialog.setAttribute('aria-labelledby','modal-heading')
root.append(stageDialog)
stageDialog.addEventListener('click',event=>{
 if(event.target!==stageDialog)return
 const rect=stageDialog.getBoundingClientRect()
 if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)stageDialog.close()
})
stageDialog.addEventListener('close',()=>{
 if(stageDialog.open)return
 stageDialog.replaceChildren()
 root.querySelector('.inspected')?.classList.remove('inspected')
})
function internalGuide(stage){
 // External templates already appear with the current event data.
 if(['4.2.3','5.2.2'].includes(stage.id))return ''
 const guide=(stage.guide||'').split(/Prezado\(a\) Associado|Mensagem ao associado/i)[0]
 return guide.replace(/^📩\s*/,'')
  .replace(/^Mensagem(?: padrão)?(?: \([^)]+\))?:\s*/i,'')
  .replace(/^·?\s*Sem mensagem ao associado\.?\s*/i,'')
  .replace(/^· /gm,'• ').trim()
}
function stageCommunication(stage,message){
 if(!message)return '<div class="internal-only">Comunicação interna</div>'
 const pending=/\[[^\]]+\]|XX dias/.test(message)
 const body=esc(message).replace('E-MAIL OBRIGATÓRIO','<b class="email-label">E-MAIL OBRIGATÓRIO</b>').replace(/\[[^\]]+\]|XX dias/g,'<mark>$&</mark>')
 return `<div class="stage-message">
  <div class="message-top"><h3>Mensagem ao associado</h3>${btn('copy','Copiar mensagem')}</div>
  <div class="delivery-rule">${esc(who(stage.id))}${pending?' · Preencha os campos destacados antes de enviar.':''}</div>
  <div id="modal-message">${body}</div>
 </div>`
}
function inspectStage(id){
 const stage=db[id]
 const live=id===state.id
 const message=state.drafts[id]??textFor(stage)
 const controls=taskOrder(stage).map(i=>{
  const task=stage.tasks[i]
  const checked=live&&state.checks[i]
  return `<li class="${checked?'checked':''}">${esc(task)}</li>`
 }).join('')
 const owner=stage.role==='Comprador'?'Compras · Comprador':stage.role
 const title=eventMap.phaseName(id)||groups[id[0]]
 stageDialog.dataset.id=id
 stageDialog.style.cssText=eventMap.roleStyle(stage.role)
 stageDialog.innerHTML=`
  <div class="stage-heading">
   <div><div class="stage-phase">${esc(title)}</div>
   <h2 id="modal-heading">${id} · ${esc(stage.title)}</h2></div>
   <button type="button" data-act="closeStage" aria-label="Fechar detalhes" autofocus>×</button>
  </div>
  <div class="stage-facts">
   <div><span>Responsável</span><b class="stage-owner">${esc(owner)}</b></div>
   <div><span>Prazo e SLA</span><b>${esc(label(rule(stage)))}</b>${live?deadline(stage):''}</div>
  </div>
  <div class="stage-body ${message?'with-message':''}">
   <div class="stage-info">
    ${openingForms(id)}
    ${pricing(id)}
    ${tracker.panel(id)}
    ${stage.desc?`<p class="stage-description">${esc(stage.desc)}</p>`:''}
    <h3>Controles operacionais</h3>
    <ul>${controls}</ul>
    ${live&&state.notes?'<h3>Observações</h3><p>'+esc(state.notes)+'</p>':''}
    <h3>Procedimento relacionado</h3>
    <p>${esc(steps[stage.scene].text)}</p>
    ${!message?stageCommunication(stage,message):''}
    ${internalGuide(stage)?'<details><summary>Orientações internas</summary><div class="raw">'+esc(internalGuide(stage))+'</div></details>':''}
   </div>
   ${message?stageCommunication(stage,message):''}
  </div>
  ${stage.edges.length?'<div class="stage-next"><h3>Próximos caminhos</h3><div class="actions">'+options(stage,false)+'</div></div>':''}`
 root.querySelector('.inspected')?.classList.remove('inspected')
 root.querySelector('[data-map-node="'+id+'"]')?.classList.add('inspected')
 if(!stageDialog.open)stageDialog.showModal()
 stageDialog.querySelector('[data-act=closeStage]').focus({preventScroll:true})
 stageDialog.scrollTop=0
}
const slaDialog=document.createElement('dialog')
slaDialog.id='sla-dialog'
slaDialog.setAttribute('aria-label','Configurar marcos de SLA')
root.append(slaDialog)
slaDialog.onsubmit=e=>{
 e.preventDefault()
 const error=tracker.configure(e.target)
 if(error){slaDialog.querySelector('[role=alert]').textContent=error;return}
 const map=root.querySelector('.event-map-scroll')
 const pos=map&&[map.scrollLeft,map.scrollTop]
 save()
 slaDialog.close()
 render(false)
 if(map)root.querySelector('.event-map-scroll').scrollTo(...pos)
}
root.onclick=async e=>{
 const b=e.target.closest('[data-act]')
 if(!b||b.disabled)return
 const [a,v]=b.dataset.act.split('/'),x=db[view]
 if(['scene','office','map','team','pop'].includes(a)){
 root.hidden=true
 switchView(a==='team',a==='scene'||a==='office')
 if(a==='scene'){demoPrice='';trail.length=0;visit(x.id,true)}
 if(a==='pop')inspectStep(x.scene==='precificar'?'analise':x.scene,true)
 return
 }
 if(a==='slaSettings'){slaDialog.innerHTML=tracker.settings();slaDialog.showModal();return}
 if(a==='dismissSla')return slaDialog.close()
 if(a==='stamp'){
  tracker.stamp(v,b.dataset.act.split('/')[2],now())
  save()
  get('stage-times').innerHTML=tracker.panel(view,true)
  refresh()
  return
 }
 if(a==='locate')return locateStage(v)
 if(a==='mapzoom')return resizeMap(v)
 if(a==='print'){
 const field=get('udraft')
 if(field){field.style.height=field.scrollHeight+80+'px'}
 window.print()
 if(field)field.style.height=''
 return
 }
 if(a==='copy'){
 const preview=get('modal-message')
 const message=preview?preview.textContent:get('udraft').value
 if(/\[[^\]]+\]|XX dias/.test(message)&&!confirm('Há campos em aberto. Copiar como modelo para preencher depois?'))return
 try{
  await navigator.clipboard.writeText(message)
  b.textContent='Copiada ✓'
 }catch{
  if(preview)window.getSelection().selectAllChildren(preview)
  else get('udraft').select()
  b.textContent='Use Ctrl+C'
 }
 return
 }
 if(a==='desk'){view=state.id;tab='stage';clearSearch()}
 if(a==='settings'||a==='history'||a==='path')tab=a
 if(a==='apply'){for(const k of ['protocol','plate','car','year'])state[k]=get('u'+k).value.trim()||state[k];state.drafts={};tab='stage'}
 if(a==='closeStage')return stageDialog.close()
 if(a==='see'){
  if(tab==='path')return inspectStage(v)
  view=v
  tab='stage'
  if(!v.startsWith(filter))clearSearch()
 }
 if(a==='start'||a==='resetcase'){
 if(!confirm('Iniciar outra simulação? O histórico e as anotações atuais serão apagados.'))return
 const {prefs,protocol,car,plate,year,slaConfig}=state
 state={...blank(),prefs,protocol,car,plate,year,slaConfig};demoPrice=''
 move(a==='start'?view:'1');clearSearch()
 }
 if(a==='go'){
 demoPrice=''
 const dest=x.edges[v].replace(/^!/,'').split(':')[0]
 if(x.id==='4.0'&&dest==='4.1'){
  const q=classify(state.estimate)
  if(!q)return
  state.quote=q
 }
 const transitionTime=now()
 record((x.id==='4.0'&&state.quote?quoteResult(state.quote)+' · ':'')+'Encaminhado para '+dest+' · '+db[dest].title,transitionTime)
 move(dest,transitionTime);clearSearch()
 }
 if(a==='restore')delete state.drafts[view]
 if(a==='complete'){state.done=now();record('Conclusão registrada',state.done)}
 if(a==='call'){record('Contato simulado');save();render(false);root.querySelector('[data-act=call]').textContent='Contato registrado ✓';return}
 if(a==='set'){const n=+get('unumber').value;if(!Number.isInteger(n)||n<1||n>365)return alert('Informe um número de 1 a 365.');state.prefs[view]=n+get('uunit').value+' Configuração local'}
 if(a==='unset')delete state.prefs[view]
 const hours={hour:1,day:24,week:168}[a]
 if(hours)state.shift+=hours*3600000
 save();render(!hours)
}
function open(){playing=false;root.hidden=false;document.body.classList.remove('printboard');render()}
get('unify').onclick=()=>{tab='stage';if(office&&selected>=0&&current?.code){clearSearch();view=current.code}open()}
get('officeMap').onclick=()=>{tab='path';clearSearch();open()}
function officeRoom(id){
 if(id==='4.0')return 1
 if(id.startsWith('2.')||id==='1')return 0
 if(id.startsWith('5.'))return /^5\.[1-3](\.|$)/.test(id)?1:5
 if(id.startsWith('6.'))return 5
 if(id.startsWith('4.')){
  if(['4.2.8','4.AR','4.C','4.R','4.3','4.3.1','4.3.2','4.3.3','4.3.4','4.3.5','4.3.6','4.3.7'].includes(id))return 2
  if(['4.3.8','4.B','4.P','4.T','4.L','4.X','4.A'].includes(id))return 3
  if(['4.4','4.4.1','4.4.2','4.4.3','4.4.7','4.V','4.Q','4.XQ','4.E'].includes(id))return 4
  if(['4.S','4.N','4.4.4','4.4.5','4.4.6','4.4.8'].includes(id))return 5
  return 1
 }
 return steps[db[id].scene].room
}
let demoPrice=''
const demoQuote=()=>demoPrice?classify(demoPrice):state.quote||classify(state.estimate)||classify(String(Math.min(4800,threshold())))
officeFields=id=>{
 const x=db[id]
 if(['4.0','4.1'].includes(id)){
  const q=demoQuote()
  return ['Estimativa visual',q?brl(q.value):'A definir','Prioridade',q?laneName(q):'A definir']
 }
 return ['Etapa',id+' · '+x.title,'Responsável',x.role]
}
officePricing=(list,id)=>{
 if(!['4.0','4.1'].includes(id))return
 const box=document.createElement('div')
 box.className='pricing'
 const out=document.createElement('output')
 const update=()=>{
  const q=demoQuote()
  out.textContent=quoteResult(q)+(q?.fast?' · Meta '+fastGoal():'')
  if(id==='4.0'){
   get('next').disabled=get('play').disabled=!q
   if(!q)playing=false
  }
  setupRecord();displayRecord(1);syncPlay()
 }
 if(id==='4.0'){
  const label=document.createElement('label')
  label.textContent='Simular custo pelas fotos (R$)'
  const input=document.createElement('input')
  input.inputMode='decimal'
  if(!demoQuote())demoPrice=''
  input.value=demoQuote()?.value.toLocaleString('pt-BR',{minimumFractionDigits:2})||''
  input.oninput=()=>{demoPrice=input.value||' ';elapsed=0;update()}
  label.append(input)
  box.append(label,'Fast até '+brl(demoQuote()?.limit??threshold())+' inclusive.')
 }
 box.append(out);list.append(box);update()
}
const mainRoute={'2.5':'4.0','4.2.1':'4.2.7','4.3.4':'4.3.8','4.3.6':'4.3.8','4.L':'4.A','4.N':'4.4.4'}
for(const id of order){
 const x=db[id],scene=steps[x.scene]
 const paths=x.edges.map(e=>e.replace(/^!/,'').split(':'))
 const next=mainRoute[id]||paths[0]?.[0]
 const options=paths.filter(([to])=>to!==next).map(([to,label])=>[(label||db[to].title)+' · '+to,to])
 const key=({'1':'aviso','2.1':'protocolo','2.3':'triagem','4.1':'analise','4.2.8':'cota','4.AR':'cobranca','4.3':'oficina','4.4':'reparo','4.E':'entrega','4.S':'pesquisa'})[id]||id
 officeSteps[id]={...scene,scene:x.scene,id:key,code:id,role:x.role,title:id+' · '+x.title,room:officeRoom(id),next,options,
  get reference(){return label(rule(x))},
  get text(){return (id==='4.1'?'Priorizar a Esteira Fast e aprofundar a análise de acordo com o custo e as evidências. ':'')+taskOrder(x).map(i=>x.tasks[i]).join('. ')+'.'}}
}

window.addEventListener('resize',()=>resizeMap())
window.addEventListener('beforeprint',()=>{if(!root.hidden&&get('udraft'))get('udraft').style.height=get('udraft').scrollHeight+80+'px'})
function openRoute(){
 if(location.hash==='#escritorio'){
  root.hidden=true
  switchView(false,true)
 }else{
  if(location.hash==='#fluxograma')tab='path'
  open()
 }
}
window.tour=createTraining({db,blank,due,fmt,elapsedTime,brl,textFor,threshold,config:()=>state.slaConfig||{},quote:()=>demoPrice?classify(demoPrice):null,price:v=>demoPrice=String(v)})
window.addEventListener('hashchange',openRoute)
openRoute()
setInterval(()=>{if(root.hidden)return
 const currentMark=get('ucontent').querySelector('.milestone')
 if(currentMark&&tab==='stage'&&!currentMark.contains(document.activeElement))currentMark.outerHTML=tracker.panel(view,view===state.id)
 const dialogMark=stageDialog.querySelector('.milestone')
 if(dialogMark)dialogMark.outerHTML=tracker.panel(stageDialog.dataset.id)
 if(view===state.id&&tab==='stage'){refresh();root.querySelector('.umeta>div:nth-child(2)').innerHTML='<small>Prazo e SLA</small><b>'+esc(label(rule(db[view])))+'</b>'+deadline(db[view])}},60000)
})()


