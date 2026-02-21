
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Candidate, MatchResult, ApplicationStatus, BigFiveProfile } from '../types';
import { MatchRing } from './MatchRing';
import { Badge } from './Badge';
import { MOCK_JOBS } from '../services/mockData';
import { calculateMatch } from '../services/matchLogic';
import { BigFiveRadar } from './BigFiveRadar';
import { CandidateDossier } from './CandidateDossier';
import { generateCandidatePDF } from '../services/pdfGenerator';
import { generateArenaFeedback } from '../services/aiSimulation';
import { Modal } from './Modal';
import { 
  MapPin, 
  DollarSign, 
  Briefcase, 
  Download,
  Activity,
  User,
  MoreHorizontal,
  Zap,
  Target,
  Upload,
  FileText,
  Loader,
  MessageCircle,
  AlertTriangle,
  Edit,
  ShieldCheck,
  Star,
  Crosshair,
  Award,
  Heart,
  Lightbulb,
  Scale,
  BrainCircuit,
  Quote,
  ListChecks,
  Search,
  Printer,
  Swords,
  Trophy,
  Shield,
  ChevronRight,
  Flame,
  Sparkles,
  TrendingUp,
  BarChart3,
  Eye
} from 'lucide-react';

interface CandidateCardProps {
  candidate: Candidate;
  matchResult?: MatchResult;
  status?: ApplicationStatus;
  onClick?: () => void;
  onEdit?: (c: Candidate) => void;
  actions?: React.ReactNode;
  variant?: 'summary' | 'detail' | 'kanban' | 'list';
  onJobClick?: (jobId: string) => void;
}

