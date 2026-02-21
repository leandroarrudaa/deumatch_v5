
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Candidate, MatchResult, ApplicationStatus, BigFiveProfile } from '../types';
import { MatchRing } from './MatchRing';
import { Badge } from './Badge';
import { MOCK_JOBS } from '../services/mockData';
import { calculateMatch } from '../services/matchLogic';
import { BigFiveRadar } from './BigFiveRadar';
import { CandidateDossier } from './CandidateDossier';
import { generateCandidatePDF } from '../services/pdfGenerator';
import { generateArenaFeedback, generateBehavioralHub } from '../services/aiSimulation';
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
  Eye,
  Crown,
  Rocket,
  CircleAlert,
  CheckCircle2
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

const SUB_TRAIT_META: Record<string, { label: string, group: string, color: string, groupColor: string }> = {
  autoconfianca: { label: 'Autoconfiança', group: 'Estabilidade', color: 'bg-indigo-500', groupColor: 'text-indigo-500' },
  temperamento: { label: 'Temperamento', group: 'Estabilidade', color: 'bg-indigo-500', groupColor: 'text-indigo-500' },
  impulsividade: { label: 'Impulsividade', group: 'Estabilidade', color: 'bg-indigo-500', groupColor: 'text-indigo-500' },
  vulnerabilidade: { label: 'Vulnerabilidade', group: 'Estabilidade', color: 'bg-indigo-500', groupColor: 'text-indigo-500' },
  julgamento: { label: 'Julgamento', group: 'Amabilidade', color: 'bg-pink-500', groupColor: 'text-pink-500' },
  sensibilidade: { label: 'Sensibilidade', group: 'Amabilidade', color: 'bg-pink-500', groupColor: 'text-pink-500' },
  confronto: { label: 'Confronto', group: 'Amabilidade', color: 'bg-pink-500', groupColor: 'text-pink-500' },
  competicao: { label: 'Competição', group: 'Amabilidade', color: 'bg-pink-500', groupColor: 'text-pink-500' },
  desinibicao: { label: 'Desinibição', group: 'Extroversão', color: 'bg-[#FF7F47]', groupColor: 'text-[#FF7F47]' },
  sociabilidade: { label: 'Sociabilidade', group: 'Extroversão', color: 'bg-[#FF7F47]', groupColor: 'text-[#FF7F47]' },
  influencia: { label: 'Influência', group: 'Extroversão', color: 'bg-[#FF7F47]', groupColor: 'text-[#FF7F47]' },
  energia: { label: 'Energia', group: 'Extroversão', color: 'bg-[#FF7F47]', groupColor: 'text-[#FF7F47]' },
  ambicao: { label: 'Ambição', group: 'Disciplina', color: 'bg-emerald-500', groupColor: 'text-emerald-500' },
  autodisciplina: { label: 'Autodisciplina', group: 'Disciplina', color: 'bg-emerald-500', groupColor: 'text-emerald-500' },
  planejado: { label: 'Planejamento', group: 'Disciplina', color: 'bg-emerald-500', groupColor: 'text-emerald-500' },
  perfeccionismo: { label: 'Perfeccionismo', group: 'Disciplina', color: 'bg-emerald-500', groupColor: 'text-emerald-500' },
  imaginacao: { label: 'Imaginação', group: 'Abertura', color: 'bg-blue-500', groupColor: 'text-blue-500' },
  abertura: { label: 'Intelecto', group: 'Abertura', color: 'bg-blue-500', groupColor: 'text-blue-500' },
  regulacao: { label: 'Regulação', group: 'Abertura', color: 'bg-blue-500', groupColor: 'text-blue-500' },
  praticidade: { label: 'Praticidade', group: 'Abertura', color: 'bg-blue-500', groupColor: 'text-blue-500' },
};

