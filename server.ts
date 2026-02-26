import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import * as db from './db';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// ==================== AUTH API ====================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, inviteToken, userRole, cnpj, companyName, segment, cpf, whatsapp, targetRole } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    if (password.length < 6) return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });

    const adminCnt = await db.adminCount();
    const isFirstAdmin = adminCnt === 0;

    let finalRole: 'admin' | 'company' | 'candidate' = isFirstAdmin ? 'admin' : (userRole || 'candidate');

    if (finalRole === 'admin' && !isFirstAdmin) {
      if (!inviteToken) return res.status(403).json({ error: 'Cadastro de admin apenas via link de convite.' });
      const invite = await db.getInviteByToken(inviteToken);
      if (!invite) return res.status(403).json({ error: 'Link de convite inválido ou expirado.' });
      if (invite.email.toLowerCase() !== email.toLowerCase()) return res.status(403).json({ error: 'Este convite foi gerado para outro e-mail.' });
    }

    if (finalRole === 'company') {
      if (!cnpj || !companyName || !segment) return res.status(400).json({ error: 'CNPJ, nome da empresa e segmento são obrigatórios.' });
    }
    if (finalRole === 'candidate') {
      if (!cpf || !whatsapp || !targetRole) return res.status(400).json({ error: 'CPF, WhatsApp e cargo pretendido são obrigatórios.' });
    }

    const existing = await db.getUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });

    let user;
    if (finalRole === 'candidate') {
      user = await db.createCandidateFromAuth({ name, email, password, userRole: 'candidate', cpf, whatsapp, targetRole });
    } else {
      user = await db.createUser({ name, email, password, userRole: finalRole, cnpj, companyName, segment });
    }

    if (inviteToken) await db.markInviteUsed(inviteToken);
    const sessionToken = await db.createSession(user.id);
    res.status(201).json({ user, token: sessionToken });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Erro ao criar conta.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios.' });

    const user = await db.verifyPassword(email, password);
    if (!user) return res.status(401).json({ error: 'Email ou senha incorretos.' });

    const sessionToken = await db.createSession(user.id);
    res.json({ user, token: sessionToken });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ error: 'Erro ao fazer login.' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Não autenticado.' });

    const user = await db.getSessionUser(token);
    if (!user) return res.status(401).json({ error: 'Sessão expirada.' });

    res.json(user);
  } catch (error) {
    console.error('Error checking session:', error);
    res.status(500).json({ error: 'Erro ao verificar sessão.' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) await db.deleteSession(token);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao fazer logout.' });
  }
});

app.post('/api/auth/invite', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Não autenticado.' });

    const user = await db.getSessionUser(token);
    if (!user) return res.status(401).json({ error: 'Sessão expirada.' });

    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email é obrigatório.' });

    const inviteToken = await db.createInviteToken(email, user.id);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const inviteLink = `${baseUrl}/?invite=${inviteToken}`;

    res.json({ inviteLink, token: inviteToken });
  } catch (error) {
    console.error('Error creating invite:', error);
    res.status(500).json({ error: 'Erro ao gerar convite.' });
  }
});

app.get('/api/auth/invite/:token', async (req, res) => {
  try {
    const invite = await db.getInviteByToken(req.params.token);
    if (!invite) return res.status(404).json({ error: 'Convite inválido ou expirado.' });
    res.json({ email: invite.email, valid: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao verificar convite.' });
  }
});

app.get('/api/auth/setup-status', async (_req, res) => {
  try {
    const count = await db.adminCount();
    res.json({ needsSetup: count === 0 });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao verificar status.' });
  }
});

// ==================== AUTH MIDDLEWARE ====================

const requireAuth = async (req: any, res: any, next: any) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Não autenticado.' });
    const user = await db.getSessionUser(token);
    if (!user) return res.status(401).json({ error: 'Sessão expirada.' });
    req.authUser = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Erro de autenticação.' });
  }
};

const requireRole = (...roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.authUser) return res.status(401).json({ error: 'Não autenticado.' });
    if (!roles.includes(req.authUser.userRole)) return res.status(403).json({ error: 'Acesso negado.' });
    next();
  };
};

app.use('/api/jobs', requireAuth);
app.use('/api/candidates', requireAuth);
app.use('/api/applications', requireAuth);
app.use('/api/stats', requireAuth, requireRole('admin'));
app.use('/api/generate-mandate', requireAuth, requireRole('admin', 'company'));

// ==================== JOBS API ====================

app.get('/api/jobs', async (req: any, res) => {
  try {
    const jobs = await db.getAllJobs();
    if (req.authUser.userRole === 'candidate') {
      return res.json(jobs.map((j: any) => ({ id: j.id, title: j.title, company: j.company, role: j.role, seniority: j.seniority, location: j.location, description: j.description, active: j.active })));
    }
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Erro ao buscar vagas.' });
  }
});

app.get('/api/jobs/:id', async (req: any, res) => {
  try {
    const job = await db.getJobById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Vaga não encontrada.' });
    res.json(job);
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({ error: 'Erro ao buscar vaga.' });
  }
});

