
import React from 'react';
import { Candidate, MatchResult } from '../types';
import { generatePdfReportData, generateArenaFeedback } from '../services/aiSimulation';
import { 
  Zap, BrainCircuit, Target, 
  Activity, ShieldAlert, Award, Mic, MessageSquare, Star,
  Swords, Trophy, Shield, AlertTriangle
} from 'lucide-react';

interface CandidateDossierProps {
  candidate: Candidate;
  matchResult?: MatchResult;
  facets?: any; 
}

export const CandidateDossier: React.FC<CandidateDossierProps> = ({ candidate }) => {
  const reportData = generatePdfReportData(candidate);

  // Group facets for UI display
  const traitGroups = [
      { title: 'Sensibilidade Emocional', color: 'bg-indigo-500', data: [
          { l: 'Autoconfiança', v: reportData.facets.autoconfianca },
          { l: 'Temperamento', v: reportData.facets.temperamento },
          { l: 'Impulsividade', v: reportData.facets.impulsividade },
          { l: 'Vulnerabilidade', v: reportData.facets.vulnerabilidade },
      ]},
      { title: 'Amabilidade', color: 'bg-[#FF0072]', data: [ // Brand Pink
          { l: 'Julgamento', v: reportData.facets.julgamento },
          { l: 'Sensibilidade', v: reportData.facets.sensibilidade },
          { l: 'Confronto', v: reportData.facets.confronto },
          { l: 'Competição', v: reportData.facets.competicao },
      ]},
      { title: 'Extroversão', color: 'bg-[#FF7F47]', data: [ // Brand Orange
          { l: 'Desinibição', v: reportData.facets.desinibicao },
          { l: 'Sociabilidade', v: reportData.facets.sociabilidade },
          { l: 'Influência', v: reportData.facets.influencia },
          { l: 'Energia', v: reportData.facets.energia },
      ]},
      { title: 'Disciplina', color: 'bg-emerald-500', data: [
          { l: 'Ambição', v: reportData.facets.ambicao },
          { l: 'Autodisciplina', v: reportData.facets.autodisciplina },
          { l: 'Planejamento', v: reportData.facets.planejado },
          { l: 'Perfeccionismo', v: reportData.facets.perfeccionismo },
      ]},
      { title: 'Abertura ao Novo', color: 'bg-blue-500', data: [
          { l: 'Imaginação', v: reportData.facets.imaginacao },
          { l: 'Intelecto', v: reportData.facets.abertura },
          { l: 'Regulação', v: reportData.facets.regulacao },
          { l: 'Praticidade', v: reportData.facets.praticidade },
      ]},
  ];

  return (
    <div className="p-8 space-y-12">
        
        {/* HEADER */}
        <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Dossiê Comportamental</h2>
            <p className="text-slate-500 font-medium">Análise de Profundidade • Inteligência Artificial</p>
        </div>

        {/* 1. ARCHETYPE & DNA */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#FF7F47] to-[#FF0072]"></div>
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-slate-100 rounded-2xl text-slate-700">
                    <BrainCircuit size={32} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Arquétipo Dominante</p>
                    <h3 className="text-2xl font-black text-slate-800">{reportData.identity.archetype}</h3>
                </div>
            </div>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line text-lg font-medium">
                {reportData.identity.narrative}
            </p>
        </div>

        {/* 2. FACETS GRID */}
        <div>
            <div className="flex items-center gap-3 mb-6">
                 <Activity className="text-blue-500" />
                 <h3 className="text-xl font-bold text-slate-800">Raio-X Psicométrico</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {traitGroups.map((group) => (
                    <div key={group.title} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-4">
                            <div className={`w-2 h-2 rounded-full ${group.color}`}></div>
                            <h4 className="font-bold text-slate-700 text-sm uppercase">{group.title}</h4>
                        </div>
                        <div className="space-y-4">
                            {group.data.map((trait) => (
                                <div key={trait.l}>
                                    <div className="flex justify-between text-xs font-bold mb-1">
                                        <span className="text-slate-500">{trait.l}</span>
                                        <span className="text-slate-800">{trait.v}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${group.color} opacity-80`} 
                                            style={{ width: `${trait.v}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* 3. SYNTHESIS */}
        <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200">
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                <Zap className="text-yellow-500" /> Síntese e Interpretação
            </h3>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                {reportData.synthesis.text}
            </p>
        </div>

        {/* 4. MANAGER MANUAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                <h4 className="font-black text-green-800 mb-4 flex items-center gap-2 uppercase tracking-wide text-sm">
                    <Award size={18} /> Onde ele é Imbatível
                </h4>
                <p className="text-green-900 text-sm leading-relaxed whitespace-pre-line">
                    {reportData.managerManual.potency}
                </p>
            </div>

            <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100">
                <h4 className="font-black text-orange-800 mb-4 flex items-center gap-2 uppercase tracking-wide text-sm">
                    <ShieldAlert size={18} /> Pontos de Risco
                </h4>
                <p className="text-orange-900 text-sm leading-relaxed whitespace-pre-line">
                    {reportData.managerManual.risks}
                </p>
            </div>
            
            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 lg:col-span-2">
                 <h4 className="font-black text-indigo-800 mb-4 flex items-center gap-2 uppercase tracking-wide text-sm">
                    <Target size={18} /> Guia de Gestão
                </h4>
                <p className="text-indigo-900 text-sm leading-relaxed whitespace-pre-line">
                    {reportData.managerManual.management}
                </p>
            </div>
        </div>

        {/* 5. CHALLENGE SUBMISSION */}
        {candidate.challengeSubmission && (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-red-500 to-orange-500"></div>
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-red-50 rounded-2xl text-red-600">
                        <Mic size={28} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Desafio Prático</p>
                        <h3 className="text-xl font-black text-slate-800">Simulação de Objeção</h3>
                    </div>
                    {candidate.challengeSubmission.objectionCategory && (
                        <span className="ml-auto px-3 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-full border border-red-100">
                            {candidate.challengeSubmission.objectionCategory}
                        </span>
                    )}
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-6">
                    <div className="flex items-start gap-3">
                        <MessageSquare size={18} className="text-slate-400 shrink-0 mt-1" />
                        <div>
                            <p className="text-xs font-bold text-slate-400 mb-1 uppercase">Objeção Apresentada:</p>
                            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                                "{candidate.challengeSubmission.challengeText}"
                            </p>
                        </div>
                    </div>
                </div>

                {candidate.challengeSubmission.audioUrl && (
                    <div className="mb-6">
                        <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Resposta em Áudio ({candidate.challengeSubmission.durationSeconds}s)</p>
                        <audio controls src={candidate.challengeSubmission.audioUrl} className="w-full h-12 rounded-xl" />
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    {candidate.challengeSubmission.selfEvaluation != null && candidate.challengeSubmission.selfEvaluation > 0 && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Autoavaliação</p>
                            <div className="flex items-center justify-center gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <Star
                                        key={i}
                                        size={16}
                                        className={i <= (candidate.challengeSubmission?.selfEvaluation || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-slate-200'}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                {candidate.challengeSubmission.selfEvaluation === 1 ? 'Fraca' : candidate.challengeSubmission.selfEvaluation === 2 ? 'Regular' : candidate.challengeSubmission.selfEvaluation === 3 ? 'Boa' : candidate.challengeSubmission.selfEvaluation === 4 ? 'Ótima' : 'Excelente'}
                            </p>
                        </div>
                    )}
                    {candidate.challengeSubmission.confidenceScore != null && candidate.challengeSubmission.confidenceScore > 0 && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Confiança</p>
                            <div className="flex items-center justify-center gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <Star
                                        key={i}
                                        size={16}
                                        className={i <= (candidate.challengeSubmission?.confidenceScore || 0) ? 'text-indigo-500 fill-indigo-500' : 'text-slate-200'}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                {candidate.challengeSubmission.confidenceScore === 1 ? 'Inseguro' : candidate.challengeSubmission.confidenceScore === 2 ? 'Pouco' : candidate.challengeSubmission.confidenceScore === 3 ? 'Neutro' : candidate.challengeSubmission.confidenceScore === 4 ? 'Confiante' : 'Muito Confiante'}
                            </p>
                        </div>
                    )}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Duração</p>
                        <p className="text-2xl font-black text-slate-700">{candidate.challengeSubmission.durationSeconds}s</p>
                        <p className="text-xs text-slate-500 mt-1">de 90s disponíveis</p>
                    </div>
                </div>

                {candidate.challengeSubmission.strategyNotes && (
                    <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                        <p className="text-xs font-bold text-blue-600 uppercase mb-2">Estratégia Declarada pelo Candidato:</p>
                        <p className="text-sm text-blue-900 leading-relaxed italic">
                            "{candidate.challengeSubmission.strategyNotes}"
                        </p>
                    </div>
                )}
            </div>
        )}

        {/* 6. ARENA DE DECISÃO */}
        {candidate.arenaSubmission && (
            <div className="relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF7F47]/10 to-[#FF0072]/10 rounded-[28px]"></div>
                <div className="relative bg-white rounded-3xl p-8 border border-slate-200 shadow-sm overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#FF7F47] to-[#FF0072]"></div>
                    
                    {/* Header */}
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-slate-900 rounded-2xl">
                            <Swords size={28} className="text-[#FF7F47]" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#FF0072] uppercase tracking-widest">Arena de Decisão</p>
                            <h3 className="text-xl font-black text-slate-800">Simulação Tática</h3>
                        </div>
                        <div className="ml-auto text-right">
                            <p className="text-xs font-bold text-slate-400 uppercase">Score</p>
                            <p className="text-2xl font-black text-slate-800">
                                {candidate.arenaSubmission.totalScore}
                                <span className="text-sm text-slate-400">/{candidate.arenaSubmission.maxScore}</span>
                            </p>
                        </div>
                    </div>

                    {/* Score Bar */}
                    <div className="mb-6">
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-[#FF7F47] to-[#FF0072] rounded-full"
                                style={{ width: `${(candidate.arenaSubmission.totalScore / candidate.arenaSubmission.maxScore) * 100}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                            <span className="text-[10px] font-bold text-slate-400">0</span>
                            <span className="text-[10px] font-bold text-slate-400">
                                {Math.round((candidate.arenaSubmission.totalScore / candidate.arenaSubmission.maxScore) * 100)}% de acerto
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">{candidate.arenaSubmission.maxScore}</span>
                        </div>
                    </div>

                    {/* Per-Scenario Results */}
                    <div className="space-y-3 mb-6">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Desempenho por Cenário</p>
                        {candidate.arenaSubmission.responses.map((response, idx) => (
                            <div key={response.scenarioId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    response.tier === 'elite' ? 'bg-emerald-100 text-emerald-600' : response.tier === 'intermediate' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                                }`}>
                                    {response.tier === 'elite' ? <Trophy size={16} /> : response.tier === 'intermediate' ? <Shield size={16} /> : <AlertTriangle size={16} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-700 truncate">{response.scenarioTitle}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{response.selectedOptionText}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                                    response.tier === 'elite' ? 'bg-emerald-100 text-emerald-700' : response.tier === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                }`}>
                                    {response.tier === 'elite' ? 'Elite' : response.tier === 'intermediate' ? 'Bom' : 'Básico'}
                                </span>
                                <span className="text-sm font-black text-slate-700 w-6 text-right">+{response.score}</span>
                            </div>
                        ))}
                    </div>

                    {/* AI Cross-Reference Feedback */}
                    <div className="bg-slate-900 rounded-2xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-4">
                            <BrainCircuit size={18} className="text-[#FF7F47]" />
                            <p className="text-xs font-black text-[#FF7F47] uppercase tracking-widest">Inteligência Cruzada • Big Five vs Arena</p>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                            {generateArenaFeedback(candidate, candidate.arenaSubmission)}
                        </p>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};
