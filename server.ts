import express from 'express';
import { createServer as createViteServer } from 'vite';

const app = express();
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

app.post('/api/generate-mandate', async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Chave da API Gemini não configurada.' });
  }

  const { jobData } = req.body;
  if (!jobData) {
    return res.status(400).json({ error: 'Dados da vaga não fornecidos.' });
  }

  const prompt = buildTacticalMandatePrompt(jobData);

  const maxRetries = 3;
  const baseDelay = 2000;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.log(`Retry attempt ${attempt}/${maxRetries}, waiting ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1024,
              topP: 0.9,
              thinkingConfig: {
                thinkingBudget: 0
              }
            }
          })
        }
      );

      if (response.status === 429) {
        console.warn(`Gemini API rate limited (429), attempt ${attempt + 1}/${maxRetries + 1}`);
        if (attempt < maxRetries) continue;
        return res.status(429).json({ error: 'A API do Gemini está temporariamente sobrecarregada. Aguarde alguns segundos e tente novamente editando a vaga.' });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Gemini API error:', response.status, errorData);
        return res.status(response.status).json({ error: `Erro da API Gemini (${response.status})` });
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        console.error('Gemini API returned empty response:', data);
        return res.status(500).json({ error: 'Resposta vazia da API Gemini.' });
      }

      return res.json({ mandate: text.trim() });
    } catch (error) {
      console.error(`Gemini API call failed (attempt ${attempt + 1}):`, error);
      if (attempt === maxRetries) {
        return res.status(500).json({ error: 'Erro de conexão com a API Gemini.' });
      }
    }
  }
});

function buildTacticalMandatePrompt(job: any): string {
  return `Você é um consultor de recrutamento de vendas de alto nível no Brasil, especialista em análise tática de vagas comerciais. Com base nas informações da vaga abaixo, gere um "Resumo Tático da Vaga" — um parágrafo estratégico, direto e com linguagem de mercado (estilo Alfredo Soares / Aaron Ross), que sintetize a missão da posição para o recrutador.

O resumo deve cobrir:
1. O contexto da missão (o que a empresa vende e para quem)
2. O perfil tático necessário (Hunter, Closer, Farmer, etc.)
3. O principal desafio/obstáculo da posição
4. A recompensa (pacote de remuneração resumido)

INFORMAÇÕES DA VAGA:
- Cargo: ${job.title || 'Não informado'}
- Empresa: ${job.company || 'Não informado'}
- Descrição da Empresa: ${job.companyDescription || 'Não informado'}
- Produto/Solução: ${job.productSolution || 'Não informado'}
- Função: ${job.role || 'Não informado'}
- Senioridade: ${job.seniority || 'Não informado'}
- Localização: ${job.location || 'Não informado'}
- Descrição da Vaga: ${job.description || 'Não informado'}
- ICP (Perfil de Cliente Ideal): ${job.icp || 'Não informado'}
- Faixa Salarial: R$ ${job.salaryRange?.[0] || '?'}k - R$ ${job.salaryRange?.[1] || '?'}k
- Detalhes de Remuneração: ${job.compensationDetails || 'Não informado'}
- Skills Requeridas: ${Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : job.requiredSkills || 'Não informado'}
- Cultura: ${Array.isArray(job.cultureFit) ? job.cultureFit.join(', ') : job.cultureFit || 'Não informado'}
- Tech Stack: ${Array.isArray(job.techStack) ? job.techStack.join(', ') : 'Não informado'}
- Rotina Diária: ${Array.isArray(job.dailyRoutine) ? job.dailyRoutine.join('; ') : 'Não informado'}
- Perfil Ideal: ${job.idealProfile || 'Não informado'}

REGRAS:
- Escreva EM PORTUGUÊS DO BRASIL
- Use um tom autoritário e analítico, como se estivesse briefando um recrutador sênior
- Máximo de 4-5 frases, tudo em um único parágrafo fluido
- Comece com "Para esta missão na [Empresa]..."
- Não use bullet points, listas ou quebras de linha — é um texto corrido
- Seja específico com os dados fornecidos, não use generalizações vagas

Responda APENAS com o texto do resumo tático, sem explicações adicionais.`;
}

async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(5000, '0.0.0.0', () => {
    console.log('Server running on http://0.0.0.0:5000');
  });
}

startServer();
