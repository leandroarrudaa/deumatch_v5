
import { Role } from '../types';

export type RoleCategory = 'SDR_HUNTER' | 'CLOSER_AE' | 'GESTOR_LIDER';

export interface ArenaOption {
  id: string;
  text: string;
  tier: 'amateur' | 'intermediate' | 'elite';
  score: number;
}

export interface ArenaScenario {
  id: string;
  title: string;
  narrative: string;
  evaluates: string[];
  options: ArenaOption[];
}

export interface ArenaBank {
  category: RoleCategory;
  label: string;
  levelTitle: string;
  scenarios: ArenaScenario[];
}

export const ROLE_CATEGORY_MAP: Record<string, RoleCategory> = {
  'SDR': 'SDR_HUNTER',
  'BDR': 'SDR_HUNTER',
  'Farmer': 'SDR_HUNTER',
  'Closer': 'CLOSER_AE',
  'Account Executive': 'CLOSER_AE',
  'CS': 'CLOSER_AE',
  'Sales Manager': 'GESTOR_LIDER',
  'Head Comercial': 'GESTOR_LIDER',
  'COO': 'GESTOR_LIDER',
  'Sales Ops': 'GESTOR_LIDER',
  'RevOps': 'GESTOR_LIDER',
};

const shuffleOptions = (options: ArenaOption[]): ArenaOption[] => {
  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const ARENA_BANKS: Record<RoleCategory, ArenaBank> = {
  SDR_HUNTER: {
    category: 'SDR_HUNTER',
    label: 'SDR / HUNTER',
    levelTitle: 'HUNTER OPERATIONS',
    scenarios: [
      {
        id: 'sdr_1',
        title: 'Filtro de Secretária (Gatekeeper)',
        narrative: 'Você liga para o decisor de uma empresa que fatura R$50M/ano. A secretária atende com um tom firme: "O Dr. Mendes não recebe ligações comerciais. Pode enviar por e-mail." Você sabe que esse e-mail vai direto para a lixeira. Seu pipeline está seco e esse é o prospect mais qualificado da semana. O que você faz nos próximos 10 segundos?',
        evaluates: ['Energia', 'Influência', 'Resiliência'],
        options: [
          { id: 'sdr_1_a', text: 'Agradeço educadamente e peço o e-mail da secretária para enviar um material institucional, esperando uma abertura futura.', tier: 'amateur', score: 1 },
          { id: 'sdr_1_b', text: 'Digo que não é uma ligação comercial, e sim um retorno sobre uma solicitação que o Dr. Mendes fez em um evento recente (mesmo que não tenha feito), para gerar curiosidade.', tier: 'intermediate', score: 2 },
          { id: 'sdr_1_c', text: 'Chamo a secretária pelo nome, valido a importância do trabalho dela e peço que transmita uma mensagem específica com um dado de mercado que afeta diretamente a empresa, criando urgência legítima para o retorno.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'sdr_2',
        title: '"Me Manda um E-mail"',
        narrative: 'Após 47 tentativas, você finalmente consegue o decisor na linha. Ele diz com pressa: "Olha, estou entrando em reunião. Me manda um e-mail que eu dou uma olhada depois." Sua meta de agendamentos está 60% abaixo e a semana acaba amanhã. Esse prospect tem fit perfeito com seu produto. Cada segundo conta.',
        evaluates: ['Energia', 'Influência'],
        options: [
          { id: 'sdr_2_a', text: 'Aceito prontamente, pergunto o e-mail dele e envio um material padrão da empresa com meu contato, torcendo para ele responder.', tier: 'amateur', score: 1 },
          { id: 'sdr_2_b', text: 'Aceito enviar o e-mail, mas antes faço uma pergunta de qualificação rápida: "Só para eu enviar algo relevante — hoje vocês já usam alguma solução para [problema]?" e tento engajar.', tier: 'intermediate', score: 2 },
          { id: 'sdr_2_c', text: 'Digo: "Perfeito, vou enviar. Mas só 15 segundos — quero garantir que não vou perder seu tempo com algo genérico. O que mais te tira o sono hoje na operação comercial?" e uso a resposta para agendar um horário específico no mesmo e-mail.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'sdr_3',
        title: '"Não Tenho Interesse Agora"',
        narrative: 'O prospect é um VP de Vendas de uma scale-up que triplicou o time no último ano. Ele atende a cold call e diz com voz cansada: "Cara, eu recebo 20 ligações dessas por dia. Não tenho interesse." Antes de desligar, você tem uma janela de 5 segundos. Os dados que você pesquisou mostram que ele postou no LinkedIn sobre "dificuldade em onboarding de novos vendedores" há 2 dias.',
        evaluates: ['Resiliência', 'Influência'],
        options: [
          { id: 'sdr_3_a', text: 'Peço desculpa pelo incômodo e me coloco à disposição se ele mudar de ideia no futuro, deixando meu contato.', tier: 'amateur', score: 1 },
          { id: 'sdr_3_b', text: 'Digo rapidamente: "Entendo totalmente, mas eu vi que vocês triplicaram o time. Normalmente quem cresce rápido assim enfrenta [problema específico]. É o seu caso?" e espero a reação.', tier: 'intermediate', score: 2 },
          { id: 'sdr_3_c', text: 'Uso o dado do LinkedIn como gatilho: "Vi seu post sobre onboarding — ajudamos a [empresa similar] a reduzir o ramp-up de 6 para 2 meses. Se eu estiver errado, desligamos em 30 segundos. Justo?" e crio um micro-compromisso.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'sdr_4',
        title: 'Desligar na Cara',
        narrative: 'Você fez 80 ligações hoje. Na 81ª, o prospect atende, escuta 3 segundos e desliga sem dizer nada. Seu CRM mostra que essa é a terceira vez que ele faz isso em 30 dias. Sua líder está monitorando o dashboard em tempo real e a pressão é brutal. Você sente a frustração subir, mas ainda precisa bater 3 agendamentos hoje.',
        evaluates: ['Resiliência', 'Energia'],
        options: [
          { id: 'sdr_4_a', text: 'Marco como "não contatado" no CRM e passo para o próximo da lista. Se ele não quer falar, não vou insistir. Existem outros prospects.', tier: 'amateur', score: 1 },
          { id: 'sdr_4_b', text: 'Envio um WhatsApp curto e profissional: "Oi [Nome], tentei ligar mas a ligação caiu. Posso te enviar um resumo de 2 minutos sobre como ajudamos [empresa similar]?" e mudo o canal.', tier: 'intermediate', score: 2 },
          { id: 'sdr_4_c', text: 'Ligo de volta imediatamente com tom descontraído: "Opa, acho que caiu a ligação! Eu ia ser rápido — tenho um case de [resultado] em 90 dias que é a cara da [empresa dele]." e uso a persistência como demonstração de valor.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'sdr_5',
        title: 'Agendamento de Reunião',
        narrative: 'Milagre: o prospect está engajado na ligação. Ele disse "Interessante" duas vezes e perguntou como funciona o pricing. Você sente que ele está pronto para agendar, mas também sabe que no momento em que ele desligar, a magia acaba e ele volta para a rotina caótica. Sua missão é travar um compromisso no calendário antes de ele desligar.',
        evaluates: ['Influência', 'Energia'],
        options: [
          { id: 'sdr_5_a', text: 'Pergunto: "Quer que eu te mande um link do Calendly para você escolher o melhor horário?" e envio por e-mail logo em seguida.', tier: 'amateur', score: 1 },
          { id: 'sdr_5_b', text: 'Sugiro dois horários específicos: "Consigo na terça às 10h ou quinta às 14h — qual funciona melhor para você?" e fecho com opção binária.', tier: 'intermediate', score: 2 },
          { id: 'sdr_5_c', text: 'Digo: "Vou mandar o invite agora enquanto a gente fala — terça 10h funciona? Vai ser 20 minutos com nosso especialista, que vai te mostrar como [empresa similar] resolveu exatamente isso." e envio o convite em tempo real.', tier: 'elite', score: 3 },
        ]
      },
    ]
  },
  CLOSER_AE: {
    category: 'CLOSER_AE',
    label: 'CLOSER / AE',
    levelTitle: 'CLOSER ENTERPRISE',
    scenarios: [
      {
        id: 'closer_1',
        title: 'Objeção de Preço Alto',
        narrative: 'Estágio final da negociação. O deal vale R$180K/ano. O CFO entra na call pela primeira vez e diz secamente: "Vi a proposta. Está 35% acima do que pagamos hoje no concorrente. Vocês são bons, mas não são 35% melhores." Seu champion interno fica em silêncio, esperando sua resposta. O quarter fecha em 5 dias e esse deal é 40% da sua meta.',
        evaluates: ['Assertividade', 'Competição'],
        options: [
          { id: 'closer_1_a', text: 'Ofereço um desconto imediato de 15% para "fechar ainda neste quarter" e peço que ele reconsidere a proposta com a redução.', tier: 'amateur', score: 1 },
          { id: 'closer_1_b', text: 'Reframo a comparação: "O custo é 35% maior, mas o ROI dos nossos clientes é em média 3x superior. Posso te mostrar o cálculo de payback?" e apresento uma análise de TCO.', tier: 'intermediate', score: 2 },
          { id: 'closer_1_c', text: 'Não discuto preço. Volto para a dor: "Entendo a preocupação com custo, [CFO]. Me diz uma coisa: quanto está custando por mês o problema que o [Champion] me descreveu?" e uso o silêncio estratégico para que o CFO internalize o custo da inação.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'closer_2',
        title: 'Comparação com Concorrente',
        narrative: 'O prospect acaba de receber uma proposta da sua principal concorrente — 20% mais barata com features parecidas. Ele te mostra o comparativo lado a lado numa planilha e diz: "Me convence por que eu deveria pagar mais por vocês." Você sabe que o concorrente tem pontos fracos em suporte e implementação, mas o prospect está deslumbrado com o preço baixo.',
        evaluates: ['Assertividade', 'Confronto'],
        options: [
          { id: 'closer_2_a', text: 'Aponto os diferenciais técnicos do meu produto e listo funcionalidades que o concorrente não tem, tentando vencer no feature-by-feature.', tier: 'amateur', score: 1 },
          { id: 'closer_2_b', text: 'Peço para conversar com alguém que já usou o concorrente no mercado: "Posso te conectar com 2 clientes nossos que migraram do [concorrente]? Eles podem contar a experiência real."', tier: 'intermediate', score: 2 },
          { id: 'closer_2_c', text: 'Mudo o frame: "Essa planilha compara features, mas a pergunta errada é \'quem tem mais features\'. A pergunta certa é: \'quem vai resolver seu problema em 90 dias?\' Vamos construir juntos a métrica que importa para VOCÊ e comparar nisso."', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'closer_3',
        title: '"Preciso Falar com Meu Sócio"',
        narrative: 'Depois de 4 reuniões e uma demo customizada, o decisor diz com um sorriso nervoso: "Gostei muito, mas preciso conversar com meu sócio antes de assinar. Ele que cuida da parte financeira." Você desconfia que o "sócio" é um muro imaginário — ou real, mas que nunca esteve no processo. O contrato está pronto para assinatura.',
        evaluates: ['Confronto', 'Competição'],
        options: [
          { id: 'closer_3_a', text: 'Entendo perfeitamente e pergunto até quando posso esperar a resposta, deixando claro que a condição especial expira no final do mês.', tier: 'amateur', score: 1 },
          { id: 'closer_3_b', text: 'Ofereço: "Posso fazer uma call rápida de 15 minutos com você e seu sócio juntos? Assim eu tiro as dúvidas dele na hora e não corro o risco de você ter que \'revender\' internamente."', tier: 'intermediate', score: 2 },
          { id: 'closer_3_c', text: 'Investigo o real bloqueio: "Claro. Me ajuda a entender — se o seu sócio disser sim, você assina amanhã? Ou tem alguma outra preocupação que a gente ainda não conversou?" e desmoascaro a objeção real por trás da cortina de fumaça.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'closer_4',
        title: 'Dúvida Técnica de Última Hora',
        narrative: 'Contrato na mesa. O prospect pega a caneta e, segundos antes de assinar, seu gerente de TI liga e levanta uma preocupação de segurança: "E a LGPD? Onde ficam nossos dados? Qual a certificação de vocês?" O prospect fica inseguro na hora e diz: "Melhor esperarmos para esclarecer isso antes." Todo o momentum desmorona.',
        evaluates: ['Assertividade', 'Competição'],
        options: [
          { id: 'closer_4_a', text: 'Concordo em pausar e prometo enviar toda a documentação de segurança por e-mail para o TI avaliar com calma antes de reagendarmos.', tier: 'amateur', score: 1 },
          { id: 'closer_4_b', text: 'Peço para colocar o gerente de TI no viva-voz agora e respondo as 3 perguntas principais de cabeça (LGPD, localização de dados, certificações), mostrando preparação.', tier: 'intermediate', score: 2 },
          { id: 'closer_4_c', text: 'Digo: "Ótima pergunta. Vou pedir pro nosso CTO ligar pro seu TI nos próximos 30 minutos. Enquanto isso, podemos avançar com a assinatura condicionada? Se o TI reprovar em 48h, o contrato é cancelado sem custo." e crio uma ponte que mantém o deal vivo.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'closer_5',
        title: 'Assinatura de Contrato',
        narrative: 'O deal está maduro. O prospect já falou "sim" verbalmente, mas há 3 semanas o contrato está parado no jurídico. A cada follow-up, ele diz "essa semana sai". Seu VP de Vendas já perguntou duas vezes se esse deal é real. Você sente que está perdendo credibilidade interna e que o prospect está esfriando a cada dia que passa.',
        evaluates: ['Competição', 'Confronto'],
        options: [
          { id: 'closer_5_a', text: 'Envio mais um follow-up educado perguntando se há previsão de retorno do jurídico e me coloco à disposição para tirar dúvidas.', tier: 'amateur', score: 1 },
          { id: 'closer_5_b', text: 'Ligo para o prospect e sou transparente: "Preciso ser honesto: meu time está me pressionando sobre a previsibilidade desse deal. Consigo te ajudar com algo para destravar no jurídico?"', tier: 'intermediate', score: 2 },
          { id: 'closer_5_c', text: 'Crio urgência real: "Vi que a nova regulamentação do setor entra em vigor dia X. Nossos clientes que implementaram antes ganharam 90 dias de vantagem. Posso agendar uma call com nosso jurídico e o de vocês amanhã às 10h para alinhar os últimos pontos juntos?"', tier: 'elite', score: 3 },
        ]
      },
    ]
  },
  GESTOR_LIDER: {
    category: 'GESTOR_LIDER',
    label: 'GESTOR / LÍDER',
    levelTitle: 'STRATEGIC COMMAND',
    scenarios: [
      {
        id: 'gestor_1',
        title: 'Vendedor Estrela Parou de Usar o CRM',
        narrative: 'Seu melhor vendedor — que faz 150% da meta todo mês — simplesmente parou de atualizar o CRM. O pipeline dele é uma caixa preta. O RevOps está te cobrando previsibilidade, o CEO quer ver o forecast, mas seus números são ficção sem os dados desse vendedor. Se você pressionar demais, ele pode sair e levar R$2M de pipeline.',
        evaluates: ['Planejamento', 'Julgamento'],
        options: [
          { id: 'gestor_1_a', text: 'Envio um comunicado geral para o time reforçando a obrigatoriedade do CRM, sem citar nomes, e espero que ele entenda o recado indiretamente.', tier: 'amateur', score: 1 },
          { id: 'gestor_1_b', text: 'Tenho uma conversa 1:1 onde explico o impacto nos números e proponho que ele dedique 15 minutos por dia ao CRM, oferecendo um assistente de SDR para ajudá-lo com o data entry.', tier: 'intermediate', score: 2 },
          { id: 'gestor_1_c', text: 'Reframo o CRM como ferramenta de poder para ELE: "Hoje você é o melhor, mas sem dados, quando vier uma promoção ou bônus diferenciado, eu não consigo provar que você merece. Vou criar um dashboard exclusivo com seus números para você se promover sozinho." e atrelo a atualização ao interesse pessoal dele.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'gestor_2',
        title: 'Conflito Entre Membros do Time',
        narrative: 'Dois vendedores seniores estão em guerra aberta. Um acusa o outro de "roubar" um lead enterprise que estava no pipeline dele. A tensão contaminou o time inteiro, que se dividiu em "facções". Na reunião de segunda, o clima é de funeral. A produtividade caiu 30% na última semana por causa das fofocas.',
        evaluates: ['Julgamento', 'Sensibilidade Interpessoal'],
        options: [
          { id: 'gestor_2_a', text: 'Decido quem fica com o lead baseado em quem contatou primeiro o prospect, comunico a decisão e peço que ambos "sigam em frente como profissionais".', tier: 'amateur', score: 1 },
          { id: 'gestor_2_b', text: 'Reúno os dois em separado, ouço cada versão, e proponho dividir o lead: um faz a venda e o outro recebe crédito parcial na comissão. Depois, implemento uma política clara de ownership de leads.', tier: 'intermediate', score: 2 },
          { id: 'gestor_2_c', text: 'Na reunião de time, abordo o elefante na sala: "Vou ser direto: sei do conflito e é minha responsabilidade resolver. Nenhum deal vale mais que a cultura do time." Resolvo o caso com transparência, depois crio um comitê de 3 pessoas (incluindo os envolvidos) para definir as novas regras de engagement do pipeline.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'gestor_3',
        title: 'Queda Repentina de Meta',
        narrative: 'Faltam 10 dias para fechar o mês e o time está 45% abaixo da meta. Três deals "certos" escorregaram para o próximo quarter. O CEO agendou uma reunião amanhã para "entender o que está acontecendo". O moral do time está no chão e dois vendedores começaram a atualizar o LinkedIn (sinais de fuga).',
        evaluates: ['Planejamento', 'Sensibilidade Interpessoal'],
        options: [
          { id: 'gestor_3_a', text: 'Convoco uma reunião de emergência e peço que cada vendedor liste os deals que ainda podem fechar no mês, depois cobro atividade máxima nos próximos 10 dias.', tier: 'amateur', score: 1 },
          { id: 'gestor_3_b', text: 'Faço um war room: priorizo os 5 deals com maior probabilidade de fechar, assumo pessoalmente as negociações críticas como "segundo closer" e redistribuo metas menores entre o time para dar vitórias rápidas.', tier: 'intermediate', score: 2 },
          { id: 'gestor_3_c', text: 'Separo o time em dois: grupo "resgate" (foca nos deals atrasados com blitz de ligações) e grupo "futuro" (prepara o pipeline do próximo mês para não repetir o ciclo). Para o CEO, apresento não uma desculpa, mas um plano de 30-60-90 dias com mudanças estruturais e peço apoio para implementar.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'gestor_4',
        title: 'Pipeline Desorganizado',
        narrative: 'Você assumiu um time há 30 dias. O pipeline tem 200 deals, mas ao investigar, 70% são "zumbis" — oportunidades paradas há meses que ninguém movimentou. Os vendedores inflam o pipeline para parecer que estão trabalhando. Seu forecast é pura ficção. O board quer previsibilidade e você precisa limpar a casa sem desmotivar o time.',
        evaluates: ['Planejamento', 'Julgamento'],
        options: [
          { id: 'gestor_4_a', text: 'Peço que cada vendedor revise seu pipeline e marque como "perdido" os deals inativos há mais de 60 dias, estabelecendo como nova regra que deals parados serão removidos automaticamente.', tier: 'amateur', score: 1 },
          { id: 'gestor_4_b', text: 'Faço um "Pipeline Audit" individual com cada vendedor: reviso deal por deal, questiono a probabilidade real e crio critérios objetivos de qualificação (BANT/MEDDIC) para entrada e permanência no pipeline.', tier: 'intermediate', score: 2 },
          { id: 'gestor_4_c', text: 'Comunico ao time: "Vamos fazer uma \'Queima de Pipeline\' — quem limpar proativamente os deals mortos e me trouxer um pipeline real de 30 deals qualificados ganha [incentivo]. Prefiro 30 deals reais a 200 ilusões." e transformo a limpeza em competição gamificada com premiação para quem tiver o pipeline mais saudável.', tier: 'elite', score: 3 },
        ]
      },
      {
        id: 'gestor_5',
        title: 'Feedback Difícil Após Demissão',
        narrative: 'Você precisou demitir um vendedor querido pelo time (mas que não performava há 4 meses). Na reunião seguinte, o time está em silêncio. Ninguém faz perguntas. Você sente que todos estão pensando: "Sou o próximo?" A confiança no líder (você) despencou. Alguns vendedores que antes eram abertos agora se fecharam completamente.',
        evaluates: ['Sensibilidade Interpessoal', 'Julgamento'],
        options: [
          { id: 'gestor_5_a', text: 'Sigo a reunião normalmente, foco nos números da semana e evito mencionar o desligamento, deixando o time processar individualmente. Se alguém perguntar, respondo com "foi uma decisão da empresa".', tier: 'amateur', score: 1 },
          { id: 'gestor_5_b', text: 'Abro a reunião reconhecendo o momento: "Sei que o desligamento do [Nome] afetou todo mundo. Ele é uma boa pessoa, mas os resultados não estavam acontecendo. Isso não muda o valor de nenhum de vocês." e abro espaço para perguntas.', tier: 'intermediate', score: 2 },
          { id: 'gestor_5_c', text: 'Cancelo a pauta normal e faço uma sessão de vulnerabilidade: "Demitir alguém é a pior parte do meu trabalho. Quero que vocês saibam que antes de demitir, eu dei 3 feedbacks, ofereci treinamento e mudei a carteira dele. Se um dia EU não estiver te apoiando, me cobre — porque eu não quero chegar nesse ponto com ninguém aqui." e recontrato a relação de confiança com transparência radical.', tier: 'elite', score: 3 },
        ]
      },
    ]
  },
};

export const getRoleCategory = (role: string): RoleCategory => {
  return ROLE_CATEGORY_MAP[role] || 'SDR_HUNTER';
};

export const getArenaBank = (role: string): ArenaBank => {
  const category = getRoleCategory(role);
  const bank = ARENA_BANKS[category];
  return {
    ...bank,
    scenarios: bank.scenarios.map(s => ({
      ...s,
      options: shuffleOptions(s.options),
    })),
  };
};