const getArchetypeConfig = (archetype: string) => {
    if (archetype.includes('Hunter')) return { icon: Crosshair, color: 'text-brand-primary', bg: 'bg-orange-50', border: 'border-orange-100', gradient: 'from-orange-500 to-red-500', desc: 'Focado em resultados rápidos, prospecção e volume.' };
    if (archetype.includes('Closer')) return { icon: Award, color: 'text-brand-secondary', bg: 'bg-pink-50', border: 'border-pink-100', gradient: 'from-pink-500 to-rose-600', desc: 'Especialista em negociação, fechamento e influência.' };
    if (archetype.includes('Diplomata') || archetype.includes('Helper')) return { icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', gradient: 'from-rose-500 to-pink-500', desc: 'Focado em relacionamento, empatia e retenção.' };
    if (archetype.includes('Aprendiz')) return { icon: Lightbulb, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100', gradient: 'from-blue-500 to-cyan-500', desc: 'Curioso, ágil e com alto potencial de desenvolvimento.' };
    if (archetype.includes('Analista') || archetype.includes('Lógico')) return { icon: Scale, color: 'text-cyan-500', bg: 'bg-cyan-50', border: 'border-cyan-100', gradient: 'from-cyan-500 to-teal-500', desc: 'Metódico, organizado e orientado a dados.' };
    return { icon: User, color: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200', gradient: 'from-slate-500 to-slate-600', desc: 'Perfil equilibrado e adaptável.' };
};

const getTierConfig = (tier: string) => {
    if (tier === 'elite') return { label: 'Elite', bg: 'bg-emerald-500', text: 'text-white', icon: Trophy, glow: 'shadow-emerald-500/30' };
    if (tier === 'intermediate') return { label: 'Bom', bg: 'bg-amber-400', text: 'text-amber-900', icon: Shield, glow: 'shadow-amber-400/30' };
    return { label: 'Básico', bg: 'bg-red-400', text: 'text-white', icon: AlertTriangle, glow: 'shadow-red-400/30' };
};

const StatPill = ({ label, value, icon: Icon, color = 'text-slate-600' }: { label: string, value: string | number, icon: any, color?: string }) => (
    <div className="flex items-center gap-2 px-3 py-2 bg-white/60 backdrop-blur-sm rounded-xl border border-white/80">
        <Icon size={14} className={color} />
        <div className="flex flex-col">
            <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">{label}</span>
            <span className="text-xs font-black text-slate-700 leading-tight">{value}</span>
        </div>
    </div>
);

const BigFiveBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
    <div className="group">
        <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500 group-hover:text-slate-700 transition-colors">{label}</span>
            <span className="text-[11px] font-black text-slate-700 tabular-nums">{Math.round(value)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${value}%` }}></div>
        </div>
    </div>
);

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, matchResult, status, onClick, onEdit, actions, variant = 'summary', onJobClick }) => {
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(candidate.resumeUrl ? candidate.resumeUrl.split('/').pop() || 'Currículo.pdf' : null);
  const [resumeFileUrl, setResumeFileUrl] = useState<string | null>(candidate.resumeUrl || null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'profile' | 'psycho' | 'arena'>('profile');

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setResumeFileName(file.name);
      setResumeFileUrl(objectUrl);
    }
  };

  const triggerFileUpload = () => { fileInputRef.current?.click(); };
  
  const handleViewResume = () => {
    if (resumeFileUrl) {
        if (resumeFileUrl.startsWith('blob:') || resumeFileUrl.startsWith('http')) {
           window.open(resumeFileUrl, '_blank');
        } else {
           alert(`Simulação: Para abrir um arquivo real, faça o upload clicando no botão de atualização. \n\nArquivo atual (Mock): ${resumeFileName}`);
        }
    }
  };

  const handleDownloadPDF = () => {
      setIsDownloading(true);
      generateCandidatePDF(candidate, matchResult);
      setTimeout(() => { setIsDownloading(false); }, 1500);
  };

  const handleScheduleInterview = () => {
      const cleanPhone = candidate.phone ? candidate.phone.replace(/\D/g, '') : '';
      if (cleanPhone) {
        const message = encodeURIComponent(`Olá ${candidate.name}, vi seu perfil na plataforma Deu Match e gostaria de agendar uma entrevista.`);
        const url = `https://wa.me/${cleanPhone}?text=${message}`;
        window.open(url, '_blank');
      } else { alert("Número de telefone não cadastrado para este candidato."); }
  };

  const handleGenericAction = (e: React.MouseEvent) => { e.stopPropagation(); alert("Menu de ações rápidas: \n- Enviar E-mail \n- Adicionar Nota \n- Ver Histórico"); }

  useEffect(() => {
    return () => { if (resumeFileUrl && resumeFileUrl.startsWith('blob:')) URL.revokeObjectURL(resumeFileUrl); };
  }, [resumeFileUrl]);

  const recommendedJobs = useMemo(() => {
    if (variant !== 'detail') return [];
    return MOCK_JOBS.map(job => ({ job, match: calculateMatch(candidate, job) }))
    .filter(item => item.match.score > 60)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 3);
  }, [candidate, variant]);

  const getSincerityBadge = () => {
      if (candidate.sincerityScore < 50) return <div className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-[10px] font-bold border border-red-200"><AlertTriangle size={12} /> Sinceridade Crítica</div>;
      if (candidate.sincerityScore < 75) return <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded text-[10px] font-bold border border-orange-200"><AlertTriangle size={12} /> Sinceridade Média</div>;
      return null;
  };

  if (variant === 'list') {
    return (
      <div onClick={onClick} className="group flex items-center px-6 py-4 bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer first:rounded-t-xl last:rounded-b-xl relative">
        <div className="flex items-center gap-4 w-1/3 min-w-[200px]">
          <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-full object-cover border border-slate-200" />
          <div>
            <h4 className="font-bold text-base text-brand-dark group-hover:text-brand-primary mb-0.5">{candidate.name}</h4>
            <div className="flex flex-col gap-1"><div className="flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12} /> {candidate.location}</div>{getSincerityBadge()}</div>
          </div>
        </div>
        <div className="w-1/4"><p className="text-sm font-semibold text-slate-700 mb-0.5">{candidate.role}</p><Badge label={candidate.seniority} variant="outline" /></div>
        <div className="w-1/4 hidden md:flex flex-wrap gap-2">{candidate.skills.slice(0, 2).map(skill => (<span key={skill} className="text-[11px] px-2 py-1 bg-slate-100 text-slate-600 rounded-md border border-slate-200">{skill}</span>))}</div>
        <div className="flex-1 flex justify-end items-center gap-6">{matchResult && <span className="font-bold text-base text-brand-primary">{matchResult.score}% <span className="text-xs text-slate-400 font-normal">Match</span></span>}<div className="flex gap-2">{onEdit && (<button onClick={(e) => { e.stopPropagation(); onEdit(candidate); }} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-brand-primary transition-colors"><Edit size={16} /></button>)}<div className="opacity-0 group-hover:opacity-100 transition-opacity">{actions || <button onClick={handleGenericAction} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><MoreHorizontal size={20}/></button>}</div></div></div>
      </div>
    );
  }

  if (variant === 'kanban') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-all cursor-pointer active:cursor-grabbing mb-3 group relative overflow-hidden" onClick={onClick}>
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brand-primary to-brand-secondary"></div>
        <div className="flex justify-between items-start mb-3 pl-2">
          <div className="flex items-center gap-3"><img src={candidate.avatarUrl} alt={candidate.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" /><div className="overflow-hidden"><h4 className="font-bold text-brand-dark text-sm truncate w-32 group-hover:text-brand-primary transition-colors">{candidate.name}</h4><p className="text-[10px] text-slate-500 truncate font-medium">{candidate.role} • {candidate.seniority}</p></div></div>
          {matchResult && <MatchRing score={matchResult.score} size="sm" />}
        </div>
        <div className="pl-2 mt-2"><div className="flex justify-between items-center mb-1.5"><p className="text-[10px] text-slate-400 font-bold uppercase">Destaque</p>{candidate.sincerityScore < 70 && <span title="Alerta de Sinceridade"><AlertTriangle size={12} className="text-red-500" /></span>}</div><div className="flex flex-wrap gap-1.5">{candidate.topSubTraits.slice(0,2).map(t => (<span key={t} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">{t}</span>))}</div></div>
        {actions && <div className="mt-4 pt-3 border-t border-slate-50 pl-2" onClick={(e) => e.stopPropagation()}>{actions}</div>}
      </div>
    );
  }

  if (variant === 'summary') {
    const arenaPercent = candidate.arenaSubmission ? Math.round((candidate.arenaSubmission.totalScore / (candidate.arenaSubmission.maxScore || 1)) * 100) : null;
    return (
      <div onClick={onClick} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col h-full relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-primary to-brand-secondary opacity-0 group-hover:opacity-100 transition-opacity"></div>
        {onEdit && (<button onClick={(e) => { e.stopPropagation(); onEdit(candidate); }} className="absolute top-3 right-3 text-slate-300 hover:text-brand-primary p-1.5 bg-white/80 rounded-lg hover:bg-white z-10 opacity-0 group-hover:opacity-100 transition-all"><Edit size={14} /></button>)}
        
        <div className="flex items-start gap-3 mb-3">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl p-0.5 bg-gradient-to-br from-slate-200 to-slate-300 group-hover:from-brand-primary group-hover:to-brand-secondary transition-colors">
              <img src={candidate.avatarUrl} className="w-full h-full rounded-[14px] object-cover bg-white" alt={candidate.name} />
            </div>
            {candidate.sincerityScore < 70 && (<div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center"><AlertTriangle size={8} className="text-white" /></div>)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-black text-brand-dark text-sm group-hover:text-brand-primary transition-colors truncate leading-tight">{candidate.name}</h3>
            <p className="text-[11px] font-bold text-brand-primary mt-0.5">{candidate.role}</p>
            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5"><MapPin size={10} /> {candidate.location.split('-')[0].trim().split(',')[0]}</div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-3">
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-bold border border-slate-200">{candidate.seniority}</span>
          {candidate.archetype && <span className="text-[10px] px-2 py-0.5 rounded-md bg-orange-50 text-brand-primary font-bold border border-orange-100 truncate max-w-[120px]">{candidate.archetype}</span>}
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 space-y-2">
          {matchResult && (
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Match</span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${matchResult.score >= 80 ? 'bg-emerald-500' : matchResult.score >= 60 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${matchResult.score}%` }}></div>
                </div>
                <span className="text-xs font-black text-brand-dark">{matchResult.score}%</span>
              </div>
            </div>
          )}
          {arenaPercent !== null && (
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><Swords size={10} /> Arena</span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#FF7F47] to-[#FF0072]" style={{ width: `${arenaPercent}%` }}></div>
                </div>
                <span className="text-xs font-black text-brand-dark">{arenaPercent}%</span>
              </div>
            </div>
          )}
        </div>
        {actions && <div className="mt-3 w-full" onClick={e => e.stopPropagation()}>{actions}</div>}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // DETAIL VARIANT — REDESIGNED GAMIFIED LAYOUT
  // --------------------------------------------------------------------------
  
  const archConfig = getArchetypeConfig(candidate.archetype);
  const ArchetypeIcon = archConfig.icon;
  const arenaSubmission = candidate.arenaSubmission;
  const arenaPercent = arenaSubmission ? Math.round((arenaSubmission.totalScore / (arenaSubmission.maxScore || 1)) * 100) : null;
  const arenaFeedback = arenaSubmission ? generateArenaFeedback(candidate, arenaSubmission) : null;

  let p1_aggression = "";
  if (candidate.bigFive.extraversion >= 75) {
      p1_aggression = `${candidate.name} apresenta um perfil de alta agressividade comercial, ideal para abertura de mercado e prospecção fria. Sua pontuação elevada em Extroversão sugere facilidade natural em quebrar gelo e contornar objeções sociais.`;
  } else if (candidate.bigFive.extraversion >= 50) {
      p1_aggression = `${candidate.name} possui um equilíbrio saudável entre escuta ativa e fala. Não é um "trator" de vendas, mas consegue sustentar negociações com firmeza técnica e postura consultiva.`;
  } else {
      p1_aggression = `${candidate.name} adota uma abordagem mais analítica e introspectiva. Pode ter dificuldades em ambientes de alto volume (Cold Call), mas tende a performar bem em vendas complexas onde a confiança técnica supera o carisma.`;
  }

  let p2_organization = "";
  if (candidate.bigFive.conscientiousness >= 80) {
      p2_organization = "No quesito operacional, trata-se de um perfil 'Relógio Suíço'. Altíssima disciplina para manter o CRM atualizado e seguir cadências de follow-up sem necessidade de microgerenciamento. O risco é a rigidez excessiva.";
  } else if (candidate.bigFive.conscientiousness >= 60) {
      p2_organization = "Possui organização funcional adequada para a maioria dos cargos de vendas. Segue processos, mas pode priorizar a improvisação em momentos de pressão para fechar a meta.";
  } else {
      p2_organization = "Atenção para a gestão de processos. O perfil indica baixa adesão a rotinas administrativas e preenchimento de CRM. Requer um gestor que cobre organização ou uma estrutura de Sales Ops de apoio.";
  }

  let p3_strategy = "";
  if (candidate.sincerityScore < 70) {
      p3_strategy = "O indicador de sinceridade está baixo. Explore 'Deep Dives' em números passados. Peça para ver o dashboard ou histórico real, pois há tendência ao exagero de resultados.";
  } else if (candidate.bigFive.agreeableness > 80) {
      p3_strategy = "Teste a capacidade de dizer 'não' e negociar preços. O perfil tende a ceder para agradar o cliente. Simule um cenário de negociação difícil.";
  } else if (candidate.bigFive.stability < 60) {
      p3_strategy = "Investigue como o candidato lida com sequências de 'nãos'. O perfil sugere sensibilidade emocional. Pergunte sobre o momento mais difícil da carreira.";
  } else {
      p3_strategy = "Foco em fit cultural e ambição de longo prazo. O perfil é sólido tecnicamente; valide se os objetivos financeiros dele alinham com o plano de comissão.";
  }

  const navItems = [
    { key: 'profile' as const, label: 'Perfil', icon: User },
    { key: 'psycho' as const, label: 'Psicométrico', icon: BrainCircuit },
    { key: 'arena' as const, label: 'Arena', icon: Swords, badge: arenaSubmission ? arenaPercent + '%' : null },
  ];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden select-none bg-gradient-to-br from-slate-50 via-white to-orange-50/30">
      
      {/* TOP HERO HEADER */}
      <div className="shrink-0 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4UzAgOC4wNiAwIDE4czguMDYgMTggMTggMTggMTgtOC4wNiAxOC0xOHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40"></div>
        
        <div className="relative px-6 lg:px-8 py-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl p-0.5 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] shadow-lg shadow-orange-500/20">
                <img src={candidate.avatarUrl} className="w-full h-full rounded-[14px] object-cover" alt={candidate.name} />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-lg ${archConfig.bg} flex items-center justify-center shadow-md border-2 border-white`}>
                <ArchetypeIcon size={14} className={archConfig.color} />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-black text-white truncate">{candidate.name}</h2>
                {candidate.sincerityScore >= 75 && <ShieldCheck size={16} className="text-emerald-400 shrink-0" />}
                {candidate.sincerityScore < 70 && <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-bold text-[#FF7F47]">{candidate.role} • {candidate.seniority}</span>
                <span className="text-xs text-white/40 flex items-center gap-1"><MapPin size={11} /> {candidate.location}</span>
              </div>
              <p className="text-xs text-white/30 mt-1 font-medium">{candidate.archetype}</p>
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              {matchResult && (
                <div className="text-center bg-white/5 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-wider">Match</p>
                  <p className={`text-2xl font-black ${matchResult.score >= 80 ? 'text-emerald-400' : matchResult.score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{matchResult.score}%</p>
                </div>
              )}
              {arenaPercent !== null && (
                <div className="text-center bg-white/5 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-wider">Arena</p>
                  <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">{arenaPercent}%</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 mt-4">
            <button onClick={handleScheduleInterview} className="px-4 py-2 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl font-bold text-xs shadow-lg hover:shadow-orange-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
              <MessageCircle size={14} /> WhatsApp
            </button>
            <button onClick={handleDownloadPDF} disabled={isDownloading} className="px-4 py-2 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all flex items-center gap-2 border border-white/10 disabled:opacity-50">
              {isDownloading ? <Loader size={14} className="animate-spin" /> : <FileText size={14} />}
              {isDownloading ? 'Gerando...' : 'PDF'}
            </button>
            <button onClick={() => setIsDossierOpen(true)} className="px-4 py-2 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all flex items-center gap-2 border border-white/10">
              <Eye size={14} /> Dossiê Completo
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileSelect} />
            {resumeFileUrl ? (
              <button onClick={handleViewResume} className="px-4 py-2 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all flex items-center gap-2 border border-white/10">
                <Download size={14} /> CV
              </button>
            ) : (
              <button onClick={triggerFileUpload} className="px-4 py-2 bg-white/5 text-white/50 rounded-xl font-bold text-xs hover:bg-white/10 transition-all flex items-center gap-2 border border-white/5">
                <Upload size={14} /> CV
              </button>
            )}
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="relative flex items-center gap-1 px-6 lg:px-8 pb-0">
          {navItems.map(item => (
            <button 
              key={item.key}
              onClick={() => setActiveSection(item.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all ${
                activeSection === item.key 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <item.icon size={14} />
              {item.label}
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-black bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-md">{item.badge}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT - Scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        
        {/* SECTION: PROFILE */}
        {activeSection === 'profile' && (
          <div className="p-6 lg:p-8 space-y-6 animate-in fade-in duration-300">
            
            {/* Quick Stats Row */}
            <div className="flex flex-wrap gap-3">
              <StatPill label="Pretensão" value={`R$ ${candidate.salaryExpectation}`} icon={DollarSign} color="text-emerald-500" />
              <StatPill label="Seniority" value={candidate.seniority} icon={Briefcase} color="text-blue-500" />
              <StatPill label="Sinceridade" value={`${candidate.sincerityScore}%`} icon={ShieldCheck} color={candidate.sincerityScore >= 75 ? 'text-emerald-500' : 'text-amber-500'} />
              {arenaPercent !== null && <StatPill label="Arena Score" value={`${arenaPercent}%`} icon={Swords} color="text-[#FF7F47]" />}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Archetype + Analysis */}
              <div className="space-y-4">
                {/* Archetype Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${archConfig.gradient}`}></div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl ${archConfig.bg} flex items-center justify-center`}>
                      <ArchetypeIcon size={24} className={archConfig.color} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Arquétipo</p>
                      <h3 className="text-lg font-black text-slate-800">{candidate.archetype}</h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{archConfig.desc}</p>
                </div>

                {/* AI Insights */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Sparkles size={12} className="text-[#FF7F47]" /> Análise de IA</h4>
                  <div className="space-y-4">
                    <div className="pl-4 border-l-2 border-[#FF7F47]">
                      <p className="text-[10px] font-black text-[#FF7F47] uppercase mb-1">Energia Comercial</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{p1_aggression}</p>
                    </div>
                    <div className="pl-4 border-l-2 border-emerald-400">
                      <p className="text-[10px] font-black text-emerald-500 uppercase mb-1">Capacidade de Entrega</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{p2_organization}</p>
                    </div>
                  </div>
                </div>

                {/* Interview Strategy */}
                <div className="bg-slate-900 rounded-2xl p-5 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#FF7F47]/10 to-transparent rounded-bl-full"></div>
                  <h4 className="text-[10px] font-black text-[#FF7F47] uppercase tracking-widest mb-2 flex items-center gap-2"><Target size={12} /> Estratégia de Entrevista</h4>
                  <p className="text-xs text-slate-300 leading-relaxed relative z-10">{p3_strategy}</p>
                </div>
              </div>

              {/* Right Column - Skills + Missions */}
              <div className="space-y-4">
                {/* Skills */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Competências</h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills.map(skill => (
                      <span key={skill} className="px-3 py-1.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl text-xs font-bold hover:border-[#FF7F47]/30 hover:text-[#FF7F47] transition-colors cursor-default">
                        {skill}
                      </span>
                    ))}
                    {candidate.skills.length === 0 && <p className="text-xs text-slate-400 italic">Nenhuma competência cadastrada.</p>}
                  </div>
                </div>

                {/* Bio */}
                {candidate.bio && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><Quote size={12} /> Pitch</h4>
                    <p className="text-sm text-slate-600 leading-relaxed italic">"{candidate.bio}"</p>
                  </div>
                )}

                {/* Challenge Submission */}
                {candidate.challengeSubmission && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><Flame size={12} className="text-red-500" /> Desafio de Objeção</h4>
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 mb-3">
                      <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Objeção:</p>
                      <p className="text-xs text-slate-600 font-medium">"{candidate.challengeSubmission.challengeText}"</p>
                    </div>
                    {candidate.challengeSubmission.audioUrl && (
                      <audio controls src={candidate.challengeSubmission.audioUrl} className="w-full h-10 rounded-xl mb-3" />
                    )}
                    <div className="flex items-center gap-3">
                      {candidate.challengeSubmission.selfEvaluation != null && candidate.challengeSubmission.selfEvaluation > 0 && (
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(i => (
                            <Star key={i} size={12} className={i <= (candidate.challengeSubmission?.selfEvaluation || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-slate-200'} />
                          ))}
                        </div>
                      )}
                      <span className="text-[10px] text-slate-400 font-bold">{candidate.challengeSubmission.durationSeconds}s de 90s</span>
                    </div>
                  </div>
                )}

                {/* Suggested Missions */}
                <div className="bg-slate-900 rounded-2xl p-5 text-white">
                  <h4 className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Target size={12} className="text-[#FF7F47]" /> Missões Compatíveis
                  </h4>
                  <div className="space-y-2">
                    {recommendedJobs.length > 0 ? recommendedJobs.map(({ job, match }) => (
                      <div key={job.id} onClick={() => onJobClick && onJobClick(job.id)} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5 cursor-pointer hover:bg-white/10 transition-colors group/job">
                        <div className="overflow-hidden mr-2">
                          <p className="text-xs font-bold text-white truncate group-hover/job:text-[#FF7F47] transition-colors">{job.title}</p>
                          <p className="text-[10px] text-white/40 truncate">{job.company}</p>
                        </div>
                        <span className={`text-xs font-black shrink-0 ${match.score > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{Math.round(match.score)}%</span>
                      </div>
                    )) : (
                      <p className="text-xs text-white/30 italic text-center py-2">Sem missões compatíveis.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: PSYCHOMETRIC */}
        {activeSection === 'psycho' && (
          <div className="p-6 lg:p-8 space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Big Five Radar */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity size={12} className="text-[#FF7F47]" /> Big Five — Visão Geral
                </h4>
                <div className="flex justify-center">
                  <BigFiveRadar data={candidate.bigFive} />
                </div>
              </div>

              {/* Big Five Breakdown */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <BarChart3 size={12} className="text-[#FF7F47]" /> Traços Principais
                </h4>
                <div className="space-y-4">
                  <BigFiveBar label="Abertura ao Novo" value={candidate.bigFive.openness} color="bg-blue-500" />
                  <BigFiveBar label="Disciplina" value={candidate.bigFive.conscientiousness} color="bg-emerald-500" />
                  <BigFiveBar label="Extroversão" value={candidate.bigFive.extraversion} color="bg-[#FF7F47]" />
                  <BigFiveBar label="Amabilidade" value={candidate.bigFive.agreeableness} color="bg-pink-500" />
                  <BigFiveBar label="Estabilidade" value={candidate.bigFive.stability} color="bg-indigo-500" />
                </div>
              </div>
            </div>

            {/* Sub-traits Grid */}
            {candidate.subTraits && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <BrainCircuit size={12} className="text-[#FF0072]" /> 20 Sub-Traços Detalhados
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {candidate.topSubTraits.map((trait, i) => (
                    <div key={trait} className={`p-3 rounded-xl border ${i < 3 ? 'bg-orange-50 border-orange-100' : 'bg-slate-50 border-slate-100'}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">{trait}</span>
                        {i < 3 && <Flame size={12} className="text-[#FF7F47]" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Personality Narrative */}
            {candidate.personalitySummary && (
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-[#FF0072]/10 to-transparent rounded-bl-full"></div>
                <h4 className="text-[10px] font-black text-[#FF0072] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Sparkles size={12} /> Narrativa Comportamental
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed relative z-10">{candidate.personalitySummary}</p>
              </div>
            )}
          </div>
        )}

        {/* SECTION: ARENA */}
        {activeSection === 'arena' && (
          <div className="p-6 lg:p-8 space-y-6 animate-in fade-in duration-300">
            {arenaSubmission ? (
              <>
                {/* Arena Score Hero */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#FF7F47]/5 to-[#FF0072]/5"></div>
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center shadow-lg shadow-orange-500/20">
                          <Swords size={28} className="text-white" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-[#FF7F47] uppercase tracking-widest">Arena de Decisão</p>
                          <h3 className="text-2xl font-black text-white">{arenaSubmission.totalScore}<span className="text-sm text-white/40">/{arenaSubmission.maxScore} XP</span></h3>
                          <p className="text-xs text-white/40 mt-0.5">
                            Categoria: {arenaSubmission.roleCategory === 'SDR_HUNTER' ? 'SDR / Hunter' : arenaSubmission.roleCategory === 'CLOSER_AE' ? 'Closer / AE' : 'Gestor / Líder'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-4xl font-black ${arenaPercent! >= 80 ? 'text-emerald-400' : arenaPercent! >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                          {arenaPercent}%
                        </div>
                        <p className={`text-xs font-bold ${arenaPercent! >= 80 ? 'text-emerald-400/60' : arenaPercent! >= 60 ? 'text-amber-400/60' : 'text-red-400/60'}`}>
                          {arenaPercent! >= 80 ? 'Nível Elite' : arenaPercent! >= 60 ? 'Nível Intermediário' : 'Nível Básico'}
                        </p>
                      </div>
                    </div>
                    {/* XP Progress Bar */}
                    <div className="mt-5 relative">
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#FF7F47] to-[#FF0072] rounded-full transition-all duration-1000" style={{ width: `${arenaPercent}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scenario Results Grid */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Target size={12} className="text-[#FF7F47]" /> Resultado por Cenário
                  </h4>
                  <div className="space-y-3">
                    {arenaSubmission.responses.map((response, idx) => {
                      const tierConfig = getTierConfig(response.tier);
                      const TierIcon = tierConfig.icon;
                      return (
                        <div key={response.scenarioId} className="group flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all">
                          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-200 text-slate-500 font-black text-sm shrink-0">
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-700 truncate">{response.scenarioTitle}</p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{response.selectedOptionText}</p>
                          </div>
                          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black ${tierConfig.bg} ${tierConfig.text} shadow-sm ${tierConfig.glow}`}>
                            <TierIcon size={12} />
                            {tierConfig.label}
                          </div>
                          <div className="text-right w-10 shrink-0">
                            <span className="text-lg font-black text-slate-700">+{response.score}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AI Cross-Reference */}
                {arenaFeedback && (
                  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#FF7F47]/8 to-transparent rounded-bl-full"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-[#FF0072]/5 to-transparent rounded-tr-full"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF7F47] to-[#FF0072] flex items-center justify-center">
                          <BrainCircuit size={20} className="text-white" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-[#FF7F47] uppercase tracking-widest">Inteligência Cruzada</p>
                          <p className="text-xs text-white/40">Big Five vs Arena de Decisão</p>
                        </div>
                      </div>
                      <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {arenaFeedback}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <Swords size={36} className="text-slate-300" />
                </div>
                <h3 className="text-lg font-black text-slate-400 mb-2">Arena não completada</h3>
                <p className="text-sm text-slate-400 max-w-sm">Este candidato ainda não passou pela Arena de Decisão. A simulação tática será exibida aqui quando disponível.</p>
              </div>
            )}
          </div>
        )}

      </div>

      {/* DOSSIER MODAL */}
      <Modal isOpen={isDossierOpen} onClose={() => setIsDossierOpen(false)} title="Dossiê do Candidato" size="6xl">
          <div className="relative">
              <button 
                onClick={() => window.print()} 
                className="absolute top-4 right-20 z-50 bg-slate-800 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 hover:bg-black transition-colors print:hidden"
              >
                <Printer size={16} /> Imprimir / Salvar PDF
              </button>
              <CandidateDossier candidate={candidate} matchResult={matchResult} />
          </div>
      </Modal>

    </div>
  );
};
