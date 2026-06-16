import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Settings, 
  Database, 
  DollarSign, 
  BookOpen, 
  ChevronRight, 
  Info,
  Calendar, 
  AlertTriangle,
  Clock,
  ChevronDown,
  Zap,
  ShieldAlert,
  Copy,
  Check
} from 'lucide-react';
import { Aposta, SupabaseConfig } from './types';
import { getSupabaseClient, DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_ANON_KEY } from './supabaseClient';
import FormularioAposta from './components/FormularioAposta';
import ConfirmacaoPagamento from './components/ConfirmacaoPagamento';
import PainelConfiguracao from './components/PainelConfiguracao';
import PainelPosJogo from './components/PainelPosJogo';
import RelatorioParticipantes from './components/RelatorioParticipantes';

// Palpites fictícios iniciais para que o modo demonstração/local não comece totalmente em branco
const PALPITES_PREESTABELECIDOS: Aposta[] = [
  { id: 991, nome: 'Thiago', sobrenome: 'Silva', apelido: 'Thiaguinho 🇧🇷', telefone: '(11) 98888-7777', gols_brasil: 2, gols_marrocos: 1, criado_em: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: 992, nome: 'Sofia', sobrenome: 'Mendes', apelido: 'Soso ⚽', telefone: '(21) 97777-6666', gols_brasil: 3, gols_marrocos: 0, criado_em: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: 993, nome: 'Yassir', sobrenome: 'Bounou', apelido: 'MarrocosGoleador', telefone: '(11) 95555-4444', gols_brasil: 1, gols_marrocos: 2, criado_em: new Date(Date.now() - 3600000 * 24).toISOString() }
];

