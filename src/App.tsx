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
  Zap
} from 'lucide-react';
import { Aposta, SupabaseConfig } from './types';
import { getSupabaseClient, DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_ANON_KEY } from './supabaseClient';
import FormularioAposta from './components/FormularioAposta';
import ListagemPalpites from './components/ListagemPalpites';
import ConfirmacaoPagamento from './components/ConfirmacaoPagamento';
import PainelConfiguracao from './components/PainelConfiguracao';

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
  const [palpites, setPalpites] = useState<Aposta[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [showSqlDoc, setShowSqlDoc] = useState(false);
  const [tempoRestante, setTempoRestante] = useState('');

  // Contador em tempo real do Kickoff do jogo (13 de Junho de 2026 às 19:00:00 - Fuso Horário de Brasília)
  useEffect(() => {
    const calcularTempo = () => {
      const dataJogo = new Date('2026-06-13T19:00:00-03:00');
      const agora = new Date();
      const diff = dataJogo.getTime() - agora.getTime();

      if (diff <= 0) {
        setTempoRestante('Jogo Iniciado!');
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
              Sua chance de acertar o placar do grande amistoso de hoje e garantir a diversão com os amigos!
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
            <div className="flex flex-col justify-center sm:pl-4 space-y-1.5 shrink-0 min-w-[150px]">
              <div className="text-left sm:text-right">
                <span className="block text-[9px] font-mono font-medium text-gray-500 uppercase tracking-widest">Local do Encontro</span>
                <span className="block text-xs font-semibold text-gray-200">Refúgio Bichinho</span>
              </div>
              
              <button
                onClick={scrollToAposta}
                className="w-full py-2.5 px-4 bg-yellow-500 hover:bg-yellow-400 text-neutral-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                Dar Palpite
              </button>
            </div>
          </div>

          {/* Indicador de Rolagem / UX Assist */}
          <div 
            onClick={scrollToAposta}
            className="inline-flex flex-col items-center gap-1.5 text-gray-500 hover:text-green-400 transition-colors text-[10px] font-mono uppercase tracking-widest cursor-pointer pt-4 select-none"
          >
            <span>Role para ver palpites e apostar</span>
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ChevronDown className="w-4 h-4 text-green-500" />
            </motion.div>
          </div>
        </header>

        {/* Layout de Duas Seções na mesma página */}
        <div id="main-content-layout" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Coluna Esquerda: Formulário de Aposta OU Confirmação de Sucesso */}
          <section className="md:col-span-7">
            <AnimatePresence mode="wait">
              {screen === 'formulario' ? (
                <motion.div
                  key="form-aposta"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <FormularioAposta 
                    onSubmit={handleRegistrarPalpite}
                    isLoading={isLoading}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="pix-payment"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ConfirmacaoPagamento
                    onBack={() => setScreen('formulario')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Coluna Direita: Listagem dinâmica real-time dos palpites */}
          <section className="md:col-span-5">
            <ListagemPalpites 
              palpites={palpites}
              onRefresh={carregarPalpites}
              isLoading={isLoading}
            />
          </section>

        </div>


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
        <p className="flex items-start sm:items-center justify-center gap-2 max-w-xl mx-auto px-4 leading-relaxed">
          <Info className="w-4 h-4 text-green-400 shrink-0 mt-0.5 sm:mt-0" />
          <span>Bolão solidário Refúgio Bichinho: 10% dos recursos arrecadados no bolão serão destinados ao Instituto Refúgio Bichinho para manutenção e limpeza da sede da organização.</span>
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
