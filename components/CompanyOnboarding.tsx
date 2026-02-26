import React, { useState, useEffect } from 'react';
import {
  Building2,
  FileText,
  Target,
  Users,
  ChevronRight,
  ChevronLeft,
  Upload,
  Flame,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  Crown,
} from 'lucide-react';

interface CompanyOnboardingProps {
  authUser: any;
  authToken: string;
  onComplete: (updatedUser: any) => void;
}

export const CompanyOnboarding: React.FC<CompanyOnboardingProps> = ({ authUser, authToken, onComplete }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);

  const [tradeName, setTradeName] = useState(authUser.tradeName || authUser.companyName || '');
  const [cnpj, setCnpj] = useState(authUser.cnpj || '');
  const [companyLogo, setCompanyLogo] = useState(authUser.companyLogo || '');
  const [companyBio, setCompanyBio] = useState(authUser.companyBio || '');
  const [productDescription, setProductDescription] = useState(authUser.productDescription || '');
  const [icpDescription, setIcpDescription] = useState(authUser.icpDescription || '');
  const [sectorChallenges, setSectorChallenges] = useState(authUser.sectorChallenges || '');
  const [segment, setSegment] = useState(authUser.segment || '');

  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [tooltipStep, setTooltipStep] = useState(0);
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(false);
    const t = setTimeout(() => setFadeIn(true), 50);
    return () => clearTimeout(t);
  }, [step]);

  const isStep1Valid = tradeName.length >= 2 && cnpj.length >= 14 && companyBio.length >= 10 && productDescription.length >= 10;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCompanyLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmitProfile = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
        body: JSON.stringify({
          tradeName,
          cnpj,
          companyLogo,
          companyBio,
          productDescription,
          icpDescription,
          sectorChallenges,
          segment,
          onboardingCompleted: true,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setShowWelcomeBanner(true);
        setTimeout(() => {
          onComplete(updated);
        }, 3500);
      }
    } catch (error) {
      console.error('Error saving company profile:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const neonClass = (field: string, value: string, minLen = 1) => {
    const isFocused = focusedField === field;
    const isValid = value.length >= minLen;
    if (isFocused && isValid) return 'border-[#FF7F47] shadow-[0_0_15px_rgba(255,127,71,0.3)] ring-1 ring-[#FF7F47]/30';
    if (isFocused) return 'border-white/30';
    if (isValid) return 'border-[#FF7F47]/40';
    return 'border-white/10';
  };

  if (showWelcomeBanner) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center animate-in zoom-in-95 duration-700 max-w-lg mx-auto px-6">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-orange-500/30 animate-pulse">
            <Crown size={56} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-4">QG ATIVADO</h1>
          <div className="h-1 w-24 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] rounded-full mx-auto mb-6" />
          <p className="text-lg text-white/60 leading-relaxed mb-8">
            Vamos encontrar seu próximo <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072] font-bold">Top Performer</span>.
          </p>
          <div className="flex items-center justify-center gap-2 text-white/30 text-sm">
            <Sparkles size={14} className="text-[#FF7F47]" />
            <span>Redirecionando para o painel...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      <div className="bg-white/5 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Flame size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tight">Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span></h1>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-[0.2em]">Configuração do QG</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {[1, 2].map(s => (
              <div key={s} className={`h-2 rounded-full transition-all duration-500 ${s === step ? 'w-8 bg-gradient-to-r from-[#FF7F47] to-[#FF0072]' : s < step ? 'w-4 bg-[#FF7F47]/60' : 'w-4 bg-white/10'}`} />
            ))}
          </div>
          <span className="text-xs text-white/30 font-bold">Etapa {step}/2</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className={`max-w-2xl mx-auto p-6 md:p-10 transition-all duration-500 ${fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

          {step === 1 && (
            <div className="space-y-8">
              <div className="text-center mb-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-500/20">
                  <Building2 size={32} className="text-white" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2">Dados Oficiais da Empresa</h2>
                <p className="text-white/40 text-sm">Preencha as informações para ativar seu QG de recrutamento.</p>
              </div>

              <div className="bg-white/5 rounded-2xl border border-white/10 p-6 space-y-5 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 size={12} /> CNPJ
                    </label>
                    <input
                      type="text"
                      value={cnpj}
                      onChange={e => setCnpj(e.target.value)}
                      onFocus={() => setFocusedField('cnpj')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="00.000.000/0000-00"
                      className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 ${neonClass('cnpj', cnpj, 14)}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={12} /> Nome Fantasia
                    </label>
                    <input
                      type="text"
                      value={tradeName}
                      onChange={e => setTradeName(e.target.value)}
                      onFocus={() => setFocusedField('tradeName')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Nome que aparece para candidatos"
                      className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 ${neonClass('tradeName', tradeName, 2)}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                    <Upload size={12} /> Logo da Empresa
                  </label>
                  <div className="flex items-center gap-4">
                    {companyLogo ? (
                      <img src={companyLogo} alt="Logo" className="w-16 h-16 rounded-xl object-cover border border-white/10" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center">
                        <Building2 size={24} className="text-white/20" />
                      </div>
                    )}
                    <label className="cursor-pointer px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white/60 hover:bg-white/10 hover:text-white transition-all">
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      Escolher arquivo
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={12} /> Bio da Empresa
                  </label>
                  <textarea
                    value={companyBio}
                    onChange={e => setCompanyBio(e.target.value)}
                    onFocus={() => setFocusedField('companyBio')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Apresente sua empresa em poucas linhas. O que vocês fazem? Qual a missão?"
                    rows={3}
                    className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 resize-none ${neonClass('companyBio', companyBio, 10)}`}
                  />
                </div>
              </div>

              <div className="bg-white/5 rounded-2xl border border-white/10 p-6 space-y-5 shadow-xl">
                <h3 className="text-sm font-black text-white/70 flex items-center gap-2">
                  <Target size={16} className="text-[#FF7F47]" /> Produto e Mercado
                </h3>

                <div>
                  <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider">Produto / Nicho</label>
                  <textarea
                    value={productDescription}
                    onChange={e => setProductDescription(e.target.value)}
                    onFocus={() => setFocusedField('product')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Descreva o produto/serviço e o nicho que vocês atendem. Ex: SaaS de gestão financeira para PMEs..."
                    rows={3}
                    className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 resize-none ${neonClass('product', productDescription, 10)}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                    <Users size={12} /> Perfil de Cliente Ideal (ICP)
                  </label>
                  <textarea
                    value={icpDescription}
                    onChange={e => setIcpDescription(e.target.value)}
                    onFocus={() => setFocusedField('icp')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Quem são seus clientes ideais? Ex: Empresas de tech com 50-200 funcionários, ticket médio de R$5k..."
                    rows={3}
                    className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 resize-none ${neonClass('icp', icpDescription)}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/50 mb-2 uppercase tracking-wider">Desafios do Setor Comercial</label>
                  <textarea
                    value={sectorChallenges}
                    onChange={e => setSectorChallenges(e.target.value)}
                    onFocus={() => setFocusedField('challenges')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Quais são os maiores desafios que seu time comercial enfrenta hoje? Ex: Alta rotatividade, ciclo de venda longo..."
                    rows={3}
                    className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white placeholder-white/20 text-sm font-medium focus:outline-none transition-all duration-300 resize-none ${neonClass('challenges', sectorChallenges)}`}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setStep(2)}
                  disabled={!isStep1Valid}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-lg"
                >
                  Próxima Etapa <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <div className="text-center mb-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-5 shadow-lg shadow-orange-500/20">
                  <Sparkles size={32} className="text-white" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2">Tutorial do seu QG</h2>
                <p className="text-white/40 text-sm">Conheça as ferramentas que vão turbinar seu recrutamento.</p>
              </div>

              <div className="space-y-6">
                <div className={`relative bg-white/5 rounded-2xl border p-6 shadow-xl transition-all duration-500 ${tooltipStep === 0 ? 'border-[#FF7F47] shadow-[0_0_20px_rgba(255,127,71,0.15)]' : 'border-white/10'}`}>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg">
                      <Briefcase size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-black text-white mb-2">Poste sua Primeira Vaga</h3>
                      <p className="text-sm text-white/50 leading-relaxed">
                        Clique no botão <span className="text-[#FF7F47] font-bold">"Nova Vaga"</span> no painel para criar sua primeira posição.
                        A IA do DeuMatch vai gerar automaticamente um resumo tático da posição para atrair os melhores candidatos.
                      </p>
                    </div>
                  </div>
                  {tooltipStep === 0 && (
                    <div className="absolute -top-3 left-6 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-bounce">
                      Comece aqui!
                    </div>
                  )}
                </div>

                <div className={`relative bg-white/5 rounded-2xl border p-6 shadow-xl transition-all duration-500 ${tooltipStep === 1 ? 'border-[#FF7F47] shadow-[0_0_20px_rgba(255,127,71,0.15)]' : 'border-white/10'}`}>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shrink-0 shadow-lg">
                      <Users size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-black text-white mb-2">Banco de Talentos de Elite</h3>
                      <p className="text-sm text-white/50 leading-relaxed">
                        Na aba <span className="text-emerald-400 font-bold">"Matches"</span> de cada vaga, você acessa candidatos pré-avaliados pelo Big Five e Arena de Decisão.
                        O algoritmo ranqueia automaticamente os mais compatíveis com sua posição.
                      </p>
                    </div>
                  </div>
                  {tooltipStep === 1 && (
                    <div className="absolute -top-3 left-6 bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-bounce">
                      Descubra aqui!
                    </div>
                  )}
                </div>

                <div className="bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shrink-0 shadow-lg">
                      <Crown size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-black text-white mb-2">Pipeline Inteligente</h3>
                      <p className="text-sm text-white/50 leading-relaxed">
                        Arraste candidatos entre as fases do Kanban: <span className="text-amber-400 font-bold">Top Talent → Entrevista → Simulação → Enviado → Contratado</span>.
                        Tudo visual e em tempo real.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                {[0, 1].map(i => (
                  <button
                    key={i}
                    onClick={() => setTooltipStep(i)}
                    className={`w-3 h-3 rounded-full transition-all ${tooltipStep === i ? 'bg-[#FF7F47] scale-125' : 'bg-white/20 hover:bg-white/40'}`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 px-6 py-3.5 bg-white/5 border border-white/10 text-white/60 rounded-xl text-sm font-bold hover:bg-white/10 hover:text-white transition-all"
                >
                  <ChevronLeft size={18} /> Voltar
                </button>
                <button
                  onClick={handleSubmitProfile}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all active:scale-[0.98] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>Salvando...</>
                  ) : (
                    <>Ativar meu QG <ArrowRight size={20} /></>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