const StatPill = ({ label, value, icon: Icon, color = 'text-slate-600' }: { label: string, value: string | number, icon: any, color?: string }) => (
    <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/80 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300">
        <div className={`w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center`}>
          <Icon size={15} className={color} />
        </div>
        <div className="flex flex-col">
            <span className="text-[9px] font-bold text-slate-400 uppercase leading-none tracking-wider">{label}</span>
            <span className="text-xs font-black text-slate-700 leading-tight">{value}</span>
        </div>
    </div>
);

const BigFiveBar = ({ label, value, color, delay = 0 }: { label: string, value: number, color: string, delay?: number }) => {
    const [width, setWidth] = useState(0);
    useEffect(() => {
      const t = setTimeout(() => setWidth(value), 100 + delay);
      return () => clearTimeout(t);
    }, [value, delay]);
    return (
      <div className="group">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-slate-500 group-hover:text-slate-700 transition-colors">{label}</span>
          <span className="text-[11px] font-black text-slate-700 tabular-nums">{Math.round(value)}%</span>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${color} transition-all duration-1000 ease-out`} style={{ width: `${width}%` }}></div>
        </div>
      </div>
    );
};

const PrestigeBadge = () => (
  <div className="relative group cursor-default">
    <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-xl blur-sm opacity-75 animate-pulse"></div>
    <div className="relative flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-xl text-white text-[10px] font-black uppercase tracking-wider shadow-lg shadow-amber-500/30">
      <Crown size={12} className="animate-bounce" style={{ animationDuration: '2s' }} />
      Top Performer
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
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => { 
    const t = setTimeout(() => setIsLoaded(true), 50);
    return () => clearTimeout(t);
  }, []);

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

  const arenaPercent = candidate.arenaSubmission ? Math.round((candidate.arenaSubmission.totalScore / (candidate.arenaSubmission.maxScore || 1)) * 100) : null;
  const isPrestige = arenaPercent !== null && arenaPercent >= 85;

  const getSincerityBadge = () => {
      if (candidate.sincerityScore < 50) return <div className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded-lg text-[10px] font-bold border border-red-200"><AlertTriangle size={12} /> Sinceridade Crítica</div>;
      if (candidate.sincerityScore < 75) return <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded-lg text-[10px] font-bold border border-orange-200"><AlertTriangle size={12} /> Sinceridade Média</div>;
      return null;
  };

  // --- LIST VARIANT ---
  if (variant === 'list') {
    return (
      <div onClick={onClick} className="group flex items-center px-6 py-4 bg-white border-b border-slate-100 hover:bg-gradient-to-r hover:from-slate-50 hover:to-orange-50/30 transition-all duration-300 cursor-pointer first:rounded-t-xl last:rounded-b-xl relative">
        <div className="flex items-center gap-4 w-1/3 min-w-[200px]">
          <div className="relative">
            <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-xl object-cover border-2 border-slate-100 group-hover:border-[#FF7F47]/30 transition-colors" />
            {isPrestige && <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-md flex items-center justify-center shadow-sm"><Crown size={10} className="text-white" /></div>}
          </div>
          <div>
            <h4 className="font-bold text-base text-brand-dark group-hover:text-brand-primary mb-0.5 transition-colors">{candidate.name}</h4>
            <div className="flex flex-col gap-1"><div className="flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12} /> {candidate.location}</div>{getSincerityBadge()}</div>
          </div>
        </div>
        <div className="w-1/4"><p className="text-sm font-semibold text-slate-700 mb-0.5">{candidate.role}</p><Badge label={candidate.seniority} variant="outline" /></div>
        <div className="w-1/4 hidden md:flex flex-wrap gap-2">{candidate.skills.slice(0, 2).map(skill => (<span key={skill} className="text-[11px] px-2 py-1 bg-slate-100 text-slate-600 rounded-lg border border-slate-200">{skill}</span>))}</div>
        <div className="flex-1 flex justify-end items-center gap-6">{matchResult && <span className="font-bold text-base text-brand-primary">{matchResult.score}% <span className="text-xs text-slate-400 font-normal">Match</span></span>}<div className="flex gap-2">{onEdit && (<button onClick={(e) => { e.stopPropagation(); onEdit(candidate); }} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-brand-primary transition-colors"><Edit size={16} /></button>)}<div className="opacity-0 group-hover:opacity-100 transition-opacity">{actions || <button onClick={handleGenericAction} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><MoreHorizontal size={20}/></button>}</div></div></div>
      </div>
    );
  }

  // --- KANBAN VARIANT ---
  if (variant === 'kanban') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer active:cursor-grabbing mb-3 group relative overflow-hidden" onClick={onClick}>
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brand-primary to-brand-secondary"></div>
        {isPrestige && <div className="absolute top-2 right-2"><div className="w-6 h-6 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-lg flex items-center justify-center shadow-sm animate-pulse" style={{ animationDuration: '3s' }}><Crown size={12} className="text-white" /></div></div>}
        <div className="flex justify-between items-start mb-3 pl-2">
          <div className="flex items-center gap-3"><img src={candidate.avatarUrl} alt={candidate.name} className="w-10 h-10 rounded-xl object-cover border border-slate-100" /><div className="overflow-hidden"><h4 className="font-bold text-brand-dark text-sm truncate w-32 group-hover:text-brand-primary transition-colors">{candidate.name}</h4><p className="text-[10px] text-slate-500 truncate font-medium">{candidate.role} • {candidate.seniority}</p></div></div>
          {matchResult && <MatchRing score={matchResult.score} size="sm" />}
        </div>
        <div className="pl-2 mt-2"><div className="flex justify-between items-center mb-1.5"><p className="text-[10px] text-slate-400 font-bold uppercase">Destaque</p>{candidate.sincerityScore < 70 && <span title="Alerta de Sinceridade"><AlertTriangle size={12} className="text-red-500" /></span>}</div><div className="flex flex-wrap gap-1.5">{candidate.topSubTraits.slice(0,2).map(t => (<span key={t} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-lg border border-slate-200">{t}</span>))}</div></div>
        {arenaPercent !== null && (
          <div className="pl-2 mt-2 pt-2 border-t border-slate-50">
            <div className="flex items-center gap-2">
              <Swords size={10} className="text-[#FF7F47]" />
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#FF7F47] to-[#FF0072]" style={{ width: `${arenaPercent}%` }}></div>
              </div>
              <span className="text-[10px] font-black text-slate-600">{arenaPercent}%</span>
            </div>
          </div>
        )}
        {actions && <div className="mt-4 pt-3 border-t border-slate-50 pl-2" onClick={(e) => e.stopPropagation()}>{actions}</div>}
      </div>
    );
  }

  // --- SUMMARY VARIANT ---
  if (variant === 'summary') {
    return (
      <div onClick={onClick} className={`bg-white rounded-2xl border p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col h-full relative overflow-hidden ${isPrestige ? 'border-amber-200 shadow-amber-100/50' : 'border-slate-200'}`}>
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isPrestige ? 'from-amber-400 via-yellow-400 to-amber-400 opacity-100' : 'from-brand-primary to-brand-secondary opacity-0 group-hover:opacity-100'} transition-opacity`}></div>
        {isPrestige && <div className="absolute top-3 right-3 z-10"><div className="w-7 h-7 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-lg flex items-center justify-center shadow-md shadow-amber-500/20 animate-pulse" style={{ animationDuration: '3s' }}><Crown size={14} className="text-white" /></div></div>}
        {onEdit && (<button onClick={(e) => { e.stopPropagation(); onEdit(candidate); }} className="absolute top-3 left-3 text-slate-300 hover:text-brand-primary p-1.5 bg-white/80 rounded-lg hover:bg-white z-10 opacity-0 group-hover:opacity-100 transition-all"><Edit size={14} /></button>)}
        
        <div className="flex items-start gap-3 mb-3">
          <div className="relative shrink-0">
            <div className={`w-14 h-14 rounded-2xl p-0.5 ${isPrestige ? 'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-md shadow-amber-400/20' : 'bg-gradient-to-br from-slate-200 to-slate-300 group-hover:from-brand-primary group-hover:to-brand-secondary'} transition-colors`}>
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
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500 font-bold border border-slate-200">{candidate.seniority}</span>
          {candidate.archetype && <span className="text-[10px] px-2 py-0.5 rounded-lg bg-orange-50 text-brand-primary font-bold border border-orange-100 truncate max-w-[120px]">{candidate.archetype}</span>}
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
  // DETAIL VARIANT — GAMIFIED LAYOUT WITH ANIMATIONS
  // --------------------------------------------------------------------------
  
  const archConfig = getArchetypeConfig(candidate.archetype);
  const ArchetypeIcon = archConfig.icon;
  const arenaSubmission = candidate.arenaSubmission;
  const arenaFeedback = arenaSubmission ? generateArenaFeedback(candidate, arenaSubmission) : null;
  const behavioralHub = useMemo(() => generateBehavioralHub(candidate), [candidate]);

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
      p2_organization = "No quesito operacional, trata-se de um perfil 'Relógio Suíço'. Altíssima disciplina para manter o CRM atualizado e seguir cadências de follow-up sem necessidade de microgerenciamento.";
  } else if (candidate.bigFive.conscientiousness >= 60) {
      p2_organization = "Possui organização funcional adequada para a maioria dos cargos de vendas. Segue processos, mas pode priorizar a improvisação em momentos de pressão.";
  } else {
      p2_organization = "Atenção para a gestão de processos. O perfil indica baixa adesão a rotinas administrativas e preenchimento de CRM. Requer suporte de Sales Ops.";
  }

  let p3_strategy = "";
  if (candidate.sincerityScore < 70) {
      p3_strategy = "O indicador de sinceridade está baixo. Explore 'Deep Dives' em números passados. Peça para ver o dashboard ou histórico real.";
  } else if (candidate.bigFive.agreeableness > 80) {
      p3_strategy = "Teste a capacidade de dizer 'não' e negociar preços. O perfil tende a ceder para agradar o cliente.";
  } else if (candidate.bigFive.stability < 60) {
      p3_strategy = "Investigue como o candidato lida com sequências de 'nãos'. O perfil sugere sensibilidade emocional.";
  } else {
      p3_strategy = "Foco em fit cultural e ambição de longo prazo. O perfil é sólido; valide se os objetivos financeiros alinham com o plano de comissão.";
  }

  const navItems = [
    { key: 'profile' as const, label: 'Perfil', icon: User },
    { key: 'psycho' as const, label: 'Hub Comportamental', icon: BrainCircuit },
    { key: 'arena' as const, label: 'Arena', icon: Swords, badge: arenaSubmission ? arenaPercent + '%' : null },
  ];

  const subTraitEntries = candidate.subTraits ? Object.entries(candidate.subTraits).filter(([key]) => SUB_TRAIT_META[key]) : [];
  const groupedSubTraits: Record<string, { key: string, label: string, value: number, color: string }[]> = {};
  subTraitEntries.forEach(([key, value]) => {
    const meta = SUB_TRAIT_META[key];
    if (!meta) return;
    if (!groupedSubTraits[meta.group]) groupedSubTraits[meta.group] = [];
    groupedSubTraits[meta.group].push({ key, label: meta.label, value: value as number, color: meta.color });
  });

  return (
    <div className={`w-full h-full flex flex-col overflow-hidden select-none bg-gradient-to-br from-slate-50 via-white to-orange-50/30 transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* TOP HERO HEADER */}
      <div className="shrink-0 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4UzAgOC4wNiAwIDE4czguMDYgMTggMTggMTggMTgtOC4wNiAxOC0xOHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40"></div>
        {isPrestige && <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-pulse"></div>}
        
        <div className="relative px-6 lg:px-8 py-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className={`w-20 h-20 rounded-2xl p-0.5 shadow-lg ${isPrestige ? 'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-amber-500/30' : 'bg-gradient-to-br from-[#FF7F47] to-[#FF0072] shadow-orange-500/20'}`}>
                <img src={candidate.avatarUrl} className="w-full h-full rounded-[14px] object-cover" alt={candidate.name} />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-lg ${archConfig.bg} flex items-center justify-center shadow-md border-2 border-white`}>
                <ArchetypeIcon size={14} className={archConfig.color} />
              </div>
              {isPrestige && <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/30 animate-bounce" style={{ animationDuration: '2s' }}><Crown size={16} className="text-white" /></div>}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h2 className="text-xl font-black text-white truncate">{candidate.name}</h2>
                {candidate.sincerityScore >= 75 && <ShieldCheck size={16} className="text-emerald-400 shrink-0" />}
                {candidate.sincerityScore < 70 && <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
                {isPrestige && <PrestigeBadge />}
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-bold text-[#FF7F47]">{candidate.role} • {candidate.seniority}</span>
                <span className="text-xs text-white/40 flex items-center gap-1"><MapPin size={11} /> {candidate.location}</span>
              </div>
              <p className="text-xs text-white/30 mt-1 font-medium">{candidate.archetype}</p>
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              {matchResult && (
                <div className="text-center bg-white/5 backdrop-blur-sm rounded-2xl px-5 py-3 border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-wider">Match</p>
                  <p className={`text-2xl font-black ${matchResult.score >= 80 ? 'text-emerald-400' : matchResult.score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{matchResult.score}%</p>
                </div>
              )}
              {arenaPercent !== null && (
                <div className={`text-center backdrop-blur-sm rounded-2xl px-5 py-3 border transition-all duration-300 ${isPrestige ? 'bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-wider">Arena</p>
                  <p className={`text-2xl font-black ${isPrestige ? 'text-amber-400' : 'text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]'}`}>{arenaPercent}%</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <button onClick={handleScheduleInterview} className="px-4 py-2.5 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-xl font-bold text-xs shadow-lg hover:shadow-orange-500/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2">
              <MessageCircle size={14} /> WhatsApp
            </button>
            <button onClick={handleDownloadPDF} disabled={isDownloading} className="px-4 py-2.5 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all duration-200 flex items-center gap-2 border border-white/10 disabled:opacity-50">
              {isDownloading ? <Loader size={14} className="animate-spin" /> : <FileText size={14} />}
              {isDownloading ? 'Gerando...' : 'PDF'}
            </button>
            <button onClick={() => setIsDossierOpen(true)} className="px-4 py-2.5 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all duration-200 flex items-center gap-2 border border-white/10">
              <Eye size={14} /> Dossiê Completo
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileSelect} />
            {resumeFileUrl ? (
              <button onClick={handleViewResume} className="px-4 py-2.5 bg-white/10 text-white rounded-xl font-bold text-xs hover:bg-white/20 transition-all duration-200 flex items-center gap-2 border border-white/10">
                <Download size={14} /> CV
              </button>
            ) : (
              <button onClick={triggerFileUpload} className="px-4 py-2.5 bg-white/5 text-white/50 rounded-xl font-bold text-xs hover:bg-white/10 transition-all duration-200 flex items-center gap-2 border border-white/5">
                <Upload size={14} /> CV
              </button>
            )}
          </div>
        </div>

        <div className="relative flex items-center gap-1 px-6 lg:px-8 pb-0">
          {navItems.map(item => (
            <button 
              key={item.key}
              onClick={() => setActiveSection(item.key)}
              className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-xs font-bold transition-all duration-300 ${
                activeSection === item.key 
                  ? 'bg-white text-slate-800 shadow-sm scale-[1.02]' 
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <item.icon size={14} />
              <span className="hidden sm:inline">{item.label}</span>
              {item.badge && (
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-md ${isPrestige ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-900' : 'bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white'}`}>{item.badge}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT - Scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        
        {/* SECTION: PROFILE */}
        {activeSection === 'profile' && (
          <div className="p-6 lg:p-8 space-y-6" key="profile">
            <div className="flex flex-wrap gap-3" style={{ animation: 'fadeSlideUp 0.4s ease-out forwards', opacity: 0 }}>
              <StatPill label="Pretensão" value={`R$ ${candidate.salaryExpectation}`} icon={DollarSign} color="text-emerald-500" />
              <StatPill label="Seniority" value={candidate.seniority} icon={Briefcase} color="text-blue-500" />
              <StatPill label="Sinceridade" value={`${candidate.sincerityScore}%`} icon={ShieldCheck} color={candidate.sincerityScore >= 75 ? 'text-emerald-500' : 'text-amber-500'} />
              {arenaPercent !== null && <StatPill label="Arena Score" value={`${arenaPercent}%`} icon={Swords} color="text-[#FF7F47]" />}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.1s forwards', opacity: 0 }}>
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

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.2s forwards', opacity: 0 }}>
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

                <div className="bg-slate-900 rounded-2xl p-5 text-white relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.3s forwards', opacity: 0 }}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#FF7F47]/10 to-transparent rounded-bl-full"></div>
                  <h4 className="text-[10px] font-black text-[#FF7F47] uppercase tracking-widest mb-2 flex items-center gap-2"><Target size={12} /> Estratégia de Entrevista</h4>
                  <p className="text-xs text-slate-300 leading-relaxed relative z-10">{p3_strategy}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.15s forwards', opacity: 0 }}>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Competências</h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills.map((skill, i) => (
                      <span key={skill} className="px-3 py-1.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl text-xs font-bold hover:border-[#FF7F47]/30 hover:text-[#FF7F47] hover:bg-orange-50 transition-all duration-200 cursor-default" style={{ animation: `fadeSlideUp 0.3s ease-out ${0.2 + i * 0.05}s forwards`, opacity: 0 }}>
                        {skill}
                      </span>
                    ))}
                    {candidate.skills.length === 0 && <p className="text-xs text-slate-400 italic">Nenhuma competência cadastrada.</p>}
                  </div>
                </div>

                {candidate.bio && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.25s forwards', opacity: 0 }}>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><Quote size={12} /> Pitch</h4>
                    <p className="text-sm text-slate-600 leading-relaxed italic">"{candidate.bio}"</p>
                  </div>
                )}

                {candidate.challengeSubmission && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.3s forwards', opacity: 0 }}>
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

                <div className="bg-slate-900 rounded-2xl p-5 text-white" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.35s forwards', opacity: 0 }}>
                  <h4 className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Target size={12} className="text-[#FF7F47]" /> Missões Compatíveis
                  </h4>
                  <div className="space-y-2">
                    {recommendedJobs.length > 0 ? recommendedJobs.map(({ job, match }) => (
                      <div key={job.id} onClick={() => onJobClick && onJobClick(job.id)} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5 cursor-pointer hover:bg-white/10 transition-all duration-200 group/job">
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

        {/* SECTION: HUB COMPORTAMENTAL */}
        {activeSection === 'psycho' && (
          <div className="p-6 lg:p-8 space-y-6" key="psycho">
            
            {/* Big Five Overview Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out forwards', opacity: 0 }}>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity size={12} className="text-[#FF7F47]" /> Big Five — Visão Geral
                </h4>
                <div className="flex justify-center">
                  <BigFiveRadar data={candidate.bigFive} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.1s forwards', opacity: 0 }}>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <BarChart3 size={12} className="text-[#FF7F47]" /> Traços Principais
                </h4>
                <div className="space-y-4">
                  <BigFiveBar label="Abertura ao Novo" value={candidate.bigFive.openness} color="bg-blue-500" delay={0} />
                  <BigFiveBar label="Disciplina" value={candidate.bigFive.conscientiousness} color="bg-emerald-500" delay={100} />
                  <BigFiveBar label="Extroversão" value={candidate.bigFive.extraversion} color="bg-[#FF7F47]" delay={200} />
                  <BigFiveBar label="Amabilidade" value={candidate.bigFive.agreeableness} color="bg-pink-500" delay={300} />
                  <BigFiveBar label="Estabilidade" value={candidate.bigFive.stability} color="bg-indigo-500" delay={400} />
                </div>
              </div>
            </div>

            {/* 20 SUB-TRAITS GRID */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.2s forwards', opacity: 0 }}>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <BrainCircuit size={12} className="text-[#FF0072]" /> 20 Sub-Traços Detalhados
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {Object.entries(groupedSubTraits).map(([groupName, traits], gIdx) => {
                  const groupColorClass = traits[0]?.color || 'bg-slate-500';
                  const headerColors: Record<string, string> = {
                    'Estabilidade': 'text-indigo-600 bg-indigo-50 border-indigo-100',
                    'Amabilidade': 'text-pink-600 bg-pink-50 border-pink-100',
                    'Extroversão': 'text-[#FF7F47] bg-orange-50 border-orange-100',
                    'Disciplina': 'text-emerald-600 bg-emerald-50 border-emerald-100',
                    'Abertura': 'text-blue-600 bg-blue-50 border-blue-100',
                  };
                  return (
                    <div key={groupName} className="space-y-3" style={{ animation: `fadeSlideUp 0.4s ease-out ${0.3 + gIdx * 0.08}s forwards`, opacity: 0 }}>
                      <div className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${headerColors[groupName] || 'text-slate-600 bg-slate-50 border-slate-100'}`}>
                        {groupName}
                      </div>
                      {traits.map((trait, tIdx) => (
                        <div key={trait.key} className="group">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-700 transition-colors">{trait.label}</span>
                            <span className="text-[10px] font-black text-slate-700 tabular-nums">{Math.round(trait.value)}%</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${groupColorClass} transition-all duration-1000 ease-out`} style={{ width: `${trait.value}%`, transitionDelay: `${0.4 + gIdx * 0.1 + tIdx * 0.05}s` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BEHAVIORAL INSIGHTS (Day-to-day interpretation) */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.4s forwards', opacity: 0 }}>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Sparkles size={12} className="text-[#FF7F47]" /> Como esse vendedor se comporta no dia a dia
              </h4>
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mb-6">
                <p className="text-sm text-slate-700 leading-relaxed font-medium">{behavioralHub.dailyBehavior}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {behavioralHub.insights.map((insight, i) => (
                  <div key={i} className={`p-4 rounded-xl border transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
                    insight.type === 'potency' ? 'bg-emerald-50/50 border-emerald-100' : insight.type === 'attention' ? 'bg-red-50/50 border-red-100' : 'bg-slate-50 border-slate-100'
                  }`} style={{ animation: `fadeSlideUp 0.3s ease-out ${0.5 + i * 0.06}s forwards`, opacity: 0 }}>
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        insight.type === 'potency' ? 'bg-emerald-100 text-emerald-600' : insight.type === 'attention' ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {insight.type === 'potency' ? <Rocket size={14} /> : insight.type === 'attention' ? <CircleAlert size={14} /> : <Lightbulb size={14} />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[9px] font-black uppercase tracking-wider ${
                            insight.type === 'potency' ? 'text-emerald-500' : insight.type === 'attention' ? 'text-red-500' : 'text-slate-400'
                          }`}>{insight.category}</span>
                        </div>
                        <p className="text-xs font-black text-slate-800 mb-1">{insight.title}</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{insight.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* POTENCY ZONES + ATTENTION POINTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {behavioralHub.potencyZones.length > 0 && (
                <div className="bg-gradient-to-br from-emerald-900 to-emerald-800 rounded-2xl p-6 text-white relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.6s forwards', opacity: 0 }}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full"></div>
                  <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Rocket size={12} /> Zonas de Potência
                  </h4>
                  <div className="space-y-2 relative z-10">
                    {behavioralHub.potencyZones.map((zone, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-emerald-200 leading-relaxed">{zone}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {behavioralHub.attentionPoints.length > 0 && (
                <div className="bg-gradient-to-br from-red-900 to-rose-900 rounded-2xl p-6 text-white relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.65s forwards', opacity: 0 }}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-500/10 to-transparent rounded-bl-full"></div>
                  <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <CircleAlert size={12} /> Pontos de Atenção
                  </h4>
                  <div className="space-y-2 relative z-10">
                    {behavioralHub.attentionPoints.map((point, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-red-200 leading-relaxed">{point}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Personality Narrative */}
            {candidate.personalitySummary && (
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.7s forwards', opacity: 0 }}>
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
          <div className="p-6 lg:p-8 space-y-6" key="arena">
            {arenaSubmission ? (
              <>
                {/* Arena Score Hero */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out forwards', opacity: 0 }}>
                  <div className={`p-6 relative overflow-hidden ${isPrestige ? 'bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900' : 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900'}`}>
                    {isPrestige && <>
                      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmQ3MDAiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4UzAgOC4wNiAwIDE4czguMDYgMTggMTggMTggMTgtOC4wNiAxOC0xOHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50"></div>
                      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-pulse"></div>
                    </>}
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${isPrestige ? 'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-amber-500/30' : 'bg-gradient-to-br from-[#FF7F47] to-[#FF0072] shadow-orange-500/20'}`}>
                          {isPrestige ? <Crown size={28} className="text-white" /> : <Swords size={28} className="text-white" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`text-[10px] font-black uppercase tracking-widest ${isPrestige ? 'text-amber-400' : 'text-[#FF7F47]'}`}>Arena de Decisão</p>
                            {isPrestige && <PrestigeBadge />}
                          </div>
                          <h3 className="text-2xl font-black text-white">{arenaSubmission.totalScore}<span className="text-sm text-white/40">/{arenaSubmission.maxScore} XP</span></h3>
                          <p className="text-xs text-white/40 mt-0.5">
                            {arenaSubmission.roleCategory === 'SDR_HUNTER' ? 'SDR / Hunter' : arenaSubmission.roleCategory === 'CLOSER_AE' ? 'Closer / AE' : 'Gestor / Líder'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-4xl font-black ${isPrestige ? 'text-amber-400' : arenaPercent! >= 80 ? 'text-emerald-400' : arenaPercent! >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                          {arenaPercent}%
                        </div>
                        <p className={`text-xs font-bold ${isPrestige ? 'text-amber-400/60' : arenaPercent! >= 80 ? 'text-emerald-400/60' : arenaPercent! >= 60 ? 'text-amber-400/60' : 'text-red-400/60'}`}>
                          {isPrestige ? 'Top Performer' : arenaPercent! >= 80 ? 'Nível Elite' : arenaPercent! >= 60 ? 'Nível Intermediário' : 'Nível Básico'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 relative">
                      <div className={`h-3 rounded-full overflow-hidden ${isPrestige ? 'bg-amber-950' : 'bg-white/10'}`}>
                        <div className={`h-full rounded-full transition-all duration-1000 ${isPrestige ? 'bg-gradient-to-r from-amber-400 to-yellow-400' : 'bg-gradient-to-r from-[#FF7F47] to-[#FF0072]'}`} style={{ width: `${arenaPercent}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scenario Results */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.15s forwards', opacity: 0 }}>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Target size={12} className="text-[#FF7F47]" /> Resultado por Cenário
                  </h4>
                  <div className="space-y-3">
                    {arenaSubmission.responses.map((response, idx) => {
                      const tierConfig = getTierConfig(response.tier);
                      const TierIcon = tierConfig.icon;
                      return (
                        <div key={response.scenarioId} className="group flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all duration-200" style={{ animation: `fadeSlideUp 0.3s ease-out ${0.2 + idx * 0.07}s forwards`, opacity: 0 }}>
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
                  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 relative overflow-hidden" style={{ animation: 'fadeSlideUp 0.5s ease-out 0.5s forwards', opacity: 0 }}>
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
              <div className="flex flex-col items-center justify-center py-20 text-center" style={{ animation: 'fadeSlideUp 0.5s ease-out forwards', opacity: 0 }}>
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

      {/* ANIMATION KEYFRAMES */}
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

    </div>
  );
};
