import React, { useState, useEffect } from 'react';
import {
  Flame,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Users,
  BrainCircuit,
  Target,
  Shield,
  ChevronRight,
  Loader,
  Zap,
  Crown,
  UserPlus,
  LogIn,
  AlertCircle,
  Building2,
  User,
  Lock,
  Mail,
  Briefcase,
  Phone,
  FileText,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

interface LoginPageProps {
  onAuth: (user: any, token: string) => void;
  inviteToken?: string | null;
}

type AuthMode = 'login' | 'choose-role' | 'register-company' | 'register-candidate' | 'register-admin';

export const LoginPage: React.FC<LoginPageProps> = ({ onAuth, inviteToken }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [mounted, setMounted] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  const [cnpj, setCnpj] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [segment, setSegment] = useState('');

  const [cpf, setCpf] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [targetRole, setTargetRole] = useState('SDR');

  const [validFields, setValidFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('/api/auth/setup-status')
      .then(r => r.json())
      .then(data => {
        if (data.needsSetup) {
          setNeedsSetup(true);
          setMode('register-admin');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (inviteToken) {
      fetch(`/api/auth/invite/${inviteToken}`)
        .then(r => r.json())
        .then(data => {
          if (data.valid) {
            setInviteEmail(data.email);
            setEmail(data.email);
            setMode('register-admin');
          } else {
            setError('Link de convite inválido ou expirado.');
          }
        })
        .catch(() => setError('Erro ao verificar convite.'));
    }
  }, [inviteToken]);

  const markValid = (field: string, value: string, minLen = 1) => {
    setValidFields(prev => ({ ...prev, [field]: value.length >= minLen }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        onAuth(data.user, data.token);
      } else {
        const isCompany = mode === 'register-company';
        const isCandidate = mode === 'register-candidate';
        const body: any = {
          name,
          email,
          password,
          inviteToken: inviteToken || undefined,
          userRole: isCompany ? 'company' : isCandidate ? 'candidate' : 'admin',
        };
        if (isCompany) {
          body.cnpj = cnpj;
          body.companyName = companyName;
          body.segment = segment;
        }
        if (isCandidate) {
          body.cpf = cpf;
          body.whatsapp = whatsapp;
          body.targetRole = targetRole;
        }
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        onAuth(data.user, data.token);
      }
    } catch (err: any) {
      setError(err.message || 'Erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: BrainCircuit, title: 'Matching Psicométrico', desc: 'Big Five + Arena de Decisão para matches de precisão cirúrgica.', color: 'from-violet-500 to-purple-600' },
    { icon: Target, title: 'Pipeline Inteligente', desc: 'Kanban visual com movimentação de candidatos em tempo real.', color: 'from-[#FF7F47] to-[#FF0072]' },
    { icon: Crown, title: 'Top Performers', desc: 'Identifique os melhores talentos com o sistema de prestige.', color: 'from-amber-400 to-yellow-500' },
    { icon: Zap, title: 'IA Comportamental', desc: 'Análises profundas de DNA comercial e potência de vendas.', color: 'from-emerald-400 to-teal-500' },
  ];

  const inputClass = (field: string) =>
    `w-full bg-white/5 border rounded-xl px-4 py-3.5 pl-12 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 ${
      validFields[field]
        ? 'border-[#FF7F47]/60 shadow-[0_0_12px_rgba(255,127,71,0.15)]'
        : 'border-white/10 focus:border-[#FF7F47]/50 focus:ring-2 focus:ring-[#FF7F47]/10'
    }`;

  const isRegisterMode = mode !== 'login' && mode !== 'choose-role';

  const renderRoleSelection = () => (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => { setMode('register-candidate'); setError(''); }}
        className="w-full group relative overflow-hidden rounded-2xl border border-white/10 p-6 text-left transition-all duration-300 hover:border-emerald-500/30 hover:bg-emerald-500/5"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shrink-0">
            <User size={24} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white mb-1">Sou Vendedor</h3>
            <p className="text-xs text-white/40">Candidate-se a vagas e faça sua avaliação comportamental.</p>
          </div>
          <ChevronRight size={20} className="text-white/20 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all ml-auto shrink-0" />
        </div>
      </button>

      <button
        type="button"
        onClick={() => { setMode('register-company'); setError(''); }}
        className="w-full group relative overflow-hidden rounded-2xl border border-white/10 p-6 text-left transition-all duration-300 hover:border-indigo-500/30 hover:bg-indigo-500/5"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-lg shrink-0">
            <Building2 size={24} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white mb-1">Sou Empresa</h3>
            <p className="text-xs text-white/40">Publique vagas e encontre os melhores talentos em vendas.</p>
          </div>
          <ChevronRight size={20} className="text-white/20 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all ml-auto shrink-0" />
        </div>
      </button>
    </div>
  );

  const renderCompanyFields = () => (
    <>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">CNPJ</label>
        <div className="relative">
          <FileText size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={cnpj}
            onChange={e => { setCnpj(e.target.value); markValid('cnpj', e.target.value, 14); }}
            placeholder="00.000.000/0001-00"
            required
            className={inputClass('cnpj')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Nome do Responsável</label>
        <div className="relative">
          <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); markValid('name', e.target.value, 2); }}
            placeholder="Maria Oliveira"
            required
            className={inputClass('name')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Nome da Empresa</label>
        <div className="relative">
          <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={companyName}
            onChange={e => { setCompanyName(e.target.value); markValid('companyName', e.target.value, 2); }}
            placeholder="Tech Solutions Ltda"
            required
            className={inputClass('companyName')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Segmento</label>
        <div className="relative">
          <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <select
            value={segment}
            onChange={e => { setSegment(e.target.value); markValid('segment', e.target.value); }}
            required
            className={`${inputClass('segment')} appearance-none cursor-pointer`}
          >
            <option value="" className="bg-slate-900">Selecione o segmento</option>
            <option value="SaaS" className="bg-slate-900">SaaS / Software</option>
            <option value="Fintech" className="bg-slate-900">Fintech</option>
            <option value="E-commerce" className="bg-slate-900">E-commerce</option>
            <option value="Indústria" className="bg-slate-900">Indústria</option>
            <option value="Serviços" className="bg-slate-900">Serviços</option>
            <option value="Educação" className="bg-slate-900">Educação / EdTech</option>
            <option value="Saúde" className="bg-slate-900">Saúde / HealthTech</option>
            <option value="Consultoria" className="bg-slate-900">Consultoria</option>
            <option value="Varejo" className="bg-slate-900">Varejo</option>
            <option value="Outro" className="bg-slate-900">Outro</option>
          </select>
        </div>
      </div>
    </>
  );

  const renderCandidateFields = () => (
    <>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">CPF</label>
        <div className="relative">
          <FileText size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={cpf}
            onChange={e => { setCpf(e.target.value); markValid('cpf', e.target.value, 11); }}
            placeholder="000.000.000-00"
            required
            className={inputClass('cpf')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Nome Completo</label>
        <div className="relative">
          <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); markValid('name', e.target.value, 2); }}
            placeholder="João Silva"
            required
            className={inputClass('name')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">WhatsApp</label>
        <div className="relative">
          <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={whatsapp}
            onChange={e => { setWhatsapp(e.target.value); markValid('whatsapp', e.target.value, 10); }}
            placeholder="(11) 99999-9999"
            required
            className={inputClass('whatsapp')}
          />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Cargo Pretendido</label>
        <div className="relative">
          <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <select
            value={targetRole}
            onChange={e => { setTargetRole(e.target.value); markValid('targetRole', e.target.value); }}
            required
            className={`${inputClass('targetRole')} appearance-none cursor-pointer`}
          >
            <option value="SDR" className="bg-slate-900">SDR</option>
            <option value="BDR" className="bg-slate-900">BDR</option>
            <option value="Closer" className="bg-slate-900">Closer</option>
            <option value="Account Executive" className="bg-slate-900">Account Executive</option>
            <option value="CS" className="bg-slate-900">Customer Success</option>
            <option value="Sales Manager" className="bg-slate-900">Gestor de Vendas</option>
          </select>
        </div>
      </div>
    </>
  );

  const getHeaderContent = () => {
    if (needsSetup) {
      return { icon: Sparkles, iconColor: 'from-[#FF7F47] to-[#FF0072]', title: 'Configuração Inicial', subtitle: 'Crie sua conta de administrador para começar.' };
    }
    if (inviteToken && inviteEmail) {
      return { icon: UserPlus, iconColor: 'from-emerald-400 to-teal-500', title: 'Convite Aceito!', subtitle: 'Complete seu cadastro para acessar a plataforma.' };
    }
    if (mode === 'choose-role') {
      return { icon: UserPlus, iconColor: 'from-[#FF7F47] to-[#FF0072]', title: 'Criar Conta', subtitle: 'Escolha seu perfil para começar.' };
    }
    if (mode === 'register-company') {
      return { icon: Building2, iconColor: 'from-indigo-400 to-violet-500', title: 'Cadastro Empresa', subtitle: 'Preencha os dados da sua empresa.' };
    }
    if (mode === 'register-candidate') {
      return { icon: User, iconColor: 'from-emerald-400 to-teal-500', title: 'Cadastro Vendedor', subtitle: 'Preencha seus dados para se candidatar.' };
    }
    if (mode === 'login') {
      return { icon: LogIn, iconColor: 'from-[#FF7F47] to-[#FF0072]', title: 'Bem-vindo de volta', subtitle: 'Faça login para acessar a plataforma.' };
    }
    return { icon: UserPlus, iconColor: 'from-[#FF7F47] to-[#FF0072]', title: 'Criar Conta Admin', subtitle: 'Cadastre-se para administrar a plataforma.' };
  };

  const header = getHeaderContent();
  const HeaderIcon = header.icon;

  return (
    <div className="min-h-screen flex bg-slate-950 overflow-hidden relative">
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,127,71,0.08)_0%,transparent_50%)]"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_70%_80%,rgba(255,0,114,0.06)_0%,transparent_50%)]"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF7F47]/20 to-transparent"></div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full opacity-20"
            style={{
              width: 4 + Math.random() * 6 + 'px',
              height: 4 + Math.random() * 6 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              background: `linear-gradient(135deg, #FF7F47, #FF0072)`,
              animation: `float ${8 + Math.random() * 12}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          ></div>
        ))}
      </div>

      <div className={`hidden lg:flex flex-col justify-center w-1/2 p-16 xl:p-24 relative z-10 transition-all duration-1000 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'}`}>
        
        <div className="flex items-center gap-4 mb-16">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center shadow-lg shadow-orange-500/25">
            <Flame size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span>
            </h1>
            <p className="text-xs text-white/30 font-bold uppercase tracking-[0.3em]">Sales Recruitment</p>
          </div>
        </div>

        <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-6">
          O match perfeito entre
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">
            talento e oportunidade
          </span>
        </h2>
        <p className="text-lg text-white/40 leading-relaxed mb-12 max-w-lg">
          A plataforma de recrutamento que usa ciência comportamental e IA para conectar os melhores vendedores às vagas certas.
        </p>

        <div className="space-y-4">
          {features.map((feature, idx) => {
            const FeatureIcon = feature.icon;
            const isActive = activeFeature === idx;
            return (
              <div
                key={idx}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500 cursor-default ${
                  isActive
                    ? 'bg-white/5 border-white/10 shadow-lg shadow-black/20 scale-[1.02]'
                    : 'bg-transparent border-transparent hover:bg-white/[0.02]'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-md shrink-0 transition-all duration-500 ${isActive ? 'scale-110 shadow-lg' : 'opacity-50'}`}>
                  <FeatureIcon size={22} className="text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className={`text-sm font-black transition-colors duration-300 ${isActive ? 'text-white' : 'text-white/40'}`}>{feature.title}</h3>
                  <p className={`text-xs leading-relaxed transition-colors duration-300 ${isActive ? 'text-white/50' : 'text-white/20'}`}>{feature.desc}</p>
                </div>
                <ChevronRight size={16} className={`shrink-0 transition-all duration-300 ${isActive ? 'text-[#FF7F47] translate-x-1' : 'text-white/10'}`} />
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-8 mt-12 pt-8 border-t border-white/5">
          <div>
            <p className="text-2xl font-black text-white">100%</p>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Baseado em Dados</p>
          </div>
          <div className="w-px h-8 bg-white/10"></div>
          <div>
            <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Big Five</p>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Modelo Psicométrico</p>
          </div>
          <div className="w-px h-8 bg-white/10"></div>
          <div>
            <p className="text-2xl font-black text-white">Arena</p>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Simulação Tática</p>
          </div>
        </div>
      </div>

      <div className={`flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10 transition-all duration-1000 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="w-full max-w-md">
          
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Flame size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span>
            </h1>
          </div>

          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF7F47]/20 to-[#FF0072]/20 rounded-3xl blur-xl"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl" style={{ padding: '40px' }}>
              
              <div className="text-center mb-8">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${header.iconColor} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <HeaderIcon size={28} className="text-white" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2">{header.title}</h2>
                <p className="text-sm text-white/40">{header.subtitle}</p>
              </div>

              {error && (
                <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6">
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {mode === 'choose-role' ? (
                <>
                  {renderRoleSelection()}
                  <div className="mt-6 text-center">
                    <button
                      onClick={() => { setMode('login'); setError(''); }}
                      className="text-sm text-white/30 hover:text-white/60 transition-colors"
                    >
                      <span className="flex items-center justify-center gap-1">
                        <ArrowLeft size={14} /> Voltar para o login
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {(mode === 'register-company' || mode === 'register-candidate') && !needsSetup && !inviteToken && (
                    <button
                      onClick={() => { setMode('choose-role'); setError(''); }}
                      className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors mb-5"
                    >
                      <ArrowLeft size={12} /> Voltar
                    </button>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {mode === 'register-admin' && !needsSetup && !inviteToken && null}

                    {mode === 'register-company' && renderCompanyFields()}
                    {mode === 'register-candidate' && renderCandidateFields()}

                    {mode === 'register-admin' && (
                      <div>
                        <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Nome Completo</label>
                        <div className="relative">
                          <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            type="text"
                            value={name}
                            onChange={e => { setName(e.target.value); markValid('name', e.target.value, 2); }}
                            placeholder="João Silva"
                            required
                            className={inputClass('name')}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">
                        {mode === 'register-company' ? 'E-mail Corporativo' : 'E-mail'}
                      </label>
                      <div className="relative">
                        <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type="email"
                          value={email}
                          onChange={e => { setEmail(e.target.value); markValid('email', e.target.value, 5); }}
                          placeholder="seu@email.com"
                          required
                          readOnly={!!inviteEmail}
                          className={`${inputClass('email')} ${inviteEmail ? 'opacity-60 cursor-not-allowed' : ''}`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Senha</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={e => { setPassword(e.target.value); markValid('password', e.target.value, 6); }}
                          placeholder={isRegisterMode ? 'Mínimo 6 caracteres' : '••••••••'}
                          required
                          minLength={isRegisterMode ? 6 : undefined}
                          className={`${inputClass('password')} !pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors p-1"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full relative group overflow-hidden rounded-xl py-4 font-black text-white text-sm tracking-wide disabled:opacity-50 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 active:scale-[0.98]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] transition-all duration-300 group-hover:scale-105"></div>
                      <div className="absolute inset-0 bg-gradient-to-r from-[#FF0072] to-[#FF7F47] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <span className="relative flex items-center justify-center gap-2">
                        {isLoading ? (
                          <Loader size={18} className="animate-spin" />
                        ) : mode === 'login' ? (
                          <>
                            Entrar na Plataforma
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                          </>
                        ) : mode === 'register-company' ? (
                          <>
                            Cadastrar Empresa
                            <Building2 size={18} className="group-hover:translate-x-1 transition-transform" />
                          </>
                        ) : mode === 'register-candidate' ? (
                          <>
                            Criar Meu Perfil
                            <CheckCircle2 size={18} className="group-hover:translate-x-1 transition-transform" />
                          </>
                        ) : (
                          <>
                            {needsSetup ? 'Criar Conta Master' : 'Criar Minha Conta'}
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </span>
                    </button>
                  </form>

                  {!needsSetup && !inviteToken && mode === 'login' && (
                    <div className="mt-6 text-center">
                      <p className="text-sm text-white/30">
                        Não tem conta?{' '}
                        <button
                          onClick={() => { setMode('choose-role'); setError(''); }}
                          className="text-[#FF7F47] font-bold hover:text-[#FF0072] transition-colors"
                        >
                          Criar conta
                        </button>
                      </p>
                    </div>
                  )}

                  {!needsSetup && !inviteToken && isRegisterMode && (
                    <div className="mt-6 text-center">
                      <p className="text-sm text-white/30">
                        Já tem uma conta?{' '}
                        <button
                          onClick={() => { setMode('login'); setError(''); }}
                          className="text-[#FF7F47] font-bold hover:text-[#FF0072] transition-colors"
                        >
                          Fazer login
                        </button>
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="mt-8 flex items-center justify-center gap-2 text-white/15 text-[10px] font-bold uppercase tracking-wider">
                <Shield size={12} />
                <span>Conexão segura • Dados criptografados</span>
              </div>
            </div>
          </div>

          <div className="lg:hidden mt-8 flex items-center justify-center gap-6 text-white/20 text-[10px] font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1"><BrainCircuit size={12} /> Big Five</span>
            <span className="flex items-center gap-1"><Target size={12} /> Pipeline</span>
            <span className="flex items-center gap-1"><Zap size={12} /> IA</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-15px); }
          75% { transform: translateY(-25px) translateX(5px); }
        }
      `}</style>
    </div>
  );
};
