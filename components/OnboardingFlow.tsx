
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  User, MapPin, DollarSign, Upload, Linkedin, 
  ArrowRight, CheckCircle, BrainCircuit, Briefcase, 
  FileText, ChevronRight, ChevronLeft, Send,
  Mic, Square, Play, Pause, AlertTriangle, RefreshCw,
  Swords, Shield, Target, Trophy, Zap, Crown
} from 'lucide-react';
import { fetchStates, fetchCities, State } from '../services/locations';
import { getRandomChallenge } from '../services/roleChallenges';
import { getArenaBank, ArenaScenario, ArenaOption, ArenaBank } from '../services/arenaScenarios';
import { BigFiveProfile, ArenaResponse, ArenaSubmission } from '../types';

// --- QUESTIONS DATABASE CONFIGURATION ---
// Total: 30 Questions to fit 5 pages of 6.
// Logic includes:
// 1. Inverted items (e.g., "I am lazy" -> Low Conscientiousness)
// 2. Control items (Social Desirability / Lie Scale)

type TraitType = 'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'stability' | 'control';

interface QuestionConfig {
  text: string;
  trait: TraitType;
  isInverted?: boolean;
}

const PSYCHOMETRIC_QUESTIONS: QuestionConfig[] = [
  // Page 1
  { text: "Busco constantemente novas ferramentas e métodos para vender melhor.", trait: 'openness' },
  { text: "Sigo o processo de vendas (cadência) à risca, sem pular etapas.", trait: 'conscientiousness' },
  { text: "Geralmente inicio conversas com pessoas desconhecidas.", trait: 'extraversion' },
  { text: "Tenho pouca paciência com clientes indecisos.", trait: 'agreeableness', isInverted: true }, // Inverted
  { text: "Fico estressado facilmente com metas agressivas.", trait: 'stability', isInverted: true }, // Inverted
  { text: "Nunca senti inveja de ninguém em toda minha vida.", trait: 'control' }, // Trap: Lie Scale

  // Page 2
  { text: "Prefiro tarefas rotineiras a ter que aprender algo novo todo dia.", trait: 'openness', isInverted: true }, // Inverted
  { text: "Mantenho meu CRM impecavelmente atualizado todos os dias.", trait: 'conscientiousness' },
  { text: "Sinto-me energizado após passar o dia falando com clientes.", trait: 'extraversion' },
  { text: "Preocupo-me genuinamente com o problema do cliente, não só com a comissão.", trait: 'agreeableness' },
  { text: "Consigo manter a calma mesmo quando o cliente é agressivo.", trait: 'stability' },
  { text: "Sempre cumpri 100% das promessas que fiz, sem exceção.", trait: 'control' }, // Trap: Lie Scale

  // Page 3
  { text: "Gosto de testar abordagens diferentes, mesmo que as atuais funcionem.", trait: 'openness' },
  { text: "Deixo as coisas para a última hora com frequência.", trait: 'conscientiousness', isInverted: true }, // Inverted
  { text: "Sou uma pessoa reservada e quieta.", trait: 'extraversion', isInverted: true }, // Inverted
  { text: "Evito conflitos desnecessários com clientes, buscando o ganha-ganha.", trait: 'agreeableness' },
  { text: "Raramente levo problemas do trabalho para o lado pessoal.", trait: 'stability' },
  { text: "Nunca falei mal de ninguém pelas costas.", trait: 'control' }, // Trap: Lie Scale

  // Page 4
  { text: "Tenho dificuldade para entender tecnologias complexas.", trait: 'openness', isInverted: true }, // Inverted
  { text: "Defino metas pessoais acima das metas da empresa.", trait: 'conscientiousness' },
  { text: "Gosto de ser o centro das atenções em apresentações.", trait: 'extraversion' },
  { text: "Desconfio das intenções das pessoas inicialmente.", trait: 'agreeableness', isInverted: true }, // Inverted
  { text: "Meu humor oscila bastante durante o dia.", trait: 'stability', isInverted: true }, // Inverted
  { text: "Sempre sei exatamente o que dizer em qualquer situação.", trait: 'control' }, // Trap: Lie Scale

  // Page 5
  { text: "Vejo objeções de clientes como oportunidades criativas.", trait: 'openness' },
  { text: "Planejo meu dia de trabalho com antecedência.", trait: 'conscientiousness' },
  { text: "Prefiro trabalhar sozinho a trabalhar em equipe.", trait: 'extraversion', isInverted: true }, // Inverted
  { text: "Colegas costumam me procurar para pedir ajuda ou conselhos.", trait: 'agreeableness' },
  { text: "Não me abalo emocionalmente com um 'não' agressivo.", trait: 'stability' },
  { text: "Nunca adiei uma tarefa que precisava fazer.", trait: 'control' } // Trap: Lie Scale
];

