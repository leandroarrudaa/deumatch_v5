import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Candidate, BigFiveProfile, ArenaSubmission } from '../types';
import { generateAIAnalysis } from '../services/aiSimulation';
import { OnboardingFlow } from './OnboardingFlow';
import { BigFiveRadar } from './BigFiveRadar';
import { BigFiveStats } from './BigFiveStats';
import { Badge } from './Badge';
import {
  Flame,
  LogOut,
  User,
  BrainCircuit,
  Award,
  FileText,
  Zap,
  Target,
  CheckCircle2,
  PlayCircle,
  ChevronRight,
  Crown,
  Shield,
  Star,
} from 'lucide-react';

interface CandidatePortalProps {
  authUser: any;
  authToken: string;
  onLogout: () => void;
}

export const CandidatePortal: React.FC<CandidatePortalProps> = ({ authUser, authToken, onLogout }) => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<'profile' | 'assessment'>('profile');
  const [isDoingAssessment, setIsDoingAssessment] = useState(false);
  const [showEliteScreen, setShowEliteScreen] = useState(false);
  const [autoTriggered, setAutoTriggered] = useState(false);

  const authHeaders = useMemo(() => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) h['Authorization'] = `Bearer ${authToken}`;
    return h;
  }, [authToken]);

  const loadCandidate = useCallback(async () => {
    if (!authUser.linkedCandidateId) { setIsLoading(false); return; }
    try {
      const res = await fetch(`/api/candidates/${authUser.linkedCandidateId}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCandidate(data);
      }
    } catch (error) {
      console.error('Error loading candidate:', error);
    } finally {
      setIsLoading(false);
    }
  }, [authUser.linkedCandidateId, authToken]);

  useEffect(() => { loadCandidate(); }, [loadCandidate]);

  useEffect(() => {
    if (!isLoading && candidate && !autoTriggered) {
      const hasCompleted = candidate.archetype && candidate.personalitySummary;
      if (!hasCompleted) {
        setIsDoingAssessment(true);
        setAutoTriggered(true);
      }
    }
  }, [isLoading, candidate, autoTriggered]);

  const hasCompletedAssessment = candidate && candidate.archetype && candidate.personalitySummary;

  const handleAssessmentSubmit = async (formData: any, scores: BigFiveProfile, challengeData: any, arenaData?: ArenaSubmission) => {
    const analysis = generateAIAnalysis(scores, candidate?.name || authUser.name);
    const updatedCandidate = {
      ...candidate,
      bigFive: scores,
      sincerityScore: challengeData.sincerityScore || 80,
      ...analysis,
      challengeSubmission: {
        ...challengeData,
        communicationScore: analysis.communicationScore || 7.5,
      },
      arenaSubmission: arenaData || undefined,
      phone: formData.whatsapp || candidate?.phone,
      role: formData.role || candidate?.role,
      location: formData.locationState ? `${formData.locationCity} - ${formData.locationState}` : candidate?.location,
      salaryExpectation: Number(formData.salaryExpectation) || candidate?.salaryExpectation,
      bio: formData.pitch || candidate?.bio,
    };

    try {
      const res = await fetch(`/api/candidates/${authUser.linkedCandidateId}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(updatedCandidate),
      });
      if (res.ok) {
        const saved = await res.json();
        setCandidate(saved);
      }
    } catch (error) {
      console.error('Error updating candidate:', error);
    }
    setShowEliteScreen(true);
  };

  if (showEliteScreen) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
        <div className="text-center animate-in zoom-in-95 duration-700 max-w-lg mx-auto px-6 relative">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-[#FF7F47]/10 to-[#FF0072]/10 rounded-full blur-3xl" />
          </div>

          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-amber-500/30">
            <Crown size={56} className="text-white" />
          </div>

          <h1 className="text-4xl font-black text-white mb-3">VOCÊ ESTÁ NO</h1>
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 mb-6">RANKING DE ELITE!</h1>

          <div className="h-1 w-24 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full mx-auto mb-6" />

          <p className="text-lg text-white/50 leading-relaxed mb-4">
            Seu perfil agora é visível para as <span className="text-white font-bold">maiores empresas do Brasil</span>.
          </p>
          <p className="text-sm text-white/30 leading-relaxed mb-10">
            Nossa IA já está analisando seu perfil comportamental para encontrar matches perfeitos com vagas de alto nível.
          </p>

          <div className="flex items-center justify-center gap-6 mb-10">
            {candidate?.archetype && (
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center mx-auto mb-2">
                  <Shield size={20} className="text-violet-400" />
                </div>
                <p className="text-xs text-white/40">Arquétipo</p>
                <p className="text-sm font-bold text-white">{candidate.archetype}</p>
              </div>
            )}
            {candidate?.arenaSubmission && (
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center mx-auto mb-2">
                  <Star size={20} className="text-amber-400" />
                </div>
                <p className="text-xs text-white/40">Arena</p>
                <p className="text-sm font-bold text-white">{candidate.arenaSubmission.totalXP} XP</p>
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8">
            <div className="flex items-center gap-2 justify-center text-white/40 text-sm">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>Dados salvos com segurança no Banco de Talentos</span>
            </div>
          </div>

          <button
            onClick={() => { setShowEliteScreen(false); setIsDoingAssessment(false); }}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all active:scale-[0.98]"
          >
            Acessar Meu Perfil <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center font-bold text-white text-2xl mx-auto mb-4 animate-pulse">D</div>
          <p className="text-slate-500 text-sm">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (isDoingAssessment) {
    return (
      <div className="h-screen bg-slate-50 flex flex-col">
        <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] rounded-lg flex items-center justify-center font-bold text-white">
              <Flame size={16} />
            </div>
            <span className="font-bold text-slate-700">DeuMatch <span className="text-emerald-500 font-normal">| Minha Avaliação</span></span>
          </div>
          <button onClick={() => setIsDoingAssessment(false)} className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
            Voltar ao Perfil
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <OnboardingFlow
            onCandidateSubmit={handleAssessmentSubmit}
            onExitPublicMode={() => setIsDoingAssessment(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans text-brand-dark bg-mesh">
      <aside className="w-20 lg:w-64 bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-950 text-white flex flex-col shadow-2xl z-20 shrink-0">
        <div className="p-4 lg:p-5 flex items-center gap-3 border-b border-white/5">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-orange-500/20 shrink-0">
            <Flame size={20} />
          </div>
          <div className="hidden lg:block min-w-0">
            <h1 className="text-lg font-black tracking-tight leading-none">Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span></h1>
            <p className="text-[9px] text-white/30 font-bold uppercase tracking-[0.2em]">Meu Perfil</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { key: 'profile', label: 'Meu Perfil', icon: User },
            { key: 'assessment', label: 'Avaliação', icon: BrainCircuit },
          ].map(item => (
            <button
              key={item.key}
              onClick={() => setActiveSection(item.key as any)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === item.key ? 'bg-emerald-500/20 text-emerald-300' : 'text-white/40 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <item.icon size={20} className="shrink-0" />
              <span className="hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <img src={authUser.avatarUrl} alt="" className="w-9 h-9 rounded-xl border border-white/10 shrink-0" />
            <div className="hidden lg:block min-w-0 flex-1">
              <p className="text-xs font-bold text-white/80 truncate">{authUser.name}</p>
              <p className="text-[10px] text-white/30 truncate">{authUser.email}</p>
            </div>
            <button onClick={onLogout} className="text-white/20 hover:text-red-400 transition-colors p-1 shrink-0">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center gap-4 shrink-0">
          <h2 className="text-lg font-black text-slate-800">
            {activeSection === 'profile' ? 'Meu Perfil' : 'Avaliação Comportamental'}
          </h2>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {activeSection === 'profile' && candidate && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-emerald-400 to-teal-500 relative">
                  <div className="absolute -bottom-12 left-6">
                    <img src={candidate.avatarUrl} alt="" className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg" />
                  </div>
                </div>
                <div className="pt-16 pb-6 px-6">
                  <h3 className="text-xl font-black text-slate-800">{candidate.name}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    {candidate.role && <Badge label={candidate.role} variant="orange" />}
                    {candidate.seniority && <Badge label={candidate.seniority} />}
                    {candidate.location && <Badge label={candidate.location} />}
                    {candidate.phone && <Badge label={candidate.phone} variant="outline" />}
                  </div>
                  {candidate.bio && <p className="text-sm text-slate-500 mt-4 leading-relaxed">{candidate.bio}</p>}
                </div>
              </div>

              {candidate.archetype && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h4 className="text-sm font-black text-slate-800 mb-1 flex items-center gap-2"><Award size={16} className="text-emerald-500" /> Arquétipo</h4>
                  <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">{candidate.archetype}</p>
                  {candidate.personalitySummary && (
                    <p className="text-sm text-slate-500 mt-3 leading-relaxed">{candidate.personalitySummary}</p>
                  )}
                </div>
              )}

              {candidate.bigFive && candidate.bigFive.openness > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h4 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2"><BrainCircuit size={16} className="text-violet-500" /> Big Five</h4>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-48 h-48">
                      <BigFiveRadar scores={candidate.bigFive} size={192} />
                    </div>
                    <div className="flex-1">
                      <BigFiveStats scores={candidate.bigFive} />
                    </div>
                  </div>
                </div>
              )}

              {candidate.arenaSubmission && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h4 className="text-sm font-black text-slate-800 mb-3 flex items-center gap-2"><Target size={16} className="text-amber-500" /> Arena de Decisão</h4>
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">
                      {candidate.arenaSubmission.totalXP || 0} XP
                    </div>
                    <div className="text-sm text-slate-500">
                      Tier: <span className="font-bold text-slate-700">{candidate.arenaSubmission.finalTier || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'assessment' && (
            <div className="max-w-2xl mx-auto">
              {hasCompletedAssessment ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <CheckCircle2 size={36} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Avaliação Completa!</h3>
                  <p className="text-slate-500 mb-6">Você já completou sua avaliação comportamental. Seu perfil está ativo na plataforma.</p>
                  <div className="flex items-center justify-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-purple-500">{candidate?.archetype}</p>
                      <p className="text-xs text-slate-400 mt-1">Arquétipo</p>
                    </div>
                    {candidate?.arenaSubmission && (
                      <>
                        <div className="w-px h-10 bg-slate-100"></div>
                        <div className="text-center">
                          <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">{candidate.arenaSubmission.totalXP} XP</p>
                          <p className="text-xs text-slate-400 mt-1">Arena</p>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => setIsDoingAssessment(true)}
                    className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all active:scale-[0.98]"
                  >
                    <PlayCircle size={18} /> Refazer Avaliação
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <BrainCircuit size={36} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Complete sua Avaliação</h3>
                  <p className="text-slate-500 mb-4">Faça o teste Big Five e a Arena de Decisão para ativar seu perfil na plataforma.</p>
                  <div className="flex flex-col items-center gap-3 text-sm text-slate-400 mb-8">
                    <div className="flex items-center gap-2"><Zap size={14} className="text-violet-400" /> Teste Big Five (30 questões)</div>
                    <div className="flex items-center gap-2"><Target size={14} className="text-amber-400" /> Arena de Decisão (5 cenários)</div>
                    <div className="flex items-center gap-2"><FileText size={14} className="text-emerald-400" /> Desafio Prático de Vendas</div>
                  </div>
                  <button
                    onClick={() => setIsDoingAssessment(true)}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all active:scale-[0.98]"
                  >
                    Iniciar Avaliação <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