app.post('/api/jobs', requireRole('admin', 'company'), async (req: any, res) => {
  try {
    const job = await db.createJob(req.body);
    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Erro ao criar vaga.' });
  }
});

app.put('/api/jobs/:id', requireRole('admin', 'company'), async (req: any, res) => {
  try {
    const job = await db.updateJob(req.params.id, req.body);
    if (!job) return res.status(404).json({ error: 'Vaga não encontrada.' });
    res.json(job);
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ error: 'Erro ao atualizar vaga.' });
  }
});

app.delete('/api/jobs/:id', requireRole('admin'), async (req: any, res) => {
  try {
    await db.deleteJob(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: 'Erro ao deletar vaga.' });
  }
});

// ==================== CANDIDATES API ====================

app.get('/api/candidates', requireRole('admin', 'company'), async (_req, res) => {
  try {
    const candidates = await db.getAllCandidates();
    res.json(candidates);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Erro ao buscar candidatos.' });
  }
});

app.get('/api/candidates/:id', async (req: any, res) => {
  try {
    if (req.authUser.userRole === 'candidate' && req.authUser.linkedCandidateId !== req.params.id) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }
    const candidate = await db.getCandidateById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidato não encontrado.' });
    res.json(candidate);
  } catch (error) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({ error: 'Erro ao buscar candidato.' });
  }
});

app.post('/api/candidates', requireRole('admin', 'company'), async (req: any, res) => {
  try {
    const candidate = await db.createCandidate(req.body);
    res.status(201).json(candidate);
  } catch (error) {
    console.error('Error creating candidate:', error);
    res.status(500).json({ error: 'Erro ao criar candidato.' });
  }
});

app.put('/api/candidates/:id', async (req: any, res) => {
  try {
    if (req.authUser.userRole === 'candidate' && req.authUser.linkedCandidateId !== req.params.id) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }
    const candidate = await db.updateCandidate(req.params.id, req.body);
    if (!candidate) return res.status(404).json({ error: 'Candidato não encontrado.' });
    res.json(candidate);
  } catch (error) {
    console.error('Error updating candidate:', error);
    res.status(500).json({ error: 'Erro ao atualizar candidato.' });
  }
});

app.delete('/api/candidates/:id', requireRole('admin'), async (req: any, res) => {
  try {
    await db.deleteCandidate(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting candidate:', error);
    res.status(500).json({ error: 'Erro ao deletar candidato.' });
  }
});

// ==================== APPLICATIONS API ====================

app.get('/api/applications', requireRole('admin', 'company'), async (_req, res) => {
  try {
    const applications = await db.getAllApplications();
    res.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Erro ao buscar candidaturas.' });
  }
});

app.post('/api/applications', requireRole('admin', 'company'), async (req: any, res) => {
  try {
    const application = await db.createApplication(req.body);
    res.status(201).json(application);
  } catch (error) {
    console.error('Error creating application:', error);
    res.status(500).json({ error: 'Erro ao criar candidatura.' });
  }
});

app.patch('/api/applications/:jobId/:candidateId', requireRole('admin', 'company'), async (req: any, res) => {
  try {
    const { status } = req.body;
    const application = await db.updateApplicationStatus(req.params.jobId, req.params.candidateId, status);
    if (!application) return res.status(404).json({ error: 'Candidatura não encontrada.' });
    res.json(application);
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ error: 'Erro ao atualizar candidatura.' });
  }
});

app.delete('/api/applications/:jobId/:candidateId', requireRole('admin'), async (req: any, res) => {
  try {
    await db.deleteApplication(req.params.jobId, req.params.candidateId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting application:', error);
    res.status(500).json({ error: 'Erro ao deletar candidatura.' });
  }
});

// ==================== USER PROFILE API ====================

app.put('/api/auth/profile', requireAuth, async (req: any, res) => {
  try {
    const role = req.authUser.userRole;
    const companyFields = ['companyBio', 'companyLogo', 'productDescription', 'icpDescription', 'sectorChallenges', 'onboardingCompleted', 'tradeName', 'cnpj', 'companyName', 'segment'];
    const filtered: Record<string, any> = {};
    for (const [key, val] of Object.entries(req.body)) {
      if (role === 'company' && companyFields.includes(key)) {
        filtered[key] = val;
      }
    }
    if (Object.keys(filtered).length === 0) return res.status(400).json({ error: 'Nenhum campo válido para atualizar.' });
    const updated = await db.updateUserProfile(req.authUser.id, filtered);
    if (!updated) return res.status(400).json({ error: 'Erro ao atualizar.' });
    res.json(updated);
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Erro ao atualizar perfil.' });
  }
});

// ==================== STATS API ====================

app.get('/api/stats', async (_req, res) => {
  try {
    const stats = await db.getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
  }
});

// ==================== GEMINI API ====================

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
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2048,
              topP: 0.9,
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
  await db.seedDatabase();

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(5000, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:5000 (${process.env.NODE_ENV || 'development'})`);
  });
}

startServer();
