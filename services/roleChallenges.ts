
import { Role } from '../types';

interface ChallengeConfig {
  text: string;
  category: string;
}

export const ROLE_CHALLENGES: Record<Role | string, ChallengeConfig[]> = {
  'SDR': [
    { text: "O prospect atende e diz: 'Não tenho interesse, já uso um concorrente e estou feliz'. Como você desperta a curiosidade dele em 30 segundos?", category: "Concorrência" },
    { text: "Você conseguiu falar com o decisor, mas ele diz: 'Me manda um e-mail que eu dou uma olhada'. Como você tenta garantir um próximo passo real?", category: "Evasão" },
    { text: "A secretária diz que o diretor não atende ligações comerciais. Qual a sua abordagem para conseguir passar por ela ou obter o contato direto?", category: "Gatekeeper" }
  ],
  'BDR': [
    { text: "Você está prospectando uma empresa grande e o contato diz: 'Não temos orçamento aprovado para novas ferramentas este ano'. O que você responde?", category: "Orçamento" },
    { text: "O cliente diz que só pode falar daqui a 6 meses. Como você tenta criar um senso de urgência para falar agora?", category: "Timing" },
    { text: "O lead pergunta o preço logo no início da ligação fria. Como você contorna para vender valor antes de falar de preço?", category: "Preço Prematuro" }
  ],
  'Closer': [
    { text: "Na hora de fechar, o cliente diz: 'Seu produto é ótimo, mas está 20% mais caro que o concorrente'. O que você faz?", category: "Preço" },
    { text: "O cliente diz: 'Preciso pensar e conversar com meu sócio'. Como você tenta resolver essa objeção na hora?", category: "Decisor Oculto" },
    { text: "O cliente quer fechar, mas pede um desconto que você não pode dar. Como você negocia mantendo o valor?", category: "Desconto" }
  ],
  'Account Executive': [
    { text: "Seu principal contato na empresa saiu. O novo gestor quer rever todos os contratos. Como você garante que eles fiquem com você?", category: "Mudança de Contato" },
    { text: "O cliente diz que vai cancelar porque não está vendo valor na ferramenta. Como você reverte essa situação?", category: "Churn" },
    { text: "O cliente pede uma funcionalidade que o produto não tem para fechar o contrato. Como você contorna?", category: "Feature Request" }
  ],
  'CS': [
    { text: "O cliente liga chateado dizendo que o suporte demorou para responder. Como você acalma a situação e resolve o problema?", category: "Insatisfação" },
    { text: "O cliente diz que vai cancelar porque 'não está usando muito'. Como você mostra o valor que ele está perdendo?", category: "Baixa Adoção" },
    { text: "Você precisa oferecer um plano mais caro (Upsell), mas o cliente está relutante em gastar mais. Qual sua abordagem?", category: "Upsell" }
  ],
  'Sales Manager': [
    { text: "Um vendedor do seu time não bateu a meta por 2 meses seguidos. Como você inicia a conversa de feedback com ele?", category: "Gestão de Performance" },
    { text: "A meta do mês aumentou, mas o time está desmotivado. O que você diz na reunião de segunda-feira?", category: "Motivação" },
    { text: "Dois vendedores estão disputando a comissão do mesmo cliente. Como você resolve o conflito de forma justa?", category: "Conflito Interno" }
  ],
  'Farmer': [
    { text: "O cliente diz que está satisfeito com o pacote básico. Como você planta a semente para ele querer o pacote premium?", category: "Expansão" },
    { text: "O cliente ameaça ir para o concorrente por causa de preço. Como você defende seu produto?", category: "Retenção" },
    { text: "O contrato está vencendo e o cliente não responde seus e-mails de renovação. O que você faz?", category: "Renovação" }
  ],
  'Sales Ops': [
    { text: "Os vendedores não estão preenchendo o CRM corretamente. Como você os convence da importância disso sem ser o 'chato'?", category: "Adoção de Processo" },
    { text: "Você precisa implementar uma mudança no processo que vai dar mais trabalho para o time no início. Como você 'vende' essa ideia?", category: "Change Management" },
    { text: "A diretoria pede um relatório urgente, mas os dados estão incompletos. Como você gerencia essa expectativa?", category: "Gestão de Stakeholders" }
  ],
  'RevOps': [
    { text: "Marketing diz que mandou leads bons, Vendas diz que os leads são ruins. Como você investiga quem tem razão?", category: "Alinhamento Interdepartamental" },
    { text: "Precisamos cortar custos de ferramentas. Como você decide o que é essencial e o que pode ser cortado?", category: "Otimização de Custos" },
    { text: "Como você explica para um vendedor que a comissão dele foi calculada errada (para menos) e será corrigida?", category: "Comunicação Sensível" }
  ],
  'Head Comercial': [
    { text: "A operação não vai bater a meta este mês. Como você comunica isso para o CEO e qual o plano de ação?", category: "Comunicação Executiva" },
    { text: "Você precisa demitir uma pessoa que é muito querida pelo time, mas não entrega resultados. Como conduz?", category: "Desligamento" },
    { text: "O time está reclamando que o produto está difícil de vender. Como você motiva a equipe a vender o que tem hoje?", category: "Liderança" }
  ],
  'COO': [
    { text: "As vendas caíram 30% no último trimestre. Quais são as 3 primeiras coisas que você analisa?", category: "Diagnóstico" },
    { text: "Existe uma briga cultural entre o time de Vendas (agressivo) e o time de Produto (técnico). Como você une os dois?", category: "Cultura Organizacional" },
    { text: "Precisamos aumentar a margem de lucro. Você prefere aumentar preço ou cortar custos? Por quê?", category: "Estratégia Financeira" }
  ]
};

export const getRandomChallenge = (role: string): { text: string; category: string } => {
  const challenges = ROLE_CHALLENGES[role] || ROLE_CHALLENGES['SDR'];
  const randomIndex = Math.floor(Math.random() * challenges.length);
  return challenges[randomIndex];
};