interface OnboardingFlowProps {
  onCandidateSubmit: (data: any, scores: BigFiveProfile, challengeData: any, arenaData?: ArenaSubmission) => void;
  onExitPublicMode?: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onCandidateSubmit, onExitPublicMode }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  
  // --- STEP 1 STATE ---
  const [formData, setFormData] = useState({
    fullName: '',
    whatsapp: '',
    role: '',
    linkedin: '',
    salaryExpectation: '',
    locationState: '',
    locationCity: '',
    pitch: '',
    fileName: ''
  });
  
  // Locations Data
  const [statesList, setStatesList] = useState<State[]>([]);
  const [citiesList, setCitiesList] = useState<string[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // --- STEP 2 STATE ---
  const [answers, setAnswers] = useState<number[]>(new Array(30).fill(0));
  const [currentQuestionBlock, setCurrentQuestionBlock] = useState(0);

  // --- STEP 3 STATE (CHALLENGE) ---
  const [activeChallenge, setActiveChallenge] = useState<string>('');
  const [challengeCategory, setChallengeCategory] = useState<string>('');
  const [challengePhase, setChallengePhase] = useState<'intro' | 'reading' | 'recording' | 'review'>('intro');
  const [readingCountdown, setReadingCountdown] = useState(15);
  const [timeLeft, setTimeLeft] = useState(90);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioDataUrl, setAudioDataUrl] = useState<string>('');
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [selfEvaluation, setSelfEvaluation] = useState(0);
  const [strategyNotes, setStrategyNotes] = useState('');
  
  // --- STEP 3 STATE (ARENA) ---
  const [arenaBank, setArenaBank] = useState<ArenaBank | null>(null);
  const [arenaCurrentIndex, setArenaCurrentIndex] = useState(0);
  const [arenaResponses, setArenaResponses] = useState<ArenaResponse[]>([]);
  const [arenaSelectedOption, setArenaSelectedOption] = useState<string | null>(null);
  const [arenaShowResult, setArenaShowResult] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const readingTimerRef = useRef<any>(null);

  // --- EFFECTS ---
  
  // Load States on Mount
  useEffect(() => {
    const loadStates = async () => {
      const states = await fetchStates();
      setStatesList(states);
    };
    loadStates();
  }, []);

  // Load Cities when State changes
  useEffect(() => {
    const loadCities = async () => {
      if (formData.locationState) {
        setIsLoadingCities(true);
        const cities = await fetchCities(formData.locationState);
        setCitiesList(cities);
        setFormData(prev => ({ ...prev, locationCity: '' })); // Reset city
        setIsLoadingCities(false);
      } else {
        setCitiesList([]);
      }
    };
    loadCities();
  }, [formData.locationState]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (readingTimerRef.current) clearInterval(readingTimerRef.current);
    };
  }, []);

  // --- HANDLERS ---

  const handlePhoneMask = (val: string) => {
    return val.replace(/\D/g, '')
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d)(\d{4})$/, '$1-$2');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'whatsapp') {
      setFormData(prev => ({ ...prev, [name]: handlePhoneMask(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, fileName: e.target.files![0].name }));
    }
  };

  const handleLikertChange = (questionIndex: number, value: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = value;
    setAnswers(newAnswers);
  };

  // --- SCORE CALCULATION LOGIC ---
  const calculateResults = () => {
    const traits: Record<TraitType, number[]> = {
      openness: [],
      conscientiousness: [],
      extraversion: [],
      agreeableness: [],
      stability: [],
      control: []
    };

    // Iterate through all answers and distribute to traits
    PSYCHOMETRIC_QUESTIONS.forEach((config, idx) => {
      let score = answers[idx];
      
      // Handle Inverted Questions (5 becomes 1, 1 becomes 5)
      if (config.isInverted) {
        score = 6 - score;
      }
      
      traits[config.trait].push(score);
    });

    // Helper to calc average percentage
    const calcAvg = (scores: number[]) => {
      if (scores.length === 0) return 50;
      const sum = scores.reduce((a, b) => a + b, 0);
      const maxPossible = scores.length * 5;
      const minPossible = scores.length * 1;
      // Normalizing to 0-100 scale
      return Math.round(((sum - minPossible) / (maxPossible - minPossible)) * 100);
    };

    const bigFiveScores: BigFiveProfile = {
      openness: calcAvg(traits.openness),
      conscientiousness: calcAvg(traits.conscientiousness),
      extraversion: calcAvg(traits.extraversion),
      agreeableness: calcAvg(traits.agreeableness),
      stability: calcAvg(traits.stability)
    };

    // Calculate Sincerity Score (Based on "Control" questions)
    // Control questions are "Traps". 
    // E.g., "I never lie". If user answers 5 (Agree Strongly), they are lying/exaggerating.
    // So for Control questions, a High Score = LOW Sincerity.
    // We invert the control scores to get "Sincerity".
    const rawControlScore = calcAvg(traits.control); 
    const sincerityScore = 100 - rawControlScore; 

    return { bigFiveScores, sincerityScore };
  };

  const goToStep3 = () => {
    if (answers.some(a => a === 0)) {
      alert("Por favor, responda todas as perguntas antes de finalizar.");
      return;
    }
    const bank = getArenaBank(formData.role || 'SDR');
    setArenaBank(bank);
    setArenaCurrentIndex(0);
    setArenaResponses([]);
    setArenaSelectedOption(null);
    setArenaShowResult(false);
    setStep(3);
  };

  const goToStep4 = () => {
    const challenge = getRandomChallenge(formData.role || 'SDR');
    setActiveChallenge(challenge.text);
    setChallengeCategory(challenge.category);
    setChallengePhase('intro');
    setStep(4);
  };

  const handleArenaSelect = (option: ArenaOption, scenario: ArenaScenario) => {
    setArenaSelectedOption(option.id);
  };

  const handleArenaConfirm = (scenario: ArenaScenario) => {
    if (!arenaSelectedOption || !arenaBank) return;
    const selectedOpt = scenario.options.find(o => o.id === arenaSelectedOption);
    if (!selectedOpt) return;

    const response: ArenaResponse = {
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      selectedOptionId: selectedOpt.id,
      selectedOptionText: selectedOpt.text,
      tier: selectedOpt.tier,
      score: selectedOpt.score,
    };

    const newResponses = [...arenaResponses, response];
    setArenaResponses(newResponses);
    setArenaShowResult(true);

    setTimeout(() => {
      setArenaShowResult(false);
      setArenaSelectedOption(null);
      if (arenaCurrentIndex < arenaBank.scenarios.length - 1) {
        setArenaCurrentIndex(prev => prev + 1);
      } else {
        goToStep4();
      }
    }, 1500);
  };

  // --- AUDIO & TIMER LOGIC ---

  const startReadingPhase = () => {
    setChallengePhase('reading');
    setReadingCountdown(15);
    readingTimerRef.current = setInterval(() => {
      setReadingCountdown(prev => {
        if (prev <= 1) {
          if (readingTimerRef.current) clearInterval(readingTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        setChallengePhase('recording');
        audioChunksRef.current = [];
        setTimeLeft(90);

        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
          ? 'audio/webm;codecs=opus' 
          : MediaRecorder.isTypeSupported('audio/webm') 
            ? 'audio/webm' 
            : 'audio/mp4';

        const recorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = recorder;
        
        recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        recorder.onstop = () => {
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            
            if (streamRef.current) {
              streamRef.current.getTracks().forEach(track => track.stop());
              streamRef.current = null;
            }

            const chunks = audioChunksRef.current;
            if (chunks.length === 0) {
              console.error('No audio data collected');
              alert('Não foi possível capturar o áudio. Tente novamente.');
              setChallengePhase('reading');
              setReadingCountdown(0);
              return;
            }

            const blob = new Blob(chunks, { type: mimeType });
            setAudioBlob(blob);

            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              if (result && result.length > 50) {
                setAudioDataUrl(result);
                setChallengePhase('review');
              } else {
                console.error('Base64 conversion produced empty result');
                alert('Erro ao processar o áudio. Tente gravar novamente.');
                setChallengePhase('reading');
                setReadingCountdown(0);
              }
            };
            reader.onerror = () => {
              console.error('FileReader error:', reader.error);
              alert('Erro ao processar o áudio. Tente gravar novamente.');
              setChallengePhase('reading');
              setReadingCountdown(0);
            };
            reader.readAsDataURL(blob);
        };

        recorder.onerror = (event: any) => {
            console.error('MediaRecorder error:', event.error);
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            alert('Erro na gravação. Tente novamente.');
            setChallengePhase('reading');
            setReadingCountdown(0);
        };

        recorder.start(1000);
        setIsRecording(true);

        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              stopRecording();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

    } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Precisamos do seu microfone para o desafio. Verifique as permissões do navegador.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
  };

  const retryRecording = () => {
    setAudioBlob(null);
    setAudioDataUrl('');
    setTimeLeft(90);
    setConfidenceScore(0);
    setSelfEvaluation(0);
    setStrategyNotes('');
    setChallengePhase('reading');
    setReadingCountdown(0);
  };

  const finishAll = () => {
    const { bigFiveScores, sincerityScore } = calculateResults();
    
    const challengeData = {
        challengeText: activeChallenge,
        audioUrl: audioDataUrl,
        durationSeconds: 90 - timeLeft,
        sincerityScore,
        confidenceScore,
        selfEvaluation,
        strategyNotes,
        objectionCategory: challengeCategory,
    };

    const arenaData: ArenaSubmission | undefined = arenaResponses.length > 0 ? {
      roleCategory: arenaBank?.category || 'SDR_HUNTER',
      responses: arenaResponses,
      totalScore: arenaResponses.reduce((sum, r) => sum + r.score, 0),
      maxScore: arenaResponses.length * 3,
      completedAt: new Date().toISOString(),
    } : undefined;
    
    onCandidateSubmit(formData, bigFiveScores, challengeData, arenaData);
    setStep(5);
  };

  // --- RENDERERS ---

  const renderStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-brand-dark">Vamos construir seu Perfil</h2>
        <p className="text-slate-500">Primeiro, conte-nos sobre sua trajetória e ambições.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Nome Completo</label>
              <div className="relative">
                 <User className="absolute left-3 top-3 text-slate-400" size={18} />
                 <input 
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 outline-none font-semibold text-slate-800"
                    placeholder="Seu nome"
                 />
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">WhatsApp</label>
              <div className="relative">
                 <div className="absolute left-3 top-3 text-green-500 font-bold text-xs bg-green-100 px-1 rounded">WA</div>
                 <input 
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary outline-none text-slate-800"
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                 />
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Área de Atuação</label>
              <div className="relative">
                 <Briefcase className="absolute left-3 top-3 text-slate-400" size={18} />
                 <select 
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary outline-none text-slate-800 appearance-none"
                 >
                    <option value="">Selecione...</option>
                    <option value="SDR">SDR (Pré-vendas)</option>
                    <option value="BDR">BDR (Outbound)</option>
                    <option value="Closer">Closer / Executivo de Contas</option>
                    <option value="CS">Customer Success</option>
                    <option value="Sales Ops">Sales Ops</option>
                    <option value="Manager">Gestão de Vendas</option>
                 </select>
              </div>
           </div>
           
           {/* LOCATION SELECTORS */}
           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Localização</label>
              <div className="grid grid-cols-3 gap-2">
                 <select 
                    name="locationState"
                    value={formData.locationState}
                    onChange={handleInputChange}
                    className="col-span-1 px-2 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                 >
                    <option value="">UF</option>
                    {statesList.map(s => <option key={s.id} value={s.sigla}>{s.sigla}</option>)}
                 </select>
                 <select 
                    name="locationCity"
                    value={formData.locationCity}
                    onChange={handleInputChange}
                    disabled={!formData.locationState || isLoadingCities}
                    className="col-span-2 px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm disabled:bg-slate-100"
                 >
                    <option value="">{isLoadingCities ? 'Carregando...' : 'Cidade'}</option>
                    {citiesList.map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
              </div>
           </div>
        </div>

        <div className="space-y-4">
           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">LinkedIn</label>
              <div className="relative">
                 <Linkedin className="absolute left-3 top-3 text-blue-600" size={18} />
                 <input 
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary outline-none text-slate-800"
                    placeholder="linkedin.com/in/voce"
                 />
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Remuneração Atual/Média (R$)</label>
              <div className="relative">
                 <DollarSign className="absolute left-3 top-3 text-slate-400" size={18} />
                 <input 
                    type="number"
                    name="salaryExpectation"
                    value={formData.salaryExpectation}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary outline-none text-slate-800"
                    placeholder="Salário Fixo + Comissão"
                 />
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Currículo (PDF/DOC)</label>
              <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors group cursor-pointer">
                 <input type="file" onChange={handleFileUpload} accept=".pdf,.doc,.docx" className="absolute inset-0 opacity-0 cursor-pointer" />
                 <Upload className="mx-auto text-slate-400 group-hover:text-brand-primary mb-2 transition-colors" />
                 <p className="text-sm font-bold text-slate-600">{formData.fileName || "Arraste ou clique para enviar"}</p>
                 {formData.fileName && <p className="text-xs text-green-600 font-bold mt-1">Arquivo selecionado!</p>}
              </div>
           </div>
        </div>
      </div>

      <div className="mt-4">
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">Seu Pitch (Opcional)</label>
          <div className="relative">
              <FileText className="absolute left-3 top-3 text-slate-400" size={18} />
              <textarea 
                name="pitch"
                value={formData.pitch}
                onChange={handleInputChange}
                rows={3}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-brand-primary outline-none resize-none text-sm"
                placeholder="Por que você é o match perfeito para o próximo desafio? Venda seu peixe em poucas linhas."
              />
          </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end">
        <button 
           onClick={() => setStep(2)}
           disabled={!formData.fullName || !formData.role}
           className="px-8 py-4 bg-brand-gradient text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
           Ir para Teste Comportamental <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => {
    const startIndex = currentQuestionBlock * 6;
    const blockQuestions = PSYCHOMETRIC_QUESTIONS.slice(startIndex, startIndex + 6);
    const progress = Math.round(((startIndex + 6) / 30) * 100);

    return (
      <div className="animate-in fade-in slide-in-from-right-8 duration-500">
         <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-brand-dark flex items-center justify-center gap-2">
               <BrainCircuit className="text-brand-primary" /> Mapeamento Big Five
            </h2>
            <p className="text-slate-500 mt-2">
               Responda com honestidade. Perguntas de controle de sinceridade estão ativas.
            </p>
         </div>

         <div className="space-y-6">
            {blockQuestions.map((qConfig, idx) => {
               const absoluteIndex = startIndex + idx;
               return (
                  <div key={absoluteIndex} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-brand-primary/30 transition-colors">
                     <p className="font-bold text-slate-800 text-lg mb-4">
                        {absoluteIndex + 1}. {qConfig.text}
                     </p>
                     
                     <div className="flex justify-between items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:block">Discordo Totalmente</span>
                        <div className="flex gap-2 sm:gap-4">
                           {[1, 2, 3, 4, 5].map((val) => (
                              <button
                                 key={val}
                                 onClick={() => handleLikertChange(absoluteIndex, val)}
                                 className={`
                                    w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 font-bold text-lg transition-all flex items-center justify-center
                                    ${answers[absoluteIndex] === val 
                                       ? 'bg-brand-primary border-brand-primary text-white scale-110 shadow-lg' 
                                       : 'bg-white border-slate-200 text-slate-400 hover:border-brand-primary hover:text-brand-primary'}
                                 `}
                              >
                                 {val}
                              </button>
                           ))}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:block">Concordo Totalmente</span>
                     </div>
                  </div>
               );
            })}
         </div>

         <div className="mt-8 flex justify-between items-center pt-6 border-t border-slate-100">
             <button 
               onClick={() => {
                  if (currentQuestionBlock > 0) setCurrentQuestionBlock(prev => prev - 1);
                  else setStep(1);
               }}
               className="text-slate-400 hover:text-brand-dark font-bold text-sm flex items-center gap-1"
             >
                <ChevronLeft size={16} /> Voltar
             </button>

             <div className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                Progresso: {progress}%
             </div>

             {currentQuestionBlock < 4 ? (
                <button 
                   onClick={() => {
                      const blockAnswers = answers.slice(startIndex, startIndex + 6);
                      if (blockAnswers.some(a => a === 0)) {
                         alert("Responda todas as perguntas desta página para avançar.");
                         return;
                      }
                      setCurrentQuestionBlock(prev => prev + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                   }}
                   className="px-6 py-3 bg-brand-dark text-white rounded-xl font-bold hover:bg-black transition-colors flex items-center gap-2"
                >
                   Próxima Página <ChevronRight size={16} />
                </button>
             ) : (
                <button 
                   onClick={goToStep3}
                   className="px-8 py-3 bg-brand-gradient text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                   Próxima Etapa: Desafio <ArrowRight size={16} />
                </button>
             )}
         </div>
      </div>
    );
  };

  const renderStep3Arena = () => {
    if (!arenaBank) return null;
    const scenario = arenaBank.scenarios[arenaCurrentIndex];
    if (!scenario) return null;
    const progress = ((arenaCurrentIndex + 1) / arenaBank.scenarios.length) * 100;
    const missionIcons = [Swords, Shield, Target, Zap, Crown];
    const MissionIcon = missionIcons[arenaCurrentIndex % missionIcons.length];

    return (
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 max-w-2xl mx-auto">
        {/* LEVEL HEADER */}
        <div className="relative mb-8">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#FF7F47] via-[#FF0072] to-[#FF7F47] rounded-2xl blur-sm opacity-30 animate-pulse"></div>
          <div className="relative bg-slate-900 rounded-2xl p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-[#FF7F47] to-[#FF0072] rounded-xl flex items-center justify-center shadow-lg shadow-[#FF0072]/30">
                <Swords size={24} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black text-[#FF7F47] uppercase tracking-[0.3em]">Arena de Decisão</p>
                <h2 className="text-lg font-black text-white tracking-tight">LEVEL: {arenaBank.levelTitle}</h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Missão</p>
              <p className="text-2xl font-black text-white">{arenaCurrentIndex + 1}<span className="text-slate-500 text-sm">/{arenaBank.scenarios.length}</span></p>
            </div>
          </div>
        </div>

        {/* XP PROGRESS BAR */}
        <div className="mb-6">
          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            <span>Progresso da Arena</span>
            <span>{Math.round(progress)}% XP</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-[#FF7F47] to-[#FF0072] rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* MISSION CARD */}
        <div className="relative mb-6">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF7F47]/20 to-[#FF0072]/20 rounded-3xl"></div>
          <div className="relative bg-white rounded-3xl p-7 border border-slate-200 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center">
                <MissionIcon size={20} className="text-[#FF7F47]" />
              </div>
              <div>
                <p className="text-[10px] font-black text-[#FF0072] uppercase tracking-widest">Cenário {arenaCurrentIndex + 1}</p>
                <h3 className="text-base font-black text-slate-800">{scenario.title}</h3>
              </div>
            </div>
            
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {scenario.narrative}
            </p>

            <div className="flex gap-2 flex-wrap">
              {scenario.evaluates.map(trait => (
                <span key={trait} className="px-2.5 py-1 bg-slate-900 text-[#FF7F47] text-[10px] font-black rounded-lg uppercase tracking-wider">
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* RESPONSE OPTIONS */}
        <div className="space-y-3 mb-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Escolha sua Abordagem:</p>
          {scenario.options.map((option, idx) => {
            const isSelected = arenaSelectedOption === option.id;
            const labels = ['A', 'B', 'C'];
            return (
              <button
                key={option.id}
                onClick={() => !arenaShowResult && handleArenaSelect(option, scenario)}
                disabled={arenaShowResult}
                className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-300 group ${
                  arenaShowResult && isSelected
                    ? option.tier === 'elite' 
                      ? 'bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-100'
                      : option.tier === 'intermediate'
                        ? 'bg-yellow-50 border-yellow-400 shadow-lg shadow-yellow-100'
                        : 'bg-red-50 border-red-400 shadow-lg shadow-red-100'
                    : isSelected
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/30 scale-[1.02]'
                      : 'bg-white border-slate-200 hover:border-[#FF7F47]/50 hover:shadow-md hover:scale-[1.01]'
                } ${arenaShowResult ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 transition-all ${
                    arenaShowResult && isSelected
                      ? option.tier === 'elite' ? 'bg-emerald-500 text-white' : option.tier === 'intermediate' ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'
                      : isSelected
                        ? 'bg-gradient-to-br from-[#FF7F47] to-[#FF0072] text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-[#FF7F47]/10 group-hover:text-[#FF7F47]'
                  }`}>
                    {arenaShowResult && isSelected ? (
                      option.tier === 'elite' ? <Trophy size={16} /> : option.tier === 'intermediate' ? <Shield size={16} /> : <AlertTriangle size={16} />
                    ) : labels[idx]}
                  </div>
                  <p className={`text-sm leading-relaxed font-medium ${isSelected && !arenaShowResult ? 'text-white' : 'text-slate-700'}`}>
                    {option.text}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* RESULT FLASH */}
        {arenaShowResult && (
          <div className="text-center py-4 animate-in zoom-in-95 duration-300">
            {(() => {
              const selectedOpt = scenario.options.find(o => o.id === arenaSelectedOption);
              if (!selectedOpt) return null;
              return (
                <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm ${
                  selectedOpt.tier === 'elite' ? 'bg-emerald-100 text-emerald-700' : selectedOpt.tier === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                }`}>
                  {selectedOpt.tier === 'elite' ? <Trophy size={18} /> : selectedOpt.tier === 'intermediate' ? <Shield size={18} /> : <AlertTriangle size={18} />}
                  {selectedOpt.tier === 'elite' ? 'Resposta Elite! +3 XP' : selectedOpt.tier === 'intermediate' ? 'Boa Resposta! +2 XP' : 'Resposta Básica. +1 XP'}
                </div>
              );
            })()}
          </div>
        )}

        {/* CONFIRM BUTTON */}
        {arenaSelectedOption && !arenaShowResult && (
          <button
            onClick={() => handleArenaConfirm(scenario)}
            className="w-full py-4 bg-gradient-to-r from-[#FF7F47] to-[#FF0072] text-white rounded-2xl font-black text-sm shadow-xl shadow-[#FF0072]/20 hover:shadow-2xl hover:shadow-[#FF0072]/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            Confirmar Decisão <ArrowRight size={18} />
          </button>
        )}
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 max-w-2xl mx-auto">
        
        {challengePhase === 'intro' && (
            <div className="py-8 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mb-6 ring-4 ring-brand-primary/5">
                    <AlertTriangle size={40} className="text-brand-primary" />
                </div>
                <h2 className="text-3xl font-black text-brand-dark mb-3">Desafio Surpresa</h2>
                <p className="text-slate-500 mb-6 text-sm">Etapa obrigatória do processo seletivo</p>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 max-w-lg w-full text-left space-y-4 shadow-sm">
                    <h3 className="font-black text-brand-dark text-sm uppercase tracking-wide">Como funciona:</h3>
                    <div className="flex items-start gap-3">
                        <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-black text-xs shrink-0 mt-0.5">1</div>
                        <div>
                            <p className="font-bold text-slate-700 text-sm">Leitura da Objeção</p>
                            <p className="text-xs text-slate-500">Você terá <strong>15 segundos</strong> para ler e pensar na sua estratégia antes de gravar.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-black text-xs shrink-0 mt-0.5">2</div>
                        <div>
                            <p className="font-bold text-slate-700 text-sm">Gravação da Resposta</p>
                            <p className="text-xs text-slate-500">Grave sua resposta em áudio com até <strong>90 segundos</strong>. Seja direto e estratégico.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-black text-xs shrink-0 mt-0.5">3</div>
                        <div>
                            <p className="font-bold text-slate-700 text-sm">Autoavaliação</p>
                            <p className="text-xs text-slate-500">Após gravar, avalie sua performance e descreva brevemente sua estratégia.</p>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs text-slate-500 mb-8 max-w-lg w-full flex items-start gap-2">
                    <Mic className="text-brand-primary shrink-0 mt-0.5" size={14} />
                    <p>Seu navegador pedirá permissão para acessar o microfone. Essa gravação será analisada pelo recrutador como parte do seu dossiê.</p>
                </div>

                <button 
                    onClick={startReadingPhase}
                    className="px-10 py-4 bg-brand-gradient text-white text-lg rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all shadow-xl shadow-brand-primary/30 flex items-center gap-3"
                >
                    Estou Pronto <ArrowRight size={22} />
                </button>
            </div>
        )}

        {challengePhase === 'reading' && (
            <div className="py-6 w-full text-center">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Fase de Leitura</span>
                    </div>
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{challengeCategory}</span>
                </div>
                 
                <div className="bg-white p-8 rounded-3xl border-2 border-blue-100 shadow-xl mb-8 relative overflow-hidden text-left">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
                    <p className="text-xs font-bold text-blue-500 mb-3 uppercase tracking-widest">Objeção do Cliente:</p>
                    <p className="text-xl font-bold text-brand-dark leading-relaxed">
                        "{activeChallenge}"
                    </p>
                </div>

                <div className="flex flex-col items-center gap-6">
                    <div className="text-center">
                        <p className="text-xs font-bold text-slate-400 uppercase mb-2">Tempo para pensar</p>
                        <div className={`text-5xl font-black font-mono transition-colors ${readingCountdown <= 5 ? 'text-orange-500' : 'text-blue-500'}`}>
                            {readingCountdown}s
                        </div>
                    </div>
                    
                    <div className="w-full max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-blue-500 transition-all duration-1000 ease-linear rounded-full"
                            style={{ width: `${(readingCountdown / 15) * 100}%` }}
                        ></div>
                    </div>

                    <button 
                        onClick={startRecording}
                        className={`px-8 py-4 text-white rounded-2xl font-bold shadow-lg flex items-center gap-3 transition-all ${
                            readingCountdown > 0 
                                ? 'bg-slate-300 cursor-default' 
                                : 'bg-brand-gradient hover:scale-105 active:scale-95 shadow-brand-primary/30 animate-bounce'
                        }`}
                        disabled={readingCountdown > 0}
                    >
                        <Mic size={22} /> {readingCountdown > 0 ? 'Preparando...' : 'Iniciar Gravação'}
                    </button>
                </div>
            </div>
        )}

        {challengePhase === 'recording' && (
            <div className="py-6 w-full text-center">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Gravando Resposta</span>
                    <div className="flex items-center gap-2">
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                        <span className="text-xs font-bold text-red-500 uppercase">REC</span>
                    </div>
                </div>
                 
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8 text-left">
                    <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Objeção:</p>
                    <p className="text-base font-bold text-brand-dark leading-relaxed">
                        "{activeChallenge}"
                    </p>
                </div>

                <div className="flex flex-col items-center gap-6">
                    <div className="relative flex items-center justify-center">
                        {isRecording && (
                            <div className="absolute w-36 h-36 rounded-full border-4 border-brand-primary/20 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
                        )}
                        <div className={`text-6xl font-black font-mono tracking-tighter transition-colors duration-300 ${
                            timeLeft <= 15 
                                ? 'text-red-500 animate-[pulse_0.5s_infinite]' 
                                : 'text-brand-primary'
                        }`}>
                            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                        </div>
                    </div>
                    
                    <div className="w-full max-w-sm h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-1000 ease-linear rounded-full ${timeLeft <= 15 ? 'bg-red-500' : 'bg-brand-gradient'}`}
                            style={{ width: `${(timeLeft / 90) * 100}%` }}
                        ></div>
                    </div>

                    <button 
                        onClick={stopRecording}
                        className="px-8 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                        <Square size={18} fill="currentColor" /> Finalizar Resposta
                    </button>
                </div>
            </div>
        )}

        {challengePhase === 'review' && audioDataUrl && (
            <div className="py-6 w-full animate-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle size={32} className="text-green-600" />
                    </div>
                    <h3 className="text-2xl font-black text-brand-dark">Resposta Gravada!</h3>
                    <p className="text-sm text-slate-500 mt-1">Duração: {90 - timeLeft} segundos</p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-6">
                    <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Objeção Enfrentada ({challengeCategory})</p>
                    <p className="text-sm font-semibold text-brand-dark mb-4">"{activeChallenge}"</p>
                    <audio controls src={audioDataUrl} className="w-full h-10" />
                </div>

                <div className="space-y-6 mb-8">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <h4 className="font-black text-brand-dark text-sm mb-4 uppercase tracking-wide">Autoavaliação</h4>
                        
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 mb-2">Como você avalia a qualidade da sua resposta?</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(val => (
                                        <button
                                            key={val}
                                            onClick={() => setSelfEvaluation(val)}
                                            className={`flex-1 py-3 rounded-xl border-2 font-bold text-sm transition-all ${
                                                selfEvaluation === val
                                                    ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                                    : 'bg-white border-slate-200 text-slate-500 hover:border-brand-primary/50'
                                            }`}
                                        >
                                            {val === 1 ? 'Fraca' : val === 2 ? 'Regular' : val === 3 ? 'Boa' : val === 4 ? 'Ótima' : 'Excelente'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-600 mb-2">Qual seu nível de confiança ao responder?</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(val => (
                                        <button
                                            key={val}
                                            onClick={() => setConfidenceScore(val)}
                                            className={`flex-1 py-3 rounded-xl border-2 font-bold text-sm transition-all ${
                                                confidenceScore === val
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                                                    : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-400/50'
                                            }`}
                                        >
                                            {val === 1 ? 'Inseguro' : val === 2 ? 'Pouco' : val === 3 ? 'Neutro' : val === 4 ? 'Confiante' : 'Muito'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-600 mb-2">Qual foi sua estratégia de contorno? (Opcional)</label>
                                <textarea
                                    value={strategyNotes}
                                    onChange={(e) => setStrategyNotes(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 outline-none text-sm resize-none"
                                    placeholder="Ex: Usei a técnica de espelhamento para validar a objeção, depois redirecionei com uma pergunta aberta sobre o impacto do problema..."
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button 
                        onClick={retryRecording}
                        className="px-6 py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                        <RefreshCw size={16} /> Regravar
                    </button>
                    <button 
                        onClick={finishAll}
                        disabled={!selfEvaluation || !confidenceScore}
                        className="flex-1 py-4 bg-brand-gradient text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                        Enviar Cadastro Completo <Send size={20} />
                    </button>
                </div>
            </div>
        )}
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center py-12 animate-in zoom-in-95 duration-500 max-w-lg mx-auto">
       <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={48} className="text-green-600" />
       </div>
       <h2 className="text-3xl font-black text-brand-dark mb-4">Cadastro Recebido!</h2>
       <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          Obrigado por completar seu perfil e o desafio prático. Nossa inteligência artificial já está analisando suas respostas e seu áudio para encontrar o match perfeito.
       </p>
       <p className="text-sm text-slate-400 bg-slate-50 p-4 rounded-xl mb-8">
         Entraremos em contato via WhatsApp caso surja uma oportunidade compatível com seu arquétipo.
       </p>
       
       {onExitPublicMode && (
         <button 
            onClick={onExitPublicMode}
            className="text-slate-400 hover:text-brand-primary text-xs font-bold uppercase tracking-widest"
         >
            ← Voltar ao Modo Admin (Simulação)
         </button>
       )}
    </div>
  );

  return (
    <div className="min-h-full bg-slate-50/50 p-4 md:p-10">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl border border-white/50 overflow-hidden relative">
         
         {/* Top Progress Strip */}
         {step < 5 && (
            <div className="h-2 bg-slate-100 w-full">
               <div 
                  className="h-full bg-brand-gradient transition-all duration-700 ease-out" 
                  style={{ width: step === 1 ? '20%' : step === 2 ? `${20 + ((currentQuestionBlock + 1) / 5) * 30}%` : step === 3 ? `${50 + (arenaCurrentIndex / 5) * 30}%` : '90%' }}
               ></div>
            </div>
         )}

         <div className="p-8 md:p-12">
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3Arena()}
            {step === 4 && renderStep4()}
            {step === 5 && renderSuccess()}
         </div>
      </div>
    </div>
  );
};