export default function App() {
  // Configuração Inicial do Supabase: busca do LocalStorage ou fallback para variáveis de ambiente
  const [dbConfig, setDbConfig] = useState<SupabaseConfig>(() => {
    const savedUrl = localStorage.getItem('bolao_supabase_url');
    const savedKey = localStorage.getItem('bolao_supabase_key');
    
    return {
      url: savedUrl || DEFAULT_SUPABASE_URL,
      anonKey: savedKey || DEFAULT_SUPABASE_ANON_KEY,
    };
  });

  const [screen, setScreen] = useState<'formulario' | 'confirmacao'>('formulario');
  const [showPosJogo, setShowPosJogo] = useState(true);
  const [palpitesRaw, setPalpitesRaw] = useState<Aposta[]>([]);
  
  const cleanPalpites = (lista: Aposta[]) => {
    return lista.filter(p => {
      const nome = (p.nome || '').toLowerCase().trim();
      const sobrenome = (p.sobrenome || '').toLowerCase().trim();
      const apelido = (p.apelido || '').toLowerCase().trim();
      const tel = (p.telefone || '').replace(/\D/g, '');
      
      if (p.id === 12) return false;
      if (nome === 'teste' && sobrenome === 'testando') return false;
      if (nome === 'teste testando' || sobrenome === 'teste testando') return false;
      if (apelido === '12' || apelido === '@12') return false;
      if (tel.includes('32991234567') || tel === '32991234567' || tel === '991234567' || tel.includes('991234567') || tel.includes('1234567')) return false;
      
      return true;
    });
  };

  const palpites = cleanPalpites(palpitesRaw);
  const setPalpites = setPalpitesRaw;

  const [isLoading, setIsLoading] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [showSqlDoc, setShowSqlDoc] = useState(false);
  const [tempoRestante, setTempoRestante] = useState('');
  const [copiouChaveHome, setCopiouChaveHome] = useState(false);

  const handleCopiarChaveHome = () => {
    navigator.clipboard.writeText('32999974757');
    setCopiouChaveHome(true);
    setTimeout(() => setCopiouChaveHome(false), 3000);
  };

  // Contador em tempo real do Kickoff do jogo (13 de Junho de 2026 às 19:00:00 - Fuso Horário de Brasília)
  useEffect(() => {
    const calcularTempo = () => {
      const dataJogo = new Date('2026-06-13T19:00:00-03:00');
      const agora = new Date();
      const diff = dataJogo.getTime() - agora.getTime();

      if (diff <= 0) {
        setTempoRestante('Jogo Finalizado: 1 x 1');
        return;
      }

      const horas = Math.floor(diff / (1000 * 60 * 60));
      const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const segundos = Math.floor((diff % (1000 * 60)) / 1000);

      const parts = [];
      if (horas > 0) parts.push(`${String(horas).padStart(2, '0')}h`);
      parts.push(`${String(minutos).padStart(2, '0')}m`);
      parts.push(`${String(segundos).padStart(2, '0')}s`);

      setTempoRestante(`Começa em ${parts.join(' ')} (BRT)`);
    };

    calcularTempo();
    const interval = setInterval(calcularTempo, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToAposta = () => {
    const el = document.getElementById('main-content-layout');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToAcertoContas = () => {
    const el = document.getElementById('secao-acerto-contas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Inicialização e Carregamento de Palpites
  useEffect(() => {
    carregarPalpites();
  }, [dbConfig]);

  // Função centralizada para carregar palpites
  const carregarPalpites = async () => {
    setIsLoading(true);
    const client = getSupabaseClient(dbConfig);

    if (client) {
      try {
        const { data, error } = await client
          .from('apostas')
          .select('*')
          .order('criado_em', { ascending: false });

        if (error) {
          throw error;
        }

        if (data) {
          setPalpites(data);
          setIsDbConnected(true);
        }
      } catch (err) {
        console.warn('Falha ao obter dados do Supabase. Utilizando dados locais.', err);
        setIsDbConnected(false);
        carregarDadosLocais();
      } finally {
        setIsLoading(false);
      }
    } else {
      // Modo LocalStorage/Offline
      setIsDbConnected(false);
      carregarDadosLocais();
      setIsLoading(false);
    }
  };

  // Carrega do LocalStorage ou define fictícios
  const carregarDadosLocais = () => {
    const local = localStorage.getItem('bolao_palpites_locais');
    if (local) {
      try {
        setPalpites(JSON.parse(local));
      } catch {
        setPalpites(PALPITES_PREESTABELECIDOS);
      }
    } else {
      setPalpites(PALPITES_PREESTABELECIDOS);
      localStorage.setItem('bolao_palpites_locais', JSON.stringify(PALPITES_PREESTABELECIDOS));
    }
  };

  // Cadastrar Novo Palpite
  const handleRegistrarPalpite = async (novaAposta: Aposta) => {
    setIsLoading(true);
    const client = getSupabaseClient(dbConfig);

    const apostaComData = {
      ...novaAposta,
      criado_em: new Date().toISOString()
    };

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('apostas')
          .insert([apostaComData]);

        if (error) {
          throw error;
        }

        // Recarrega do banco real
        await carregarPalpites();
        setScreen('confirmacao');
      } catch (err: any) {
        console.error('Erro ao salvar no Supabase:', err);
        throw new Error(err.message || 'Falha ao salvar no banco de dados. Tente usar o modo de teste conexão.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Salva Localmente no Modo Offline
      try {
        const palpitesAtuais = [...palpites];
        const novoId = Math.floor(Math.random() * 10000);
        const apostaLocal = { ...apostaComData, id: novoId };
        
        const novosPalpites = [apostaLocal, ...palpitesAtuais];
        setPalpites(novosPalpites);
        localStorage.setItem('bolao_palpites_locais', JSON.stringify(novosPalpites));
        
        setScreen('confirmacao');
      } catch (err) {
        throw new Error('Falha ao registrar palpite localmente.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Testar conexão com o Supabase
  const handleTestarConexao = async (): Promise<boolean> => {
    setIsTesting(true);
    const client = getSupabaseClient(dbConfig);
    
    if (!client) {
      setIsTesting(false);
      return false;
    }

    try {
      // Faz uma requisição rápida na tabela de apostas para ver se está configurada
      const { data, error } = await client
        .from('apostas')
        .select('id')
        .limit(1);

      if (error) {
        console.error('Erro de tabela ou acesso RLS:', error);
        setIsTesting(false);
        return false;
      }

      setIsDbConnected(true);
      setIsTesting(false);
      return true;
    } catch {
      setIsTesting(false);
      return false;
    }
  };

  // Salva no LocalStorage o estado do configurador Supabase
  const handleSalvarConfigSupabase = (newConfig: SupabaseConfig) => {
    localStorage.setItem('bolao_supabase_url', newConfig.url);
    localStorage.setItem('bolao_supabase_key', newConfig.anonKey);
    setDbConfig(newConfig);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100 flex flex-col justify-between">
      {/* Faixa decorativa com as cores do Brasil */}
      <div className="h-1.5 w-full bg-gradient-to-r from-green-500 via-yellow-400 to-blue-600 shrink-0" />

      {/* Banner de Status da Configuração (Amigável e Inteligente) */}
      {!isDbConnected && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-2 text-center text-xs text-yellow-300 font-mono flex items-center justify-center gap-2 shrink-0">
          <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
          <span>
            <strong>Modo Demonstração Ativo:</strong> Dados salvos localmente. 
          </span>
          <button 
            id="toggle-config-banner-btn"
            onClick={() => setIsConfigOpen(true)}
            className="underline hover:text-yellow-200 font-bold ml-1 transition-colors flex items-center gap-0.5"
          >
            Configurar Supabase <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-4xl w-full mx-auto px-4 py-8 sm:py-16 flex-grow space-y-12">
        
        {/* Cabeçalho */}
        <header className="relative text-center space-y-6 max-w-2xl mx-auto">
          {/* Luz de fundo sutil para atmosfera de jogo */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-72 bg-green-500/10 rounded-full blur-[100px] pointer-events-none" />

          {/* Logo do Refúgio Bichinho - Compacta, bem integrada, com moldura premium */}
          <div className="relative inline-flex items-center justify-center p-2 rounded-2xl bg-neutral-900/40 border border-neutral-800/60 backdrop-blur-md shadow-2xl group transition-all duration-300 hover:border-green-500/20">
            <img 
              src="https://i.postimg.cc/50Hzb6hD/LOGO-REFUGIO-BICHINHO-SEM-FUNDO.png" 
              alt="Logo Refúgio Bichinho" 
              className="h-16 sm:h-20 object-contain transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          </div>

          <div className="space-y-3 text-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-green-500/10 border border-green-500/20 text-green-400 font-mono text-[10px] sm:text-xs rounded-full uppercase tracking-widest font-black shadow-inner">
              <Trophy className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
              Bolão do Refúgio
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl md:text-6.5xl font-extrabold tracking-tight text-white uppercase italic leading-none">
              Brasil <span className="text-green-400">🇧🇷</span> <span className="text-gray-500 not-italic text-xl sm:text-2xl mx-1 lowercase">vs</span> Marrocos <span className="text-red-500">🇲🇦</span>
            </h1>

            <p className="text-gray-300/90 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
              Se você acertou o placar, parabéns! É só conferir os PIX chegando. Se não acertou, é hora de acertar as contas e ficar com a consciência limpa.
            </p>
          </div>

          {/* Match pass / Ticket Digital Integrado */}
          <div className="relative overflow-hidden bg-[#07130b]/95 border-2 border-green-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row items-stretch justify-between gap-4 text-left max-w-md mx-auto sm:after:absolute sm:after:top-1/2 sm:after:-translate-y-1/2 sm:after:-right-3 sm:after:w-6 sm:after:h-6 sm:after:bg-neutral-950 sm:after:rounded-full sm:after:border-l-2 sm:after:border-green-500/30 sm:before:absolute sm:before:top-1/2 sm:before:-translate-y-1/2 sm:before:-left-3 sm:before:w-6 sm:before:h-6 sm:before:bg-neutral-950 sm:before:rounded-full sm:before:border-r-2 sm:before:border-green-500/30">
            
            {/* Esquerda: Detalhes do Evento */}
            <div className="flex flex-col justify-between space-y-3 pr-2 border-b sm:border-b-0 sm:border-r border-dashed border-green-500/20 pb-4 sm:pb-0 flex-grow">
              <div className="space-y-1">
                <span className="block text-[9px] font-mono font-black uppercase text-green-500 tracking-widest">Inscrição Solidária</span>
                <span className="block text-3xl font-black text-yellow-400 font-display">R$ 10,00</span>
              </div>
              
              <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                <Clock className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                <span>{tempoRestante || 'Hoje às 19h (BRT)'}</span>
              </div>
            </div>

            {/* Direita: Call to Action de alta fixação */}
            <div className="flex flex-col justify-center sm:pl-4 space-y-2 shrink-0 min-w-[155px]">
              <div className="text-left sm:text-right">
                <span className="block text-[9px] font-mono font-medium text-gray-500 uppercase tracking-widest">Status do Bolão</span>
                <span className="block text-xs font-bold text-yellow-400">Finalizado (1 x 1)</span>
              </div>
              
              <button
                onClick={scrollToAposta}
                className="w-full py-2 px-3 bg-yellow-500 hover:bg-yellow-400 text-neutral-950 font-black text-[11px] uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1 cursor-pointer animate-pulse"
              >
                <Trophy className="w-3 h-3" />
                Ver Ganhadores
              </button>

              <button
                onClick={scrollToAcertoContas}
                className="w-full py-2 px-3 bg-rose-500/20 hover:bg-rose-500/30 active:scale-95 border border-rose-500/35 text-rose-400 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
              >
                <ShieldAlert className="w-3 h-3" />
                Acerto de Contas
              </button>
            </div>
          </div>

          {/* Indicador de Rolagem / UX Assist */}
          <div 
            onClick={scrollToAposta}
            className="inline-flex flex-col items-center gap-1.5 text-gray-400 hover:text-green-400 transition-colors text-[10px] font-mono uppercase tracking-widest cursor-pointer pt-4 select-none"
          >
            <span>Role para ver resultado e premiação</span>
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ChevronDown className="w-4 h-4 text-green-500" />
            </motion.div>
          </div>
        </header>

        {/* Layout de Seção de Pós-Jogo Centralizada */}
        <div id="main-content-layout" className="max-w-3xl mx-auto w-full">
          
          {/* Painel de Pós-Jogo (Padrão) OU Formulário de Aposta / Confirmação */}
          <section className="w-full">
            <AnimatePresence mode="wait">
              {showPosJogo ? (
                <motion.div
                  key="painel-pos-jogo"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PainelPosJogo 
                    palpites={palpites}
                    pixGanhador="32999974757"
                    onOpenSimulacao={() => setShowPosJogo(false)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="simulador-flow"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Botão de Retorno rápido para o pós-jogo em ambiente simulado */}
                  <div className="flex justify-between items-center bg-yellow-500/5 px-4 py-2.5 rounded-2xl border border-yellow-500/10 mb-2">
                    <span className="text-[11px] text-yellow-400/90 font-mono">⚠️ Modo simulador ativo para testes</span>
                    <button
                      id="exit-simulator-btn"
                      onClick={() => setShowPosJogo(true)}
                      className="text-[10px] uppercase tracking-widest font-mono font-black text-white hover:text-green-400 bg-[#07130b] border border-green-500/20 px-3 py-1 rounded-lg hover:border-green-400 transition-colors cursor-pointer"
                    >
                      ← Sair do Simulador
                    </button>
                  </div>

                  {screen === 'formulario' ? (
                    <FormularioAposta 
                      onSubmit={handleRegistrarPalpite}
                      isLoading={isLoading}
                    />
                  ) : (
                    <ConfirmacaoPagamento
                      onBack={() => {
                        setScreen('formulario');
                        setShowPosJogo(true); // Redireciona de volta ao finalizar
                      }}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

        </div>

        {/* Relatório Geral de Transparência e Ganhadores do Bolão */}
        <section className="w-full pt-4">
          <RelatorioParticipantes palpites={palpites} />
        </section>

        {/* Seção SPC(L) e Chave PIX do Ganhador */}
        <section id="secao-acerto-contas" className="w-full pt-8 pb-4">
          <div className="bg-[#0b1b10] border border-yellow-500/15 rounded-3xl p-6 sm:p-8 space-y-6 text-center relative overflow-hidden shadow-2xl max-w-3xl mx-auto">
            {/* Elementos visuais secundários de fundo */}
            <div className="absolute -top-12 -left-12 w-24 h-24 bg-yellow-400/5 rounded-full blur-xl" />
            <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-green-400/5 rounded-full blur-xl" />

            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400 animate-pulse">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h4 className="font-display text-lg sm:text-xl font-extrabold uppercase italic tracking-tight text-white">
                ⚠️ ALERTA DO SPC(L) & ACERTO DE CONTAS
              </h4>
            </div>

            {/* Disclaimer Brincalhão */}
            <p className="text-gray-300 text-sm max-w-xl mx-auto leading-relaxed border-b border-white/[0.05] pb-6 font-medium">
              "Os inadimplentes serão incluídos no <span className="text-yellow-400 font-extrabold">SPC(L) - Sistema de Proteção da Consciência (Limpa)</span> e ficarão impedidos de assistir aos próximos jogos da Copa no Refúgio Bichinho até a Copa de 2042."
            </p>

            {/* Chave PIX do Ganhador */}
            <div className="space-y-4 max-w-md mx-auto pt-2">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-extrabold">
                Chave PIX do Ganhador do Bolão:
              </span>
              <div className="flex items-center bg-[#050f09] border border-green-500/20 rounded-2xl p-1.5 pl-4 shadow-inner">
                <span className="font-mono text-xs sm:text-sm text-yellow-300 font-extrabold select-all truncate shrink min-w-0 pr-2">
                  32999974757
                </span>
                <button
                  type="button"
                  onClick={handleCopiarChaveHome}
                  className="ml-auto shrink-0 flex items-center gap-1.5 px-4 py-2.5 bg-yellow-500/10 hover:bg-yellow-500/20 active:scale-95 border border-yellow-500/30 text-yellow-400 transition-all font-mono font-bold text-xs rounded-xl cursor-pointer select-none"
                >
                  {copiouChaveHome ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar Chave
                    </>
                  )}
                </button>
              </div>

              {/* Dados Oficiais do Ganhador */}
              <div className="text-center font-mono text-[11px] text-yellow-400/90 bg-[#050f09]/60 py-2.5 px-4 rounded-xl border border-yellow-500/10">
                <p className="font-extrabold uppercase tracking-wider">Wilson Altair Bernardo</p>
                <p className="text-[10px] text-gray-400">Pagseguro Internet IP S.A.</p>
              </div>

              <p className="text-[11px] text-gray-400 font-sans italic leading-relaxed">
                Se você não acertou o placar final e não é o ganhador, faça o pix para o ganhador.
              </p>
            </div>

            {/* Selo de credibilidade SPC(L) */}
            <div className="pt-4 border-t border-white/[0.05] flex items-center justify-center">
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-yellow-500/[0.03] text-yellow-500/70 border border-yellow-500/10 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider select-none text-center">
                Pagamentos (não) verificados automaticamente pelo SPC(L): Sistema de Proteção à Consciência Limpa
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="shrink-0 border-t border-green-500/10 bg-[#061109] text-center py-6 text-xs text-gray-500 space-y-3">
        {/* Logo Pequena no Rodapé */}
        <div className="flex justify-center">
          <img 
            src="https://i.postimg.cc/50Hzb6hD/LOGO-REFUGIO-BICHINHO-SEM-FUNDO.png" 
            alt="Logo Refúgio Bichinho Rodapé" 
            className="h-10 sm:h-12 object-contain opacity-60 hover:opacity-100 transition-opacity"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        </div>
        
        <p className="font-medium text-gray-400">
          Bolão Solidário Brasil 🇧🇷 x 🇲🇦 Marrocos • Refúgio Bichinho
        </p>
        <p className="flex items-start sm:items-center justify-center gap-2 max-w-xl mx-auto px-4 leading-relaxed text-[11px] text-gray-500">
          <Info className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5 sm:mt-0" />
          <span>Bolão pós-jogo de integração dos participantes do Refúgio Bichinho.</span>
        </p>
      </footer>

      {/* Modal Configurador */}
      <PainelConfiguracao
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        config={dbConfig}
        onSave={handleSalvarConfigSupabase}
        isConnected={isDbConnected}
        isTesting={isTesting}
        onTestConnection={handleTestarConexao}
      />
    </div>
  );
}
