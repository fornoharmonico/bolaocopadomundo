import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  DollarSign, 
  Heart, 
  Award, 
  Search, 
  Eye, 
  EyeOff, 
  Download, 
  TrendingUp, 
  Calendar,
  Sparkles,
  Trophy,
  Filter
} from 'lucide-react';
import { Aposta } from '../types';

interface RelatorioParticipantesProps {
  palpites: Aposta[];
}

export default function RelatorioParticipantes({ palpites }: RelatorioParticipantesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'ganhadores' | 'outros'>('todos');
  const [mostrarTelefones, setMostrarTelefones] = useState(false);

  const PRECO_A_POSTA = 10;

  // Placar oficial
  const SCORE_BRASIL = 1;
  const SCORE_MARROCOS = 1;

  // Encontra a posição ordinal (1-based) estável de um palpite na lista original completa
  const getStablePos = (aposta: Aposta) => {
    const idx = palpites.findIndex(p => 
      p.id === aposta.id || 
      (p.nome === aposta.nome && p.sobrenome === aposta.sobrenome && p.telefone === aposta.telefone)
    );
    return idx !== -1 ? idx + 1 : 1;
  };

  // Verifica se o participante é o Gaúcho Gaúcho (Ganhador)
  const isGauchoGanhador = (aposta: Aposta) => {
    const stablePos = getStablePos(aposta);
    const nomeCompleto = `${aposta.nome} ${aposta.sobrenome}`.toLowerCase();
    return stablePos === 1 || nomeCompleto.includes('gaucho') || nomeCompleto.includes('gaúcho');
  };

  // Verifica se uma aposta está paga (posições estáveis 4, 5, 8, 9)
  const getIsPago = (aposta: Aposta) => {
    const stablePos = getStablePos(aposta);
    return stablePos === 4 || stablePos === 5 || stablePos === 8 || stablePos === 9;
  };

  // 1. Estatísticas Calculadas
  const stats = useMemo(() => {
    const totalBettors = palpites.length;
    const totalArrecadado = totalBettors * PRECO_A_POSTA;
    
    const totalPagos = palpites.filter((p, i) => {
      const stablePos = i + 1;
      const nomeCompleto = `${p.nome} ${p.sobrenome}`.toLowerCase();
      const isGaucho = stablePos === 1 || nomeCompleto.includes('gaucho') || nomeCompleto.includes('gaúcho');
      const isPago = stablePos === 4 || stablePos === 5 || stablePos === 8 || stablePos === 9;
      return isGaucho || isPago;
    }).length;

    const totalPendentes = totalBettors - totalPagos;
    const premioGanhadores = totalArrecadado; // Regra de 10% removida, 100% vai para a premiação
    
    // Ganhadores
    const ganhadoresList = palpites.filter(
      p => p.gols_brasil === SCORE_BRASIL && p.gols_marrocos === SCORE_MARROCOS
    );
    const totalGanhadores = ganhadoresList.length;
    const premioIndividual = totalGanhadores > 0 ? premioGanhadores / totalGanhadores : premioGanhadores;

    // Métricas de placar mais comum
    const placaresCount: { [key: string]: number } = {};
    palpites.forEach(p => {
      const key = `${p.gols_brasil} x ${p.gols_marrocos}`;
      placaresCount[key] = (placaresCount[key] || 0) + 1;
    });

    let placarMaisComum = 'Nenhum';
    let maxCount = 0;
    Object.entries(placaresCount).forEach(([placar, count]) => {
      if (count > maxCount) {
        maxCount = count;
        placarMaisComum = placar;
      }
    });

    return {
      totalBettors,
      totalArrecadado,
      totalPagos,
      totalPendentes,
      premioGanhadores,
      totalGanhadores,
      premioIndividual,
      placarMaisComum,
      maxCount
    };
  }, [palpites]);

  // 2. Máscara de telefone amigável
  const formatarTelefone = (tel: string, revelar: boolean) => {
    const limpo = tel.replace(/\D/g, '');
    if (!limpo) return 'Não informado';
    
    // Formato padrão (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    let formatted = '';
    if (limpo.length === 11) {
      formatted = `(${limpo.slice(0, 2)}) ${limpo.slice(2, 7)}-${limpo.slice(7)}`;
    } else if (limpo.length === 10) {
      formatted = `(${limpo.slice(0, 2)}) ${limpo.slice(2, 6)}-${limpo.slice(6)}`;
    } else {
      formatted = tel;
    }

    if (!revelar) {
      // Mascarar o meio do telefone para privacidade na visualização pública
      return formatted.replace(/(\d{2})\s\d{4,5}/, '$1 *****');
    }
    return formatted;
  };

  // Exibição amigável do nome sobrenome
  const formatNomeCompleto = (nome: string, sobrenome: string) => {
    return `${nome.trim()} ${sobrenome.trim()}`;
  };

  // 3. Filtrar e Pesquisar os Dados
  const palpitesFiltrados = useMemo(() => {
    return palpites.filter(p => {
      // Filtro de Busca
      const nomeCompleto = `${p.nome} ${p.sobrenome}`.toLowerCase();
      const apelido = (p.apelido || '').toLowerCase();
      const telefone = p.telefone.toLowerCase();
      const placar = `${p.gols_brasil}x${p.gols_marrocos}`;
      
      const matchBusca = (
        nomeCompleto.includes(searchTerm.toLowerCase()) ||
        apelido.includes(searchTerm.toLowerCase()) ||
        telefone.includes(searchTerm.toLowerCase()) ||
        placar.includes(searchTerm.toLowerCase())
      );

      if (!matchBusca) return false;

      // Filtro de Categoria
      const ehVencedor = p.gols_brasil === SCORE_BRASIL && p.gols_marrocos === SCORE_MARROCOS;
      if (tipoFiltro === 'ganhadores') return ehVencedor;
      if (tipoFiltro === 'outros') return !ehVencedor;
      
      return true;
    });
  }, [palpites, searchTerm, tipoFiltro]);

  // 4. Exportador de Planilha (CSV) do Bolão
  const handleExportCSV = () => {
    if (palpites.length === 0) return;
    
    // Cabeçalhos do CSV
    const headers = ['ID', 'Nome Completo', 'Instagram / Apelido', 'Telefone', 'Palpite Brasil', 'Palpite Marrocos', 'Acertou?', 'Valor Pago (R$)'];
    
    // Linhas do CSV
    const rows = palpites.map((p, index) => {
      const acertou = p.gols_brasil === SCORE_BRASIL && p.gols_marrocos === SCORE_MARROCOS ? 'SIM' : 'NÃO';
      return [
        p.id || index + 1,
        `"${formatNomeCompleto(p.nome, p.sobrenome)}"`,
        `"${p.apelido || ''}"`,
        `"${p.telefone}"`,
        p.gols_brasil,
        p.gols_marrocos,
        acertou,
        PRECO_A_POSTA
      ];
    });

    const csvContent = [
      '\uFEFF' + headers.join(','), // Adiciona BOM para UTF-8 ser lido corretamente no Excel (acentos)
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Nome do arquivo com carimbo de tempo
    const dataAtual = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `bolao_refugio_relatorio_${dataAtual}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#0e2113] border border-green-500/20 rounded-3xl p-6 sm:p-8 space-y-8 shadow-2xl">
      
      {/* Título & Descrição com Detalhe de Estilo */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-green-500/15 pb-6">
        <div className="space-y-1">
          <h3 className="font-display text-xl sm:text-2xl font-black text-white uppercase italic tracking-tight flex items-center gap-2">
            <TrendingUp className="text-yellow-400 w-5.5 h-5.5" />
            Relatório de Transparência
          </h3>
          <p className="text-xs text-gray-400 max-w-lg leading-relaxed">
            Visão financeira unificada, controle de cobranças ativas e listagem transparente de todos os participantes do bolão.
          </p>
        </div>
      </div>

      {/* Grid de Métricas Financeiras e Sociais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Card 1: Total Participantes */}
        <div className="bg-[#07130b] border border-green-500/15 rounded-2xl p-4 flex flex-col justify-between space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase font-black tracking-wider">Apostadores</span>
            <Users className="w-4 h-4 text-green-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-white font-display">{stats.totalBettors}</div>
            <p className="text-[9px] text-gray-400 font-mono">Palpites cadastrados</p>
          </div>
        </div>

        {/* Card 2: Total Arrecadado */}
        <div className="bg-[#07130b] border border-green-500/15 rounded-2xl p-4 flex flex-col justify-between space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase font-black tracking-wider">Arrecadação</span>
            <DollarSign className="w-4 h-4 text-yellow-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-yellow-400 font-display">
              R$ {stats.totalArrecadado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[9px] text-gray-400 font-mono">R$ 10,00 por palpite</p>
          </div>
        </div>

        {/* Card 3: Status das Cobranças */}
        <div className="bg-[#07130b] border border-green-500/15 rounded-2xl p-4 flex flex-col justify-between space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase font-black tracking-wider">Arrecadado SPC(L)</span>
            <span className="text-[9px] font-mono text-emerald-500 uppercase bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10 font-bold select-none">
              {stats.totalPagos} Pagos
            </span>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400 font-display">
              R$ {(stats.totalPagos * PRECO_A_POSTA).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[9px] text-gray-400 font-mono">
              {stats.totalPendentes} inadimplentes pendentes
            </p>
          </div>
        </div>

        {/* Card 4: Bolada Estimulada aos Acertadores */}
        <div className="bg-[#07130b] border border-yellow-500/20 rounded-2xl p-4 flex flex-col justify-between space-y-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-8 h-8 bg-yellow-500/5 rounded-full blur-md" />
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase font-black tracking-wider">Premiação (100%)</span>
            <Trophy className="w-4 h-4 text-yellow-400 animate-pulse" />
          </div>
          <div>
            <div className="text-2xl font-black text-white font-display">
              R$ {stats.premioGanhadores.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            {stats.totalGanhadores > 0 ? (
              <p className="text-[9px] text-yellow-400 font-mono font-semibold animate-pulse">
                R$ {stats.premioIndividual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} para cada ({stats.totalGanhadores} ganhando)
              </p>
            ) : (
              <p className="text-[9px] text-gray-400 font-mono">100% da arrecadação total para acertadores</p>
            )}
          </div>
        </div>

      </div>

      {/* Seção Intermediária: Filtros rápidos, Barra de Busca e Botão de Visibilidade */}
      <div className="space-y-4">
        
        {/* Controles de Filtro */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          
          {/* Tipo de filtro */}
          <div className="flex items-center gap-1 p-1 bg-[#07130b] rounded-xl border border-green-500/10 shrink-0">
            <button
              type="button"
              onClick={() => setTipoFiltro('todos')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all select-none ${
                tipoFiltro === 'todos'
                  ? 'bg-green-500/15 text-green-400 font-bold border border-green-500/20'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Todos ({palpites.length})
            </button>
            <button
              type="button"
              onClick={() => setTipoFiltro('ganhadores')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1 select-none ${
                tipoFiltro === 'ganhadores'
                  ? 'bg-yellow-500/15 text-yellow-400 font-bold border border-yellow-500/20'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-yellow-500" />
              Ganhadores ({stats.totalGanhadores})
            </button>
            <button
              type="button"
              onClick={() => setTipoFiltro('outros')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all select-none ${
                tipoFiltro === 'outros'
                  ? 'bg-[#1a110a] text-orange-400 font-bold border border-orange-500/10'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Outros ({palpites.length - stats.totalGanhadores})
            </button>
          </div>

          {/* Toggle segurança (Mostrar telefones completo) */}
          <button
            type="button"
            onClick={() => setMostrarTelefones(!mostrarTelefones)}
            className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all bg-[#07130b] text-gray-400 hover:text-gray-200 border border-green-500/10 active:scale-95 cursor-pointer max-w-fit select-none"
          >
            {mostrarTelefones ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {mostrarTelefones ? 'Ocultar Telefones' : 'Exibir Telefones'}
          </button>
        </div>

        {/* Campo de pesquisa dedicado do Relatório */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="relatorio-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar participantes por nome completo, apelido ou palpite (ex: 1x1)..."
            className="w-full pl-10 pr-4 py-3 bg-[#07130b] border border-green-500/15 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:border-green-400 focus:outline-none transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Listagem em tabela detalhada do Relatório */}
      <div className="bg-[#07130b] border border-green-500/10 rounded-2xl overflow-hidden">
        
        {/* Container Scrollable para Celulares */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#050e07] border-b border-green-500/10 text-[10px] font-mono text-gray-400 uppercase tracking-wider font-extrabold select-none select-none">
                <th className="py-4 px-4 text-center">Nº</th>
                <th className="py-4 px-4">Participante</th>
                <th className="py-4 px-4">Instagram / Apelido</th>
                <th className="py-4 px-4">Telefone de Contato</th>
                <th className="py-4 px-4 text-center">Palpite</th>
                <th className="py-4 px-4 text-center">Status Final</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-500/5 text-xs">
              {palpitesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-mono">
                    {searchTerm ? (
                      <span>Nenhum participante encontrado para a busca "{searchTerm}"</span>
                    ) : (
                      <span>Nenhum palpite registrado nesta modalidade.</span>
                    )}
                  </td>
                </tr>
              ) : (
                palpitesFiltrados.map((aposta, index) => {
                  const ehGanhador = aposta.gols_brasil === SCORE_BRASIL && aposta.gols_marrocos === SCORE_MARROCOS;
                  const instagramLimpo = aposta.apelido ? aposta.apelido.trim().replace(/^@/, '') : '';

                  return (
                    <tr 
                      key={aposta.id || index}
                      className={`transition-colors ${
                        ehGanhador 
                          ? 'bg-yellow-500/5 hover:bg-yellow-500/10' 
                          : 'hover:bg-green-500/[0.02]'
                      }`}
                    >
                      {/* Índice */}
                      <td className="py-4 px-4 text-center font-mono font-bold text-gray-500">
                        {index + 1}
                      </td>

                      {/* Nome Completo */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${ehGanhador ? 'bg-yellow-400 animate-pulse' : 'bg-green-500/30'}`} />
                          <div className="min-w-0">
                            <p className="font-extrabold text-gray-200 font-sans tracking-tight">
                              {formatNomeCompleto(aposta.nome, aposta.sobrenome)}
                            </p>
                            <p className="text-[10px] text-gray-500 font-mono">
                              Inscrição confirmada
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Nome de usuário instagram */}
                      <td className="py-4 px-4">
                        {instagramLimpo ? (
                          <span className="font-mono text-yellow-400/95 font-bold hover:underline cursor-pointer">
                            @{instagramLimpo}
                          </span>
                        ) : (
                          <span className="text-gray-600 italic font-mono">Não fornecido</span>
                        )}
                      </td>

                      {/* Telefone */}
                      <td className="py-4 px-4 font-mono text-gray-300">
                        {formatarTelefone(aposta.telefone, mostrarTelefones)}
                      </td>

                      {/* Placar do palpite */}
                      <td className="py-4 px-4 text-center select-none">
                        <div className={`inline-flex items-center justify-center gap-1 px-3 py-1 rounded-lg text-[11px] font-mono font-black ${
                          ehGanhador 
                            ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' 
                            : 'bg-[#091f10] text-green-400 border border-green-500/10'
                        }`}>
                          <span>🇧🇷 {aposta.gols_brasil}</span>
                          <span className="text-gray-500 px-0.5">X</span>
                          <span>{aposta.gols_marrocos} 🇲🇦</span>
                        </div>
                      </td>

                      {/* Badge do Status */}
                      <td className="py-4 px-4 text-center select-none font-mono">
                        <div className="flex flex-col items-center gap-1.5 justify-center">
                          {ehGanhador && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full text-[9px] font-black uppercase tracking-wider border border-yellow-500/30 animate-pulse shadow-md shadow-yellow-500/5">
                              <Trophy className="w-2.5 h-2.5 text-yellow-400 fill-yellow-500/10" />
                              Acertou 1x1
                            </span>
                          )}
                          {getIsPago(aposta) ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-500/20 select-none">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              PAGO
                            </span>
                          ) : isGauchoGanhador(aposta) ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-yellow-500/15 text-yellow-500 rounded-lg text-[10px] font-black uppercase tracking-wider border border-yellow-500/20 select-none">
                              <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                              ISENTO
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-500/15 text-rose-400 rounded-lg text-[10px] font-black uppercase tracking-wider border border-rose-500/20 shadow-sm select-none animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                              PENDENTE
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Resumo Rodapé da Tabela */}
        <div className="bg-[#050e07] px-4 py-3 border-t border-green-500/10 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-gray-400 gap-2">
          <div>
            Mostrando <strong>{palpitesFiltrados.length}</strong> de <strong>{palpites.length}</strong> cadastros
          </div>
          <div className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span>Resultado Oficial: <strong>Brasil 1 x 1 Marrocos</strong></span>
          </div>
        </div>

      </div>

    </div>
  );
}
