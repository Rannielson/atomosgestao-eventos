const slaCatalog = {
  "PREC": {
    "name": "Precificação da colisão",
    "owner": "Regulador",
    "period": "24h",
    "duration": "24 horas corridas",
    "fromLabel": "Entrada em Precificação (4.0)",
    "toLabel": "Estimativa registrada e enviada à Análise Interna (4.1)"
  },
  "S01": {
    "name": "Primeiro contato",
    "owner": "Atendimento",
    "page": "6",
    "period": "24h",
    "fromLabel": "Protocolo aberto no SGA",
    "toLabel": "Primeiro contato documentado com o associado",
    "duration": "24 horas"
  },
  "S02": {
    "name": "Tratativa de pendência",
    "owner": "Atendimento",
    "page": "6, 12",
    "period": "5d",
    "fromLabel": "Primeira identificação da pendência",
    "toLabel": "Regularização ou conclusão das tentativas do 5º dia",
    "duration": "5 dias corridos"
  },
  "S03": {
    "name": "Regularização após notificação",
    "owner": "Jurídico e Atendimento",
    "page": "6, 12–13",
    "period": "15d",
    "fromLabel": "Recebimento comprovado do AR ou e-mail",
    "toLabel": "Documentação apresentada ou expiração sem resposta",
    "duration": "15 dias corridos"
  },
  "S04": {
    "name": "Cancelamento por inatividade",
    "owner": "Atendimento",
    "page": "6, 13",
    "period": "0h",
    "fromLabel": "Expiração de S03 sem manifestação",
    "toLabel": "SGA grava cancelamento",
    "duration": "Imediato"
  },
  "S05": {
    "name": "Prazo total para decisão",
    "owner": "Analista e Diretoria",
    "period": "5u",
    "fromLabel": "Documentação de abertura aprovada (2.5)",
    "toLabel": "Deferimento ou negativa registrada",
    "duration": "5 dias úteis desde a aprovação em 2.5"
  },
  "S06": {
    "name": "Sindicância",
    "owner": "Empresa de sindicância",
    "page": "6, 13–14",
    "period": "30d",
    "fromLabel": "Solicitação formal enviada à empresa",
    "toLabel": "Relatório entregue e protocolado",
    "duration": "30 dias corridos"
  },
  "S07": {
    "name": "Envio do orçamento",
    "owner": "Oficina",
    "page": "7, 16",
    "period": "48h",
    "fromLabel": "Entrada física do veículo na oficina",
    "toLabel": "Oficina envia o orçamento",
    "duration": "48 horas"
  },
  "S08": {
    "name": "Regulagem",
    "owner": "Regulador",
    "page": "7, 16–21",
    "period": "3u",
    "fromLabel": "Orçamento recebido",
    "toLabel": "Parecer de regulagem com classificação e justificativas gravado",
    "duration": "3 dias úteis"
  },
  "S09": {
    "name": "Cotação de peças",
    "owner": "Comprador",
    "page": "7, 21–24",
    "period": "5u",
    "fromLabel": "Lista aprovada disponibilizada a Compras",
    "toLabel": "Mapa comparativo e escolha registrados",
    "duration": "1 a 5 dias úteis"
  },
  "S10": {
    "name": "Compra de peças",
    "owner": "Compras",
    "page": "7, 24",
    "period": "2?",
    "fromLabel": "Autorização de compra liberada",
    "toLabel": "Pedido confirmado com fornecedor",
    "duration": "2 dias"
  },
  "S11": {
    "name": "Autorização de reparo",
    "owner": "Oficina",
    "page": "7, 26",
    "period": "1u",
    "fromLabel": "Solicitação de liberação pronta para decisão",
    "toLabel": "Autorização registrada",
    "duration": "1 dia útil"
  },
  "S12": {
    "name": "Vistoria de qualidade",
    "owner": "Regulador",
    "page": "7, 28",
    "period": "1u",
    "fromLabel": "Evidências completas da vistoria disponíveis",
    "toLabel": "Parecer de aprovação ou reprovação registrado",
    "duration": "1 dia útil"
  },
  "S13": {
    "name": "Indenização",
    "owner": "Eventos e Jurídico",
    "page": "7, 14, 21",
    "period": "90?",
    "fromLabel": "Entrega da documentação de indenização",
    "toLabel": "Liquidação integral comprovada",
    "duration": "90 dias"
  },
  "S14": {
    "name": "Finalização do evento",
    "owner": "Financeiro",
    "page": "7, 29–30",
    "period": "1u",
    "fromLabel": "Pagamento final efetivado",
    "toLabel": "Situação finalizada gravada no SGA",
    "duration": "1 dia útil"
  },
  "T01": {
    "name": "Autorização de compras",
    "owner": "Compras",
    "page": "7, 21–24",
    "period": "2u",
    "fromLabel": "Pedido de autorização submetido",
    "toLabel": "Decisão de compra registrada",
    "duration": "2 dias úteis"
  },
  "T02": {
    "name": "Confirmação de entrega de peças",
    "owner": "Compras",
    "page": "7, 24–25",
    "period": "1u",
    "fromLabel": "Oficina recebe fisicamente o lote",
    "toLabel": "Compras confirma recebimento e registra divergências",
    "duration": "1 dia útil"
  },
  "T03": {
    "name": "Execução do reparo",
    "owner": "Oficina",
    "page": "7, 26–27",
    "period": "agenda",
    "fromLabel": "Início efetivo do serviço",
    "toLabel": "Oficina declara reparo concluído",
    "duration": "Prazo da oficina"
  },
  "T04": {
    "name": "Envio do link de vistoria",
    "owner": "Atendimento",
    "page": "7, 27–28",
    "period": "24h",
    "fromLabel": "Conclusão do reparo pela oficina",
    "toLabel": "Link enviado à oficina com comprovante",
    "duration": "24 horas"
  },
  "T05": {
    "name": "Conferência da vistoria",
    "owner": "Regulador",
    "page": "7, 28",
    "period": "1u",
    "fromLabel": "Fotos e documentos disponíveis para conferência",
    "toLabel": "Resultado da conferência gravado",
    "duration": "1 dia útil"
  },
  "T06": {
    "name": "Registro da entrega",
    "owner": "Atendimento",
    "page": "7, 28",
    "period": "0c",
    "fromLabel": "Retirada física comprovada pelo termo",
    "toLabel": "Registro de entrega no SGA",
    "duration": "Mesmo dia"
  },
  "T07": {
    "name": "Pesquisa de satisfação",
    "owner": "Ouvidoria",
    "page": "7–8, 28–29",
    "period": "1c",
    "fromLabel": "Entrega física do veículo",
    "toLabel": "Pesquisa aplicada ou convite enviado com evidência",
    "duration": "D+1 da entrega"
  },
  "T08": {
    "name": "Cobrança de nota fiscal e termo",
    "owner": "Eventos",
    "page": "7, 29",
    "period": "2u",
    "fromLabel": "Entrega do veículo com documentos faltantes",
    "toLabel": "Solicitação enviada à oficina",
    "duration": "2 dias úteis"
  },
  "T09": {
    "name": "Realização do pagamento",
    "owner": "Financeiro",
    "page": "7, 29–30",
    "period": "agenda",
    "fromLabel": "Agendamento aprovado",
    "toLabel": "Pagamento efetivado e comprovado",
    "duration": "Conforme programação"
  },
  "T10": {
    "name": "Finalização no SGA",
    "owner": "Financeiro",
    "page": "8, 30",
    "period": "1u",
    "fromLabel": "Pagamento final efetivado",
    "toLabel": "Baixa final no SGA",
    "duration": "1 dia útil"
  },
  "C01": {
    "name": "Retorno inicial",
    "owner": "Atendimento",
    "page": "8, 10–11",
    "period": "24h",
    "fromLabel": "Abertura do protocolo",
    "toLabel": "Retorno inicial ao associado com orientações",
    "duration": "24 horas"
  },
  "C02": {
    "name": "Solicitação de documentos pendentes",
    "owner": "Atendimento",
    "page": "8, 12",
    "period": "24h",
    "fromLabel": "Identificação de cada pendência",
    "toLabel": "Solicitação dos itens faltantes registrada",
    "duration": "24 horas"
  },
  "C03": {
    "name": "Atualização sobre sindicância",
    "owner": "Atendimento, a confirmar",
    "page": "8, 13",
    "period": "15?",
    "fromLabel": "Abertura da sindicância ou última atualização válida",
    "toLabel": "Retorno comprovado ao associado",
    "duration": "A cada 15 dias"
  },
  "C04": {
    "name": "Atualização do reparo",
    "owner": "Staff",
    "page": "8, 27",
    "period": "5d",
    "fromLabel": "Início do reparo ou último retorno ao associado",
    "toLabel": "Atualização comprovada ao associado",
    "duration": "A cada 5 dias corridos"
  },
  "C05": {
    "name": "Comunicação de negativa por AR",
    "owner": "Jurídico",
    "page": "8, 14",
    "period": "evento",
    "fromLabel": "Recebimento indicado na tabela, a esclarecer",
    "toLabel": "Comunicação e comprovação registradas",
    "duration": "Após recebimento"
  },
  "C06": {
    "name": "Aviso de indenização aprovada",
    "owner": "Eventos, a confirmar",
    "page": "8, 14",
    "period": "1u",
    "fromLabel": "Decisão de aprovação registrada",
    "toLabel": "Comunicação enviada ao associado",
    "duration": "1 dia útil"
  },
  "C07": {
    "name": "Aviso de conclusão do reparo",
    "owner": "Atendimento ou Staff, a confirmar",
    "page": "8, 27–28",
    "period": "24h",
    "fromLabel": "Oficina confirma conclusão",
    "toLabel": "Associado informado da conclusão",
    "duration": "24 horas"
  },
  "C08": {
    "name": "Pesquisa após entrega",
    "owner": "Ouvidoria",
    "page": "8, 28–29",
    "period": "1c",
    "fromLabel": "Entrega física do veículo",
    "toLabel": "Pesquisa aplicada ou convite enviado",
    "duration": "D+1 da entrega"
  },
  "P01": {
    "name": "Segundo contato",
    "owner": "Atendimento",
    "page": "12",
    "period": "2c",
    "fromLabel": "Identificação da pendência",
    "toLabel": "Segunda tentativa telefônica registrada",
    "duration": "3º dia corrido"
  },
  "P02": {
    "name": "Terceiro contato",
    "owner": "Atendimento",
    "page": "12",
    "period": "4c",
    "fromLabel": "Identificação da pendência",
    "toLabel": "Terceira tentativa registrada",
    "duration": "5º dia corrido"
  },
  "P03": {
    "name": "Status de pendência",
    "owner": "Atendimento",
    "page": "12",
    "period": "5c",
    "fromLabel": "Identificação da pendência",
    "toLabel": "SGA registra pendência parcial ou integral",
    "duration": "6º dia"
  },
  "P04": {
    "name": "Encaminhamento ao Jurídico",
    "owner": "Atendimento",
    "page": "12",
    "period": "9c",
    "fromLabel": "Solicitação inicial dos documentos",
    "toLabel": "Remessa ao Jurídico registrada",
    "duration": "10º dia"
  },
  "P05": {
    "name": "Parecer jurídico",
    "owner": "Jurídico",
    "page": "14",
    "period": "2u",
    "fromLabel": "Solicitação formal do parecer",
    "toLabel": "Parecer jurídico emitido e registrado",
    "duration": "2 dias úteis"
  },
  "P06": {
    "name": "Cota inicial",
    "owner": "Staff",
    "page": "15",
    "period": "15?",
    "fromLabel": "Emissão do boleto, a confirmar",
    "toLabel": "Baixa da cota ou vencimento sem pagamento",
    "duration": "15 dias"
  },
  "P07": {
    "name": "Prazo adicional da cota",
    "owner": "Jurídico",
    "page": "15",
    "period": "evento",
    "fromLabel": "Marco a confirmar no §13.2",
    "toLabel": "Pagamento ou expiração validada",
    "duration": "15 dias corridos adicionais"
  },
  "P08": {
    "name": "Monitoramento interno",
    "owner": "Staff",
    "page": "3",
    "period": "0c",
    "fromLabel": "Cada dia com reparo ativo",
    "toLabel": "Acompanhamento interno registrado",
    "duration": "Diário"
  },
  "P09": {
    "name": "Contato com a oficina",
    "owner": "Staff",
    "page": "27",
    "period": "5d",
    "fromLabel": "Início do reparo ou último contato com a oficina",
    "toLabel": "Contato com oficina registrado",
    "duration": "A cada 5 dias corridos"
  },
  "P10": {
    "name": "Mudança relevante no reparo",
    "owner": "Staff",
    "page": "27",
    "period": "evento",
    "fromLabel": "Alteração relevante ou mudança de previsão",
    "toLabel": "Associado atualizado e evidência anexada",
    "duration": "Por ocorrência"
  }
}
