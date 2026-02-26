import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Job, Candidate, Application, ApplicationStatus, MatchResult } from '../types';
import { calculateMatch as calculateMatchScore } from '../services/matchLogic';
import { JobCard } from './JobCard';
import { AddJobForm } from './AddJobForm';
import { Modal } from './Modal';
import { KanbanBoard } from './KanbanBoard';
import { CandidateCard } from './CandidateCard';
import { JobDetailView } from './JobDetailView';
import { TalentMatchView } from './TalentMatchView';
import { generateTacticalMandateFromGemini } from '../services/geminiService';
import {
  Briefcase,
  Plus,
  Search,
  ChevronLeft,
  Building2,
  Users,
  BarChart3,
  Flame,
  LogOut,
  Eye,
  LayoutGrid,
  Kanban,
  Sparkles,
} from 'lucide-react';

interface CompanyDashboardProps {
  authUser: any;
  authToken: string;
  onLogout: () => void;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ authUser, authToken, onLogout }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [jobViewMode, setJobViewMode] = useState<'details' | 'pipeline' | 'matches'>('details');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddJobModalOpen, setIsAddJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | undefined>();
  const [isGeneratingMandate, setIsGeneratingMandate] = useState(false);
  const [candidateDetail, setCandidateDetail] = useState<{ candidate: Candidate, match?: MatchResult, status?: ApplicationStatus } | null>(null);

  const authHeaders = useMemo(() => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) h['Authorization'] = `Bearer ${authToken}`;
    return h;
  }, [authToken]);

  const loadData = useCallback(async () => {
    try {
      const headers = { 'Authorization': `Bearer ${authToken}` };
      const [jobsRes, candidatesRes, appsRes] = await Promise.all([
        fetch('/api/jobs', { headers }),
        fetch('/api/candidates', { headers }),
        fetch('/api/applications', { headers }),
      ]);
      if (jobsRes.ok) setJobs(await jobsRes.json());
      if (candidatesRes.ok) setCandidates(await candidatesRes.json());
      if (appsRes.ok) setApplications(await appsRes.json());
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [authToken]);

  useEffect(() => { loadData(); }, [loadData]);

  const selectedJob = jobs.find(j => j.id === selectedJobId);

  const jobCandidates = useMemo(() => {
    if (!selectedJob) return [];
    const jobApps = applications.filter(a => a.jobId === selectedJobId);
    return jobApps.map(app => {
      const candidate = candidates.find(c => c.id === app.candidateId);
      if (!candidate) return null;
      const match = calculateMatchScore(candidate, selectedJob);
      return { candidate, match, status: app.status as ApplicationStatus };
    }).filter(Boolean) as { candidate: Candidate; match: MatchResult; status: ApplicationStatus }[];
  }, [selectedJob, applications, candidates, selectedJobId]);

  const filteredJobs = useMemo(() => {
    if (!searchQuery) return jobs;
    const q = searchQuery.toLowerCase();
    return jobs.filter(j => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q));
  }, [jobs, searchQuery]);

  const matchedCandidates = useMemo(() => {
    if (!selectedJob) return [];
    return candidates.map(c => ({ candidate: c, match: calculateMatchScore(c, selectedJob) }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [selectedJob, candidates]);

  const handleMoveCandidate = async (candidateId: string, newStatus: ApplicationStatus) => {
    if (!selectedJobId) return;
    setApplications(prev => prev.map(app => (app.candidateId === candidateId && app.jobId === selectedJobId) ? { ...app, status: newStatus } : app));
    try {
      await fetch(`/api/applications/${selectedJobId}/${candidateId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  const handleSaveJob = async (jobData: any) => {
    const jobId = editingJob ? editingJob.id : `j${Date.now()}`;
    setIsGeneratingMandate(true);
    const processedJob = { ...jobData, id: jobId, active: true, postedAt: jobData.postedAt || new Date().toISOString() };

    try {
      if (editingJob) {
        const res = await fetch(`/api/jobs/${jobId}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify(processedJob) });
        const saved = await res.json();
        setJobs(prev => prev.map(j => j.id === jobId ? saved : j));
      } else {
        const res = await fetch('/api/jobs', { method: 'POST', headers: authHeaders, body: JSON.stringify(processedJob) });
        const saved = await res.json();
        setJobs(prev => [saved, ...prev]);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }

    setIsAddJobModalOpen(false);
    setEditingJob(undefined);
    setSelectedJobId(jobId);
    setJobViewMode('details');

    try {
      const mandate = await generateTacticalMandateFromGemini(processedJob, authToken || undefined);
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, tacticalMandate: mandate } : j));
      await fetch(`/api/jobs/${jobId}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ ...processedJob, tacticalMandate: mandate }) });
    } catch (error) {
      console.error('Failed to generate tactical mandate:', error);
    } finally {
      setIsGeneratingMandate(false);
    }
  };

  const handleAddToPipeline = async (candidateId: string) => {
    if (!selectedJobId) return;
    const exists = applications.find(app => app.jobId === selectedJobId && app.candidateId === candidateId);
    if (exists) { alert("Candidato já está no pipeline desta vaga."); return; }
    const newApp = { jobId: selectedJobId, candidateId, status: 'top_talent', appliedAt: new Date().toISOString().split('T')[0] };
    setApplications(prev => [...prev, newApp]);
    try {
      await fetch('/api/applications', { method: 'POST', headers: authHeaders, body: JSON.stringify(newApp) });
    } catch (error) {
      console.error('Error creating application:', error);
    }
  };

  const formatDate = (dateString: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dateString));

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center font-bold text-white text-2xl mx-auto mb-4 animate-pulse">D</div>
          <p className="text-slate-500 text-sm">Carregando painel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans text-brand-dark bg-mesh">
      <aside className="w-20 lg:w-64 bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-950 text-white flex flex-col shadow-2xl z-20 shrink-0">
        <div className="p-4 lg:p-5 flex items-center gap-3 border-b border-white/5">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-orange-500/20 shrink-0">
            <Flame size={20} />
          </div>
          <div className="hidden lg:block min-w-0">
            <h1 className="text-lg font-black tracking-tight leading-none">Deu<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7F47] to-[#FF0072]">Match</span></h1>
            <p className="text-[9px] text-white/30 font-bold uppercase tracking-[0.2em]">Painel Empresa</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <button
            onClick={() => { setSelectedJobId(null); setSearchQuery(''); }}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all ${
              !selectedJobId ? 'bg-indigo-500/20 text-indigo-300' : 'text-white/40 hover:text-white/80 hover:bg-white/5'
            }`}
          >
            <Briefcase size={20} className="shrink-0" />
            <span className="hidden lg:block">Minhas Vagas</span>
          </button>
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <img src={authUser.avatarUrl} alt="" className="w-9 h-9 rounded-xl border border-white/10 shrink-0" />
            <div className="hidden lg:block min-w-0 flex-1">
              <p className="text-xs font-bold text-white/80 truncate">{authUser.companyName || authUser.name}</p>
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
          {selectedJobId && (
            <button onClick={() => setSelectedJobId(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
              <ChevronLeft size={20} />
            </button>
          )}
          <h2 className="text-lg font-black text-slate-800">
            {selectedJobId ? selectedJob?.title || 'Vaga' : 'Minhas Vagas'}
          </h2>
          <div className="flex-1" />
          {!selectedJobId && (
            <>
              <div className="relative w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar vagas..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300"
                />
              </div>
              <button
                onClick={() => { setEditingJob(undefined); setIsAddJobModalOpen(true); }}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all active:scale-[0.98]"
              >
                <Plus size={18} /> <span className="hidden sm:inline">Nova Vaga</span>
              </button>
            </>
          )}
          {selectedJobId && (
            <div className="flex items-center bg-slate-100 rounded-xl p-1">
              {[
                { key: 'details', label: 'Detalhes', icon: Eye },
                { key: 'pipeline', label: 'Pipeline', icon: Kanban },
                { key: 'matches', label: 'Matches', icon: Sparkles },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setJobViewMode(tab.key as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    jobViewMode === tab.key ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <tab.icon size={14} /> <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {!selectedJobId ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredJobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  candidateCount={applications.filter(a => a.jobId === job.id).length}
                  onSelect={() => { setSelectedJobId(job.id); setJobViewMode('details'); }}
                  formatDate={formatDate}
                />
              ))}
              {filteredJobs.length === 0 && (
                <div className="col-span-full text-center py-20">
                  <Building2 size={48} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-400 font-medium">Nenhuma vaga encontrada.</p>
                  <p className="text-sm text-slate-300 mt-1">Crie sua primeira vaga para começar!</p>
                </div>
              )}
            </div>
          ) : jobViewMode === 'details' && selectedJob ? (
            <JobDetailView
              job={selectedJob}
              onEdit={() => { setEditingJob(selectedJob); setIsAddJobModalOpen(true); }}
              onViewPipeline={() => setJobViewMode('pipeline')}
              isGeneratingMandate={isGeneratingMandate}
            />
          ) : jobViewMode === 'pipeline' && selectedJob ? (
            <KanbanBoard
              candidates={jobCandidates}
              onMoveCandidate={handleMoveCandidate}
              onViewCandidate={(c, m, s) => setCandidateDetail({ candidate: c, match: m, status: s })}
            />
          ) : jobViewMode === 'matches' && selectedJob ? (
            <TalentMatchView
              job={selectedJob}
              rankedCandidates={matchedCandidates}
              applications={applications}
              onAddToPipeline={handleAddToPipeline}
              onViewCandidate={(c, m) => setCandidateDetail({ candidate: c, match: m })}
            />
          ) : null}
        </div>
      </main>

      <Modal isOpen={isAddJobModalOpen} onClose={() => { setIsAddJobModalOpen(false); setEditingJob(undefined); }}>
        <AddJobForm onSave={handleSaveJob} onCancel={() => { setIsAddJobModalOpen(false); setEditingJob(undefined); }} initialData={editingJob} />
      </Modal>

      {candidateDetail && (
        <Modal isOpen onClose={() => setCandidateDetail(null)}>
          <CandidateCard
            candidate={candidateDetail.candidate}
            variant="detail"
            matchResult={candidateDetail.match}
            status={candidateDetail.status}
            onClose={() => setCandidateDetail(null)}
          />
        </Modal>
      )}
    </div>
  );
};
