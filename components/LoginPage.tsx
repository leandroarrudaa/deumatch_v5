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
  Heart,
  Zap,
  Crown,
  UserPlus,
  LogIn,
  AlertCircle,
} from 'lucide-react';

interface LoginPageProps {
  onAuth: (user: any, token: string) => void;
  inviteToken?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onAuth, inviteToken }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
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
          setMode('register');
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
            setMode('register');
          } else {
            setError('Link de convite inválido ou expirado.');
          }
        })
        .catch(() => setError('Erro ao verificar convite.'));
    }
  }, [inviteToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, inviteToken: inviteToken || undefined }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        onAuth(data.user, data.token);
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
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

  return (
    <div className="min-h-screen flex bg-slate-950 overflow-hidden relative">
      
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,127,71,0.08)_0%,transparent_50%)]"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_70%_80%,rgba(255,0,114,0.06)_0%,transparent_50%)]"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF7F47]/20 to-transparent"></div>
      </div>

      {/* Floating Particles */}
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

      {/* LEFT PANEL — Features Showcase (hidden on mobile) */}
      <div className={`hidden lg:flex flex-col justify-center w-1/2 p-16 xl:p-24 relative z-10 transition-all duration-1000 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'}`}>
        
        {/* Logo */}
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

        {/* Hero Text */}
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

        {/* Feature Cards */}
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

        {/* Bottom Stats */}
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

      {/* RIGHT PANEL — Login/Register Form */}
      <div className={`flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10 transition-all duration-1000 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="w-full max-w-md">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Flame size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span>
            </h1>
          </div>

          {/* Form Card */}
          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF7F47]/20 to-[#FF0072]/20 rounded-3xl blur-xl"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-white/10 p-8 sm:p-10 shadow-2xl">
              
              {/* Header */}
              <div className="text-center mb-8">
                {needsSetup ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
                      <Sparkles size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Configuração Inicial</h2>
                    <p className="text-sm text-white/40">Crie sua conta de administrador para começar.</p>
                  </>
                ) : inviteToken && inviteEmail ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                      <UserPlus size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Convite Aceito!</h2>
                    <p className="text-sm text-white/40">Complete seu cadastro para acessar a plataforma.</p>
                  </>
                ) : mode === 'login' ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
                      <LogIn size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Bem-vindo de volta</h2>
                    <p className="text-sm text-white/40">Faça login para acessar o painel.</p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
                      <UserPlus size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Criar Conta</h2>
                    <p className="text-sm text-white/40">Cadastre-se para administrar vagas.</p>
                  </>
                )}
              </div>

              {/* Error Alert */}
              {error && (
                <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6">
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'register' && (
                  <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Nome Completo</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="João Silva"
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none focus:border-[#FF7F47]/50 focus:ring-2 focus:ring-[#FF7F47]/10 transition-all duration-300"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">E-mail</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      required
                      readOnly={!!inviteEmail}
                      className={`w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none focus:border-[#FF7F47]/50 focus:ring-2 focus:ring-[#FF7F47]/10 transition-all duration-300 ${inviteEmail ? 'opacity-60 cursor-not-allowed' : ''}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Senha</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
                      required
                      minLength={mode === 'register' ? 6 : undefined}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 pr-12 text-white placeholder-white/20 text-sm font-medium focus:outline-none focus:border-[#FF7F47]/50 focus:ring-2 focus:ring-[#FF7F47]/10 transition-all duration-300"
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
                    ) : (
                      <>
                        {needsSetup ? 'Criar Conta Master' : 'Criar Minha Conta'}
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </button>
              </form>

              {/* Toggle Mode */}
              {!needsSetup && !inviteToken && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-white/30">
                    {mode === 'login' ? 'Recebeu um convite?' : 'Já tem uma conta?'}{' '}
                    <button
                      onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                      className="text-[#FF7F47] font-bold hover:text-[#FF0072] transition-colors"
                    >
                      {mode === 'login' ? 'Criar conta' : 'Fazer login'}
                    </button>
                  </p>
                </div>
              )}

              {/* Security Note */}
              <div className="mt-8 flex items-center justify-center gap-2 text-white/15 text-[10px] font-bold uppercase tracking-wider">
                <Shield size={12} />
                <span>Conexão segura • Dados criptografados</span>
              </div>
            </div>
          </div>

          {/* Mobile Features */}
          <div className="lg:hidden mt-8 flex items-center justify-center gap-6 text-white/20 text-[10px] font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1"><BrainCircuit size={12} /> Big Five</span>
            <span className="flex items-center gap-1"><Target size={12} /> Pipeline</span>
            <span className="flex items-center gap-1"><Zap size={12} /> IA</span>
          </div>
        </div>
      </div>

      {/* Animation Keyframes */}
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
