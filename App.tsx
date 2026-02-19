
import React, { useState, useCallback, useEffect } from 'react';
import { 
  Bot, 
  Trash2, 
  ClipboardPaste, 
  Sparkles, 
  AlertTriangle, 
  FileCheck2, 
  Copy, 
  CheckCheck,
  Loader2,
  WifiOff,
  Stethoscope,
  Settings,
  Activity,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';
import { generateEvolution } from './services/geminiService.ts';
import { APP_TITLE, APP_SUBTITLE } from './constants.tsx';

const App: React.FC = () => {
  const [state, setState] = useState({
    rawInput: '',
    output: '',
    isLoading: false,
    error: null as string | null,
  });
  const [copied, setCopied] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleGenerate = async () => {
    if (!isOnline) {
      setState(prev => ({ ...prev, error: "Conexão de rede indisponível." }));
      return;
    }
    if (!state.rawInput.trim()) {
      setState(prev => ({ ...prev, error: "Área de entrada vazia. Cole os dados do paciente." }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const result = await generateEvolution(state.rawInput);
      setState(prev => ({ ...prev, output: result, isLoading: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isLoading: false }));
    }
  };

  const handleClear = () => {
    if (confirm('Deseja limpar todos os dados clínicos?')) {
      setState({ rawInput: '', output: '', isLoading: false, error: null });
    }
  };

  const changeKey = () => {
    const newKey = prompt("Configuração de API (Google AI Studio):", localStorage.getItem('PHARMA_AI_KEY') || '');
    if (newKey) {
      localStorage.setItem('PHARMA_AI_KEY', newKey);
      window.location.reload();
    }
  };

  const handleCopy = useCallback(() => {
    if (!state.output) return;
    navigator.clipboard.writeText(state.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [state.output]);

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* Barra de Status Médica */}
      <div className="bg-slate-900 text-white px-6 py-1.5 flex justify-between items-center text-[10px] font-bold tracking-[0.2em] border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-red-500 animate-pulse'}`}></div>
            <span>{isOnline ? 'NETWORK: SECURE' : 'NETWORK: DISCONNECTED'}</span>
          </div>
          <div className="h-3 w-[1px] bg-white/10 hidden sm:block"></div>
          <div className="hidden sm:flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3 text-blue-400" />
            <span>ENCRYPTED CLINICAL ANALYSIS</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="opacity-50">ENGINE: GEMINI 2.0 FLASH</span>
        </div>
      </div>

      {/* Header Principal */}
      <header className="bg-white border-b border-slate-200 py-4 px-8 flex justify-between items-center z-40 relative">
        <div className="flex items-center gap-5">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 rounded-2xl shadow-lg shadow-blue-200">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{APP_TITLE}</h1>
              <span className="bg-blue-100 text-blue-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">PRO</span>
            </div>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 flex items-center gap-2">
              {APP_SUBTITLE}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={changeKey} 
            className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
            title="Configurações da Chave"
          >
            <Settings className="w-5 h-5" />
          </button>
          <div className="w-[1px] h-6 bg-slate-200 mx-2"></div>
          <button 
            onClick={handleClear} 
            className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden md:inline">Limpar Dados</span>
          </button>
        </div>
      </header>

      {/* Grid Principal */}
      <main className="flex-1 overflow-hidden p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-[1600px] mx-auto w-full">
        
        {/* Coluna: Coleta de Dados (Input) */}
        <section className="flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden relative">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">Coleta Clínica</h3>
                <p className="text-[10px] text-slate-400 font-medium">Insira exames, prescrição e evolução</p>
              </div>
            </div>
            <button 
              className="text-[10px] font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
              onClick={() => {
                navigator.clipboard.readText().then(text => setState(p => ({...p, rawInput: text})));
              }}
            >
              <ClipboardPaste className="w-3 h-3" /> COLAR
            </button>
          </div>

          <div className="flex-1 p-6 flex flex-col gap-6">
            <div className="flex-1 relative group">
              <textarea 
                value={state.rawInput}
                onChange={(e) => setState(prev => ({ ...prev, rawInput: e.target.value }))}
                className="w-full h-full text-sm p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-0 focus:border-blue-500 focus:bg-white outline-none transition-all resize-none leading-relaxed text-slate-700 placeholder:text-slate-300 placeholder:font-medium"
                placeholder="Exemplo: Paciente em PO imediato de DVP... Creatinina 1.8... Vancomicina 1g 12/12h..."
              />
              <div className="absolute bottom-4 right-4 text-[10px] text-slate-300 font-mono pointer-events-none">
                {state.rawInput.length} chars
              </div>
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={state.isLoading}
              className="group relative overflow-hidden bg-slate-900 hover:bg-blue-600 disabled:bg-slate-200 text-white font-black py-5 rounded-2xl transition-all shadow-xl active:scale-[0.98] shrink-0"
            >
              <div className="relative z-10 flex justify-center items-center gap-3 tracking-[0.15em] text-sm">
                {state.isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>PROCESSANDO MOTOR CLÍNICO...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-blue-400 group-hover:text-white transition-colors" />
                    <span>GERAR EVOLUÇÃO ESTRUTURADA</span>
                  </>
                )}
              </div>
              {/* Efeito de brilho no hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </button>

            {state.error && (
              <div className="bg-red-50 text-red-900 p-4 rounded-xl border border-red-100 text-xs flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                <div>
                  <p className="font-extrabold uppercase mb-0.5">Falha Crítica</p>
                  <p className="opacity-80 font-medium leading-relaxed">{state.error}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Coluna: Resultado IA (Terminal) */}
        <section className="flex flex-col bg-slate-900 rounded-3xl shadow-2xl shadow-blue-900/20 border border-slate-800 overflow-hidden relative">
          <div className="bg-slate-950 px-6 py-4 flex justify-between items-center border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest">Resultado Estruturado</h3>
                <p className="text-[10px] text-slate-500 font-medium tracking-tighter">ANÁLISE FARMACÊUTICA VIA GEMINI AI</p>
              </div>
            </div>
            <button 
              onClick={handleCopy}
              disabled={!state.output}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                copied 
                  ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-30'
              }`}
            >
              {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'COPIADO' : 'COPIAR EVOLUÇÃO'}
            </button>
          </div>
          
          <div className="flex-1 bg-[#0a0f1d] relative overflow-hidden terminal-glow">
            {state.isLoading && (
              <div className="absolute inset-0 bg-[#0a0f1d]/90 backdrop-blur-sm z-30 flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-flex relative mb-4">
                    <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
                    <Bot className="w-8 h-8 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-blue-400 tracking-[0.4em] uppercase">Mapeando PRMs</p>
                    <div className="w-32 h-[2px] bg-slate-800 mx-auto overflow-hidden">
                      <div className="w-1/2 h-full bg-blue-500 animate-[loading_1.5s_infinite_linear]"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <textarea 
              readOnly
              value={state.output}
              className="w-full h-full bg-transparent text-emerald-50/90 text-[13px] md:text-sm p-8 font-mono focus:outline-none leading-relaxed resize-none custom-scroll scroll-smooth"
              placeholder="O resultado estruturado aparecerá aqui após o processamento dos dados..."
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            />
          </div>

          <div className="absolute bottom-6 left-6 pointer-events-none opacity-5">
            <Stethoscope className="w-24 h-24 text-white" />
          </div>
        </section>
      </main>
      
      {/* Footer Minimalista */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-slate-100 px-8 py-3 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-6">
          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">PharmaAI Clinical Suite // Build 2024.12</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-full border border-slate-100">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Server Latency: Optimal</span>
        </div>
      </footer>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};

export default App;
